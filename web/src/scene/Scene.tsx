import { Suspense, useMemo, useRef, useEffect, type MutableRefObject } from 'react'
import { useThree, useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { EffectComposer, Bloom, DepthOfField, SMAA } from '@react-three/postprocessing'
import * as THREE from 'three'
import Env from './Env'
import { FOCUS_POINTS, FRAMES_PER_NODE } from '../data/focusPoints'

useGLTF.preload(`${import.meta.env.BASE_URL}models/me.glb`)

// Ancoraggi di messa a fuoco (oggetti vuoti focus-* nel glb), corrispondenti in ordine ai nodi del curriculum; l'elenco è l'unica fonte di verità, vedi data/focusPoints.ts
const POINTS = FOCUS_POINTS as readonly string[]
const M = POINTS.length // Numero di nodi timeline (= numero voci curriculum), derivato dall'elenco, non cablato
const RESUME_FRAMES = M * FRAMES_PER_NODE // Frame sezione curriculum: FRAMES_PER_NODE frame per nodo (nodo k → frame k·50)
const WORKS_ENTRANCE = 50 // Frame occupati dall'"ingresso" sezione lavori (la schermata galleria scorre dal basso a coprire)
const FPS = 24 // Tutti i clip @24fps condividono la timeline; i frame totali dell'animazione camera sono letti a runtime dal clip CameraAction (vedi totalFrames)
const NODE_LINE = 0.3 // Linea di riferimento "fine" nodo: si blocca su quel nodo quando la cima della voce raggiunge questa altezza del viewport (30% dall'alto)

// Sfera sfondo sfumato verticale (avvolge la camera), colori alle estremità regolabili
function GradientBackground() {
  // Il FOV della camera glb è molto stretto (~23°), si vede solo una striscia centrale della sfumatura; steepness allunga la banda visibile per una transizione completa
  const top = '#6f906f'
  const bottom = '#dbd3b5'
  const steep = 1.4

  const uniforms = useMemo(
    () => ({
      uTop: { value: new THREE.Color() },
      uBottom: { value: new THREE.Color() },
      uSteep: { value: 1 },
    }),
    []
  )
  uniforms.uTop.value.set(top)
  uniforms.uBottom.value.set(bottom)
  uniforms.uSteep.value = steep

  return (
    <mesh scale={100}>
      <sphereGeometry args={[1, 32, 32]} />
      <shaderMaterial
        side={THREE.BackSide}
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={/* glsl */ `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={/* glsl */ `
          uniform vec3 uTop;
          uniform vec3 uBottom;
          uniform float uSteep;
          varying vec3 vDir;
          void main() {
            // Allunga attorno all'orizzonte (y=0) secondo steepness, così anche con narrow-fov si vede la transizione completa
            float t = clamp(vDir.y * uSteep * 0.5 + 0.5, 0.0, 1.0);
            gl_FragColor = vec4(mix(uBottom, uTop, t), 1.0);
          }
        `}
      />
    </mesh>
  )
}

// Tutte le luci (ambiente HDRI + emisferica + direzionali principale/riempimento)
function Lights() {
  const c = {
    envIntensity: 0.55,
    hemiIntensity: 0.85,
    hemiSky: '#ffffff',
    hemiGround: '#404040',
    keyIntensity: 1.35,
    keyColor: '#ffe3d4',
    keyPos: [4, 7, 5] as [number, number, number],
    fillIntensity: 1.25,
    fillColor: '#b3d0ff',
    fillPos: [-5, 4, -3] as [number, number, number],
  }

  return (
    <>
      <Env
        intensity={c.envIntensity}
        rotationX={0}
        rotationY={0}
        rotationZ={0}
        asBackground={false}
        bgIntensity={0.4}
        bgBlur={0}
      />
      <hemisphereLight args={[c.hemiSky, c.hemiGround, c.hemiIntensity]} />
      <directionalLight
        position={c.keyPos}
        intensity={c.keyIntensity}
        color={c.keyColor}
        castShadow
        shadow-mapSize={[2048, 2048]}
      />
      <directionalLight position={c.fillPos} intensity={c.fillIntensity} color={c.fillColor} />
    </>
  )
}

// me.glb: modello + animazione camera integrata nel glb (scrubbing in 5 segmenti allo scorrimento) + autofocus + inseguimento occhi
function Man2({
  focusRef,
  frameRef,
  dofBokehRef,
  dofRangeRef,
}: {
  focusRef: MutableRefObject<THREE.Vector3>
  frameRef: MutableRefObject<number>
  dofBokehRef: MutableRefObject<number>
  dofRangeRef: MutableRefObject<number>
}) {
  const posX = 0
  const posY = 0.4
  const posZ = -0.7
  const scale = 2.25
  const rotationY = 0

  // mobilePullback: fattore di allontanamento camera su mobile lungo «fuoco→camera» (1 = invariato, 1.2 = 20% più lontano)
  // mobileTimelineShift: spostamento orizzontale camera su mobile nella «fase timeline», unità = frazione distanza di vista (positivo=sinistra, negativo=destra, 0=off)
  const cam = {
    damping: 0.1,
    dwell: 0.35,
    parallax: 4,
    parallaxEase: 0.1,
    mobilePullback: 1.2,
    mobileTimelineShift: 0.12,
  }

  const eye = {
    enabled: true,
    gain: 1.8,
    maxYaw: 30,       // limite massimo orizzontale naturale (gradi)
    maxPitch: 11,     // limite massimo verticale naturale (gradi)
    invertX: false,
    invertY: false,
    smooth: 0.35,
    crossEye: 20,     // leggera convergenza naturale vicino al naso (non strabismo estremo)
    crossRadius: 0.25,
  }

  const get = useThree((s) => s.get)
  const { scene, animations } = useGLTF(`${import.meta.env.BASE_URL}models/me.glb`)

  // Clona il modello; raccoglie oggetti occhi, ancoraggi di messa a fuoco, camera integrata nel glb, interruttori DoF per ancoraggio
  const { model, eyes, points, startPoint, glbCam, focusNode, dof } = useMemo(() => {
    const clone = scene.clone(true)
    const eyes: any[] = []
    const pmap: Record<string, any> = {}
    let startPoint: any = null
    let glbCam: any = null
    let focusNode: any = null
    clone.traverse((o: any) => {
      if (o.isMesh) {
        const isSticker = /^sticker/i.test(o.name)
        o.castShadow = !isSticker
        o.receiveShadow = true
        if (isSticker) {
          const mats = Array.isArray(o.material) ? o.material : [o.material]
          if (o.name === 'sticker_python' && mats[0]) {
            const orig = mats[0]
            const holoMat = new THREE.MeshPhysicalMaterial({
              map: orig.map || null,
              transparent: true,
              alphaTest: 0.12,
              depthWrite: true,
              polygonOffset: true,
              polygonOffsetFactor: -1,
              metalness: 0.18,
              roughness: 0.30,
              clearcoat: 0.75,
              clearcoatRoughness: 0.14,
              envMapIntensity: 0.65,
            })
            holoMat.onBeforeCompile = (shader) => {
              shader.fragmentShader = shader.fragmentShader.replace(
                '#include <dithering_fragment>',
                `
                // Olografia realistica SOLO sullo sfondo bianco dello sticker (logo/testo nero nitido),
                // dipendente esclusivamente dall'angolo di vista (nessuna animazione temporale)
                vec3 hN = normalize(vNormal);
                vec3 hV = normalize(vViewPosition);
                float hNdotV = clamp(dot(hN, hV), 0.0, 1.0);
                vec3 hR = reflect(-hV, hN);
                float hAngle = (1.0 - hNdotV) * 4.2 + hR.x * 2.4 + hR.y * 1.4;
                float hPhase = hAngle + vMapUv.x * 1.8 + vMapUv.y * 0.6;
                // Spettro olografico perlato/prismatico (ciano -> viola -> rosa -> oro -> menta)
                vec3 hSpectrum = 0.52 + 0.48 * cos(6.28318 * (hPhase + vec3(0.0, 0.33, 0.67)));
                // Maschera: 1.0 sullo sfondo bianco, 0.0 sull'inchiostro nero del logo e della scritta Python
                float hLum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
                float hWhiteMask = smoothstep(0.32, 0.72, hLum);
                float hViewMix = 0.48 + 0.37 * pow(1.0 - hNdotV, 1.15);
                // Sostituisce il bianco piatto con lamina olografica conservando l'ombreggiatura della scena
                float hLight = clamp(dot(gl_FragColor.rgb, vec3(0.299, 0.587, 0.114)), 0.25, 1.05);
                vec3 hFoil = mix(vec3(0.86, 0.88, 0.92), hSpectrum, hViewMix) * hLight * 0.95;
                gl_FragColor.rgb = mix(gl_FragColor.rgb, hFoil, hWhiteMask);
                #include <dithering_fragment>
                `
              )
            }
            holoMat.customProgramCacheKey = () => 'sticker-python-holo-whitebg-v3'
            o.material = holoMat
          } else {
            mats.forEach((m: any) => {
              if (!m) return
              // Finitura carta opaca anti-riflesso: abbassa leggermente il bianco puro per non attivare il Bloom sopra le scritte sottili
              m.transparent = true
              m.alphaTest = 0.12
              m.depthWrite = true
              m.polygonOffset = true
              m.polygonOffsetFactor = -1
              m.roughness = 0.94
              m.metalness = 0.0
              if (m.color) m.color.setRGB(0.84, 0.84, 0.84)
              if ('clearcoat' in m) m.clearcoat = 0.0
              if ('envMapIntensity' in m) m.envMapIntensity = 0.22
              m.needsUpdate = true
            })
          }
        }
      }
      if (o.isCamera) glbCam = o
      // Ancoraggio home: compatibile con il vecchio nome focus-start e la nomenclatura uniforme intro3d focus-0
      if (o.name === 'focus-start' || o.name === 'focus-0') startPoint = o
      if (o.name === 'focus-works') focusNode = o
      if (POINTS.includes(o.name)) pmap[o.name] = o
      if (/eye/i.test(o.name)) {
        // Shading morbido: ricalcola normali ai vertici morbide + disattiva flatShading
        if (o.isMesh) {
          o.geometry.computeVertexNormals()
          const mats = Array.isArray(o.material) ? o.material : [o.material]
          mats.forEach((m: any) => {
            m.flatShading = false
            m.needsUpdate = true
          })
        }
        eyes.push({ obj: o, base: o.quaternion.clone(), x: o.position.x })
      }
    })
    // Determina sinistra/destra per x locale: occhio più a sinistra sx=-1, più a destra sx=+1, per la direzione di convergenza
    if (eyes.length > 1) {
      const xs = eyes.map((e) => e.x)
      const min = Math.min(...xs)
      const max = Math.max(...xs)
      const mid = (min + max) / 2
      eyes.forEach((e) => {
        e.sx = e.x < mid ? -1 : 1
      })
    } else {
      eyes.forEach((e) => (e.sx = 0))
    }
    const pts = POINTS.map((n) => pmap[n] || null)
    // Ancoraggio sezione lavori: preferisce focus-works (vecchio glb); se assente (intro3d non lo esporta) riutilizza l'ultimo nodo timeline focus-M.
    const works = focusNode || pts[pts.length - 1] || null
    // Ancoraggio home: focus-start / focus-0; se assenti ricade sul primo nodo timeline.
    const start = startPoint || pts[0] || null
    // Parametri DoF per ancoraggio (scritti in userData/extras da intro3d): dofBokeh intensità sfocatura, dofFocusRange intervallo nitido,
    // interruttore dofEnabled (off→bokeh effettivo 0). has=false (vecchio glb senza questi campi) → Post2 usa il mix globale originale.
    const ud = (o: any): any => o?.userData ?? {}
    const hasDofParams = [...pts, start, works].some((o) => ud(o).dofBokeh !== undefined)
    const effBokeh = (o: any): number => (ud(o).dofEnabled === false ? 0 : (ud(o).dofBokeh ?? 0))
    const effRange = (o: any): number => ud(o).dofFocusRange ?? 0
    return {
      model: clone,
      eyes,
      points: pts,
      startPoint: start,
      glbCam,
      focusNode: works,
      dof: {
        has: hasDofParams,
        bokeh: pts.map(effBokeh),
        range: pts.map(effRange),
        startBokeh: effBokeh(start),
        startRange: effRange(start),
        worksBokeh: effBokeh(works),
        worksRange: effRange(works),
      },
    }
  }, [scene])

  // Frame totali animazione camera: letti dal clip CameraAction (fallback al clip più lungo / default curriculum+ingresso+traslazione), non cablati.
  // Segmento lavori = [RESUME_FRAMES, totalFrames], lunghezza determinata dal glb (attualmente me.glb ha 100 frame).
  const totalFrames = useMemo(() => {
    const clips: any[] = animations || []
    const cam = clips.find((c: any) => c.name === 'CameraAction')
    const clip = cam || (clips.length ? clips.reduce((a, b) => (b.duration > a.duration ? b : a)) : null)
    return clip ? Math.round(clip.duration * FPS) : RESUME_FRAMES + 2 * WORKS_ENTRANCE
  }, [animations])

  // AnimationMixer: collega tutti i clip (manAction + CameraAction), imposta time frame per frame + update(0) per lo scrubbing
  const mixer = useMemo(() => new THREE.AnimationMixer(model), [model])
  const actions = useRef<any[]>([])
  useEffect(() => {
    if (!animations || animations.length === 0) return
    mixer.stopAllAction()
    actions.current = animations.map((clip) => {
      const a = mixer.clipAction(clip)
      a.play()
      a.paused = true
      return { action: a, duration: clip.duration }
    })
    return () => {
      mixer.stopAllAction()
      actions.current = []
    }
  }, [mixer, animations])

  // Non cambia la camera attiva (evita che il CoC post-processing mantenga in cache near/far della vecchia camera sfocando tutto).
  // Copia invece ogni frame la trasformazione mondo + fov della camera glb sulla camera predefinita.

  // Input mouse e touch a livello window (smouse è il valore smorzato)
  const mouse = useRef({ x: 0, y: 0 })
  const smouse = useRef({ x: 0, y: 0 })
  // Su mobile/touch: traccia se l'utente sta toccando (o ha toccato di recente) per attivare l'inseguimento occhi
  const pointerActive = useRef(false)
  useEffect(() => {
    let resetTimer: ReturnType<typeof setTimeout> | null = null
    const setFromClient = (clientX: number, clientY: number) => {
      mouse.current.x = (clientX / window.innerWidth) * 2 - 1
      mouse.current.y = -((clientY / window.innerHeight) * 2 - 1)
      pointerActive.current = true
    }
    const onMouseMove = (e: MouseEvent) => {
      setFromClient(e.clientX, e.clientY)
    }
    const onTouch = (e: TouchEvent) => {
      if (e.touches.length === 0) return
      if (resetTimer) {
        clearTimeout(resetTimer)
        resetTimer = null
      }
      setFromClient(e.touches[0].clientX, e.touches[0].clientY)
    }
    const onTouchEnd = () => {
      // Dopo il rilascio del dito, riporta dolcemente lo sguardo in posizione neutra
      if (resetTimer) clearTimeout(resetTimer)
      resetTimer = setTimeout(() => {
        pointerActive.current = false
        mouse.current.x = 0
        mouse.current.y = 0
      }, 1200)
    }
    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('touchstart', onTouch, { passive: true })
    window.addEventListener('touchmove', onTouch, { passive: true })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    window.addEventListener('touchcancel', onTouchEnd, { passive: true })
    return () => {
      if (resetTimer) clearTimeout(resetTimer)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('touchstart', onTouch)
      window.removeEventListener('touchmove', onTouch)
      window.removeEventListener('touchend', onTouchEnd)
      window.removeEventListener('touchcancel', onTouchEnd)
    }
  }, [])

  // Rilevamento mobile / touch (usato per pullback camera e shift timeline su schermi stretti ≤640px).
  const isMobile = useRef(
    typeof window !== 'undefined' &&
    (window.matchMedia?.('(pointer: coarse)').matches === true ||
      window.innerWidth <= 640)
  )

  // Elementi DOM ancoraggio curriculum (determinano il segmento attualmente riprodotto)
  const anchorEls = useRef<any>(null)
  // Elemento DOM galleria lavori (determina i frame della fase ingresso / traslazione lavori)
  const galleryEl = useRef<any>(null)

  // Riutilizza oggetti per evitare allocazioni ad ogni frame
  const frameSmooth = useRef(0)
  const posA = useRef(new THREE.Vector3())
  const posB = useRef(new THREE.Vector3())

  const tmpEuler = useRef(new THREE.Euler(0, 0, 0, 'YXZ'))
  const tmpQuat = useRef(new THREE.Quaternion())
  const desiredQuat = useRef(new THREE.Quaternion())
  const tmpVec = useRef(new THREE.Vector3())

  // Per copiare la trasformazione mondo della camera glb
  const camPos = useRef(new THREE.Vector3())
  const camQuat = useRef(new THREE.Quaternion())
  const camScl = useRef(new THREE.Vector3())
  const paraEuler = useRef(new THREE.Euler(0, 0, 0, 'YXZ'))
  const paraQuat = useRef(new THREE.Quaternion())

  useFrame((_, dt) => {
    const a = 1 - Math.pow(cam.damping, dt)

    // 1) Calcola l'indice continuo s dagli ancoraggi curriculum (coordinate documento):
    //    cima s≈-1, sysu centrato s=0, hotsar=1 … zooop=4
    if (!anchorEls.current) {
      anchorEls.current = POINTS.map((n) => document.querySelector(`[data-point="${n}"]`))
    }
    const els = anchorEls.current
    // Pausa sui nodi: rimappa la pausa su ogni segmento di scorrimento — vicino a un nodo s resta invariato (pausa),
    // al centro del segmento transisce rapidamente al nodo successivo. Cambia solo il ritmo "scorrimento→s", l'animazione glb resta funzione lineare di s.
    const d = THREE.MathUtils.clamp(cam.dwell, 0, 0.49)
    const dwell = (t: number) => {
      if (d <= 0) return t
      if (t < d) return 0
      if (t > 1 - d) return 1
      return THREE.MathUtils.smoothstep((t - d) / (1 - 2 * d), 0, 1)
    }
    let sTarget = THREE.MathUtils.clamp(frameSmooth.current / FRAMES_PER_NODE - 1, -1, M - 1)
    if (els && els.length === M && els.every(Boolean)) {
      // Linea di riferimento all'altezza NODE_LINE del viewport; l'ancoraggio usa la cima della voce (posizione testo, senza il grande padding inferiore)
      const refLine = window.scrollY + window.innerHeight * NODE_LINE
      const tops = els.map((el: any) => el.getBoundingClientRect().top + window.scrollY)
      if (refLine <= tops[0]) {
        // 顶部 → sysu 的渐入段：scrollY=0 时 s=-1（第 0 帧），sysu 到达参考线时 s=0
        const heroScroll = Math.max(1, tops[0] - window.innerHeight * NODE_LINE)
        sTarget = -1 + dwell(THREE.MathUtils.clamp(window.scrollY / heroScroll, 0, 1))
      } else if (refLine >= tops[M - 1]) {
        sTarget = M - 1
      } else {
        for (let i = 0; i < M - 1; i++) {
          if (refLine <= tops[i + 1]) {
            const t = (refLine - tops[i]) / Math.max(1, tops[i + 1] - tops[i])
            sTarget = i + dwell(t)
            break
          }
        }
      }
    }
    // 2) 帧驱动：先算"目标帧"（履历/作品统一，交界处两侧都是 RESUME_FRAMES → 连续），
    //    再对最终帧做一次缓动——避免之前"平滑 s + 直读 rectTop"两路径不一致导致的瞬跳。
    //    履历区 0–RESUME_FRAMES（节点 i→(i+1)·50）；作品区 = 入场（屏幕滑入）+ 首板块横移，直到末帧
    let frameTarget = THREE.MathUtils.clamp((sTarget + 1) * FRAMES_PER_NODE, 0, RESUME_FRAMES)
    let inWorks = false
    if (!galleryEl.current) galleryEl.current = document.querySelector('.wk-gallery')
    if (galleryEl.current) {
      const ih = window.innerHeight
      const rectTop = galleryEl.current.getBoundingClientRect().top
      const range = Math.max(0, galleryEl.current.offsetHeight - ih)
      if (rectTop < ih) {
        inWorks = true
        // 入场段结束帧（作品屏幕完全覆盖时）：履历末尾 + 入场帧数，钳到总帧
        const entranceEnd = Math.min(RESUME_FRAMES + WORKS_ENTRANCE, totalFrames)
        if (rectTop > 0) {
          // 作品屏幕从底部(rectTop=ih)滑到完全覆盖(rectTop=0)：入场帧段
          const pA = THREE.MathUtils.clamp(1 - rectTop / ih, 0, 1)
          frameTarget = RESUME_FRAMES + (entranceEnd - RESUME_FRAMES) * pA
        } else {
          // 已钉住，首板块水平移入（前一整屏 100vw 横移）：入场结束 → 末帧，之后定格末帧
          // 竖滚与横移 1:1（px）；横移 100vw = innerWidth px
          const scrolled = THREE.MathUtils.clamp(-rectTop, 0, range)
          const pB = THREE.MathUtils.clamp(scrolled / window.innerWidth, 0, 1)
          frameTarget = entranceEnd + (totalFrames - entranceEnd) * pB
        }
      }
    }
    // 缓动程度随目标帧过渡：≤RESUME_FRAMES 正常平滑；入场段渐关；入场后 a=1（直接跟手、无 smooth）
    const smoothOff = THREE.MathUtils.smoothstep(frameTarget, RESUME_FRAMES, RESUME_FRAMES + WORKS_ENTRANCE)
    const aEff = THREE.MathUtils.lerp(a, 1, smoothOff)
    frameSmooth.current += (frameTarget - frameSmooth.current) * aEff
    const frame = frameSmooth.current
    // Tutti i clip condividono la timeline: time = frame/FPS, ciascuno limitato alla propria durata
    // (i clip più corti mantengono l'ultimo frame dopo la fine, il clip camera CameraAction copre tutto totalFrames)
    if (actions.current.length) {
      const t = frame / FPS
      for (const { action: act, duration } of actions.current) {
        act.time = Math.min(t, duration)
      }
      mixer.update(0)
    }
    if (frameRef) frameRef.current = frame

    // Indice continuo per la messa a fuoco nel segmento curriculum: derivato inversamente dal frame smorzato per sincronizzare fuoco e camera
    const s = THREE.MathUtils.clamp(frame / FRAMES_PER_NODE - 1, -1, M - 1)

    // 3) Autofocus: sezione lavori segue l'oggetto vuoto focus-works del glb; sezione curriculum interpola sugli ancoraggi focus
    //    (legge le coordinate mondo dopo mixer.update per coerenza con il frame corrente)
    if (focusRef) {
      if (inWorks && focusNode) {
        focusNode.getWorldPosition(focusRef.current)
      } else if (s < 0 && startPoint && points[0]) {
        startPoint.getWorldPosition(posA.current)
        points[0].getWorldPosition(posB.current)
        focusRef.current.lerpVectors(posA.current, posB.current, THREE.MathUtils.clamp(s + 1, 0, 1))
      } else {
        const sc = THREE.MathUtils.clamp(s, 0, M - 1)
        const iA = Math.floor(sc)
        const iB = Math.min(iA + 1, M - 1)
        const f = sc - iA
        if (points[iA] && points[iB]) {
          points[iA].getWorldPosition(posA.current)
          points[iB].getWorldPosition(posB.current)
          focusRef.current.lerpVectors(posA.current, posB.current, f)
        }
      }
    }

    // 3b) DoF: quando il glb ha parametri per ancoraggio (esportati da intro3d), interpola bokeh/focusRange tra ancoraggi adiacenti lungo l'indice continuo,
    //     scrivendo nei refs per Post2 (riproduce fedelmente intro3d); senza parametri (vecchio glb) scrive sentinella -1 → Post2 usa il mix globale.
    if (dofBokehRef && dofRangeRef) {
      if (!dof.has) {
        dofBokehRef.current = -1
      } else {
        const sample = (arr: number[], sv: number, wv: number): number => {
          if (inWorks) return wv
          if (s < 0) return THREE.MathUtils.lerp(sv, arr[0] ?? sv, THREE.MathUtils.clamp(s + 1, 0, 1))
          const sc = THREE.MathUtils.clamp(s, 0, M - 1)
          const iA = Math.floor(sc)
          const iB = Math.min(iA + 1, M - 1)
          return THREE.MathUtils.lerp(arr[iA] ?? 0, arr[iB] ?? 0, sc - iA)
        }
        dofBokehRef.current = sample(dof.bokeh, dof.startBokeh, dof.worksBokeh)
        // focusRange scalato in unità mondo secondo il group del modello (la scena è ingrandita di scale, quindi l'intervallo nitido va scalato proporzionalmente per mantenere la resa di intro3d).
        dofRangeRef.current = sample(dof.range, dof.startRange, dof.worksRange) * scale
      }
    }

    // 2b) Copia la trasformazione mondo della camera glb nella camera predefinita e applica parallasse orbitale del mouse attorno al fuoco (la posizione su schermo del fuoco resta invariata)
    const camera: any = get().camera
    if (glbCam && camera.isPerspectiveCamera) {
      glbCam.updateWorldMatrix(true, false)
      glbCam.matrixWorld.decompose(camPos.current, camQuat.current, camScl.current)
      // Smorzamento mouse: converge asintoticamente al valore target
      const me = 1 - Math.pow(cam.parallaxEase, dt)
      smouse.current.x += (mouse.current.x - smouse.current.x) * me
      smouse.current.y += (mouse.current.y - smouse.current.y) * me
      const ax = THREE.MathUtils.degToRad(cam.parallax)
      paraEuler.current.set(-smouse.current.y * ax, -smouse.current.x * ax, 0)
      paraQuat.current.setFromEuler(paraEuler.current)
      // Ruota la posizione camera attorno al fuoco + ruota l'orientamento in sincrono → il fuoco resta fermo, solo i dintorni producono parallasse
      tmpVec.current
        .copy(camPos.current)
        .sub(focusRef.current)
        .applyQuaternion(paraQuat.current)
      // Su mobile allontana lungo «fuoco→camera»: la posizione su schermo del fuoco resta invariata, il soggetto è più piccolo con più spazio attorno
      if (isMobile.current) tmpVec.current.multiplyScalar(cam.mobilePullback)
      tmpVec.current.add(focusRef.current)
      camera.position.copy(tmpVec.current)
      camera.quaternion.multiplyQuaternions(paraQuat.current, camQuat.current)
      // Su mobile nella «fase timeline» sposta l'inquadratura a sinistra per scostare il soggetto dal testo a piena larghezza.
      // Peso: entra gradualmente da Hero (s: -0.8→0.3), esce nella sezione lavori con smoothOff → nessuna discontinuità.
      if (isMobile.current && cam.mobileTimelineShift !== 0) {
        const tlWeight = THREE.MathUtils.smoothstep(s, -0.8, 0.3) * (1 - smoothOff)
        if (tlWeight > 0) {
          // translateX lungo +X locale (destra schermo); negativo → camera si sposta a sinistra
          const dist = camera.position.distanceTo(focusRef.current)
          camera.translateX(-dist * cam.mobileTimelineShift * tlWeight)
        }
      }
      if (camera.fov !== glbCam.fov) {
        camera.fov = glbCam.fov
        camera.updateProjectionMatrix()
      }
    }

    // 4) Inseguimento occhi (usa la camera attiva per la proiezione su schermo); attivo sia su mouse che su touch mobile
    if (!eye.enabled || eyes.length === 0) return
    if (isMobile.current && !pointerActive.current) {
      // Nessun tocco attivo su mobile: riporta dolcemente gli occhi allo sguardo neutro frontale
      for (const e of eyes) {
        e.obj.quaternion.slerp(e.base, 0.08)
      }
      return
    }
    const sx = eye.invertX ? -1 : 1
    const sy = eye.invertY ? -1 : 1

    let ax = 0
    let ay = 0
    for (const e of eyes) {
      e.obj.getWorldPosition(tmpVec.current).project(camera)
      ax += tmpVec.current.x
      ay += tmpVec.current.y
    }
    ax /= eyes.length
    ay /= eyes.length

    const mx = mouse.current.x - ax
    const my = mouse.current.y - ay
    const maxYawRad = THREE.MathUtils.degToRad(eye.maxYaw)
    const maxPitchRad = THREE.MathUtils.degToRad(eye.maxPitch)
    // tanh garantisce una saturazione morbida entro ±maxYaw / ±maxPitch anche quando gli occhi sono vicini al bordo schermo
    const yawBase = sx * Math.tanh(mx * eye.gain) * maxYawRad
    const pitch = THREE.MathUtils.clamp(sy * Math.tanh(-my * eye.gain) * maxPitchRad, -maxPitchRad, maxPitchRad)

    const dist = Math.hypot(mx, my)
    const convWeight = THREE.MathUtils.clamp(1 - dist / eye.crossRadius, 0, 1)
    const convRad = THREE.MathUtils.degToRad(eye.crossEye) * convWeight

    for (const e of eyes) {
      const yaw = THREE.MathUtils.clamp(yawBase - e.sx * convRad, -maxYawRad, maxYawRad)
      tmpEuler.current.set(pitch, yaw, 0)
      tmpQuat.current.setFromEuler(tmpEuler.current)
      desiredQuat.current.copy(tmpQuat.current).multiply(e.base)
      e.obj.quaternion.slerp(desiredQuat.current, eye.smooth)
    }
  })

  return (
    <group
      position={[posX, posY, posZ]}
      rotation={[0, (rotationY * Math.PI) / 180, 0]}
      scale={scale}
    >
      <primitive object={model} />
    </group>
  )
}

// Post-processing: DepthOfField → Bloom → SMAA.
// Il fuoco DoF segue focusRef frame per frame (autofocus); tra i frame 30–220 stringe l'intervallo nitido e aumenta la sfocatura.
function Post2({
  focusRef,
  frameRef,
  dofBokehRef,
  dofRangeRef,
}: {
  focusRef: MutableRefObject<THREE.Vector3>
  frameRef: MutableRefObject<number>
  dofBokehRef: MutableRefObject<number>
  dofRangeRef: MutableRefObject<number>
}) {
  const post = {
    bloomIntensity: 0.6,
    bloomThreshold: 0.82,
    dof: true,
    startBokeh: 7.4,
    startRange: 2.0,
    focusBokeh: 11.0,
    focusRange: 0.15,
    startBlendFrame: 48,
    endBlendFrame: RESUME_FRAMES - 50, // Vicino all'ultimo nodo torna al preset DoF del "frame iniziale" (originale 250−50=200)
  }

  const dofRef = useRef<any>(null)
  useFrame(() => {
    const e = dofRef.current
    if (!e) return
    if (e.target && focusRef) e.target.copy(focusRef.current)
    // Peso w=1 usa "preset frame iniziale", w=0 usa "preset punto di fuoco".
    // All'inizio (f→0) e all'ultimo nodo (f→RESUME_FRAMES) usa il preset iniziale; ai nodi intermedi usa il preset di fuoco.
    const f = frameRef ? frameRef.current : 0
    const wStart = 1 - THREE.MathUtils.smoothstep(f, 0, post.startBlendFrame)
    const wEnd = THREE.MathUtils.smoothstep(f, post.endBlendFrame, RESUME_FRAMES)
    const w = Math.max(wStart, wEnd)
    if (dofBokehRef && dofBokehRef.current >= 0) {
      // Parametri DoF per ancoraggio integrati nel glb (esportazione intro3d): usati direttamente, riproducono fedelmente sfocatura/intervallo nitido di intro3d (bokeh=0 disattiva DoF in quel punto).
      e.bokehScale = dofBokehRef.current
      if (e.cocMaterial) e.cocMaterial.focusRange = Math.max(1e-4, dofRangeRef ? dofRangeRef.current : post.focusRange)
    } else {
      // Vecchio glb (senza parametri per ancoraggio): mantiene i preset globali basati sui frame.
      e.bokehScale = THREE.MathUtils.lerp(post.focusBokeh, post.startBokeh, w)
      if (e.cocMaterial) e.cocMaterial.focusRange = THREE.MathUtils.lerp(post.focusRange, post.startRange, w)
    }
  })

  return (
    <EffectComposer multisampling={0} stencilBuffer={false} depthBuffer>
      {(post.dof ? (
        <DepthOfField
          ref={dofRef}
          target={[0, 1.3, 0]}
          worldFocusRange={post.focusRange}
          bokehScale={post.focusBokeh}
          height={480}
        />
      ) : null) as any}
      <Bloom
        mipmapBlur
        intensity={post.bloomIntensity}
        luminanceThreshold={post.bloomThreshold}
        luminanceSmoothing={0.3}
      />
      <SMAA />
    </EffectComposer>
  )
}

// Componente radice della scena: mostra me.glb (camera guidata da animazione glb + scorrimento)
export default function Scene() {
  const focusRef = useRef(new THREE.Vector3(0, 1.3, 0))
  const frameRef = useRef(0)
  // DoF per ancoraggio (presente nei glb esportati da intro3d): Man2 scrive ogni frame, Post2 legge. dofBokeh=-1 indica nessun parametro → Post2 usa il vecchio mix globale.
  const dofBokehRef = useRef(-1)
  const dofRangeRef = useRef(0.15)
  return (
    <>
      <GradientBackground />

      <Suspense fallback={null}>
        <Lights />
        <Man2 focusRef={focusRef} frameRef={frameRef} dofBokehRef={dofBokehRef} dofRangeRef={dofRangeRef} />
      </Suspense>

      <Post2 focusRef={focusRef} frameRef={frameRef} dofBokehRef={dofBokehRef} dofRangeRef={dofRangeRef} />
    </>
  )
}

useGLTF.preload(`${import.meta.env.BASE_URL}models/me.glb`)
