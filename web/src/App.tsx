import { Suspense, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import * as THREE from 'three'
import Scene from './scene/Scene'
import NoiseOverlay from './ui/NoiseOverlay'
import Resume from './ui/Resume'
import Works from './ui/Works'
import LoadingScreen from './ui/LoadingScreen'
import { useStore } from './store'

function Backdrop() {
  // Clicca nello spazio vuoto per chiudere i dettagli
  const setActive = useStore((s) => s.setActive)
  return (
    <mesh position={[0, 0, -40]} onClick={() => setActive(null)}>
      <planeGeometry args={[600, 300]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>
  )
}

type Lang = 'en' | 'zh'

const COPY = {
  en: {
    title: 'Claudio Sulas',
    paragraphs: [
      "Hi there, I'm Claudio — a chronically curious engineer powered by coffee. I spend my days teaching machines how to think, picking up new tech stacks just for the fun of it, connecting hardware with smart code and and making AI do cool things. If there’s a rabbit hole of new skills to learn, I’m already halfway down.",
    ],
  },
  zh: {
    title: 'Claudio Sulas',
    paragraphs: [
      "Laureato magistrale in ICT Engineering al Politecnico di Torino, specializzato in AI/ML, sensor fusion e sistemi embedded. Esperto nello sviluppo di pipeline end-to-end, dalla modellazione matematica e signal processing fino al deployment edge e alle architetture IoT full-stack.",
    ],
  },
}

function Hero({ lang, cueOpacity }: { lang: Lang; cueOpacity: MotionValue<number> }) {
  const { title, paragraphs } = COPY[lang]
  const aboutRef = useRef(null)
  // Punto d'inizio anticipato: inizia quando la cima di about è al 60% del viewport (offset[0] progresso 0), arriva in cima a progresso 1
  const { scrollYProgress } = useScroll({
    target: aboutRef,
    offset: ['start 0.6', 'start start'],
  })
  // L'opacità scende a 0 quando la cima di about sale a circa 30vh: inizio 60%→a progresso p la cima è a 0.6×(1−p),
  // ponendo =0.3 si ottiene p=0.5, quindi intervallo opacity [0, 0.5]
  const blur = useTransform(scrollYProgress, [0, 0.5], ['blur(0px)', 'blur(16px)'])
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0])
  // Parallasse: il titolo sale più velocemente e il letter-spacing si allarga allo scorrimento; il corpo sale più lentamente
  const titleY = useTransform(scrollYProgress, [0, 1], [0, -96])
  const bodyY = useTransform(scrollYProgress, [0, 1], [0, -52])
  const titleSpacing = useTransform(scrollYProgress, [0, 1], ['0.01em', '0.42em'])
  return (
    <section className="hero">
      <motion.div
        className="about"
        lang={lang}
        ref={aboutRef}
        style={{ filter: blur, opacity }}
      >
        {/* Animazione d'ingresso sul livello interno per evitare che il suo fill blocchi l'opacity dello scorrimento esterno */}
        <div className="about-intro">
          <motion.h1 className="about-title" style={{ y: titleY, letterSpacing: titleSpacing }}>
            {title}
          </motion.h1>
          {paragraphs.map((p, i) => (
            <motion.p key={i} className="about-body" style={{ y: bodyY }}>
              {p}
            </motion.p>
          ))}
        </div>
      </motion.div>
      <motion.div className="scroll-cue" style={{ opacity: cueOpacity }} aria-hidden="true">
        <span className="scroll-cue-label">{lang === 'en' ? 'SCROLL' : 'SCORRI GIÙ'}</span>
        <span className="scroll-cue-track">
          <span className="scroll-cue-dot" />
        </span>
      </motion.div>
    </section>
  )
}

function LangToggle({ lang, onToggle }: { lang: Lang; onToggle: () => void }) {
  return (
    <button className="lang-toggle" onClick={onToggle} aria-label="Cambia lingua / Switch language">
      {lang === 'en' ? 'IT' : 'EN'}
    </button>
  )
}

export default function App() {
  const [lang, setLang] = useState<Lang>('en')
  const { scrollY } = useScroll()
  // Livello sezione lavori: usa l'avanzamento della cima della sezione dal fondo al centro del viewport per guidare oscuramento + sfocatura 3D
  const worksRef = useRef(null)
  const { scrollYProgress: worksProgress } = useScroll({
    target: worksRef,
    offset: ['start end', 'start center'],
  })
  const fogBg = useTransform(
    worksProgress,
    [0, 1],
    ['rgba(8, 11, 18, 0)', 'rgba(8, 11, 18, 0.41)'] // Oscuramento dimezzato (originale 0.82)
  )
  const fogBlur = useTransform(worksProgress, [0, 1], ['blur(0px)', 'blur(10px)'])
  // Oscuramento allo scorrimento: lascia la prima schermata e oscura la scena 3D per garantire la leggibilità del curriculum
  const scrimOpacity = useTransform(scrollY, [0, 520], [0, 0.4])
  // Il suggerimento di scorrimento della prima schermata sfuma di conseguenza
  const cueOpacity = useTransform(scrollY, [0, 160], [1, 0])
  // Sfondo sfumato inferiore della prima schermata: sfuma dopo aver iniziato a scorrere
  const heroGradientOpacity = useTransform(scrollY, [0, 240], [1, 0])
  // Binario destro satinato: appare entrando nella sezione curriculum (niente satinatura nella prima schermata)
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800
  const railOpacity = useTransform(scrollY, [vh * 0.5, vh * 1.1], [0, 1])
  // Cornice decorativa/angoli della prima schermata: sfuma allo scorrimento
  const heroChromeOpacity = useTransform(scrollY, [0, 280], [1, 0])

  return (
    <>
      {/* Overlay di caricamento: copre lo schermo intero finché tutti i modelli non sono caricati, poi sfuma */}
      <LoadingScreen />

      {/* Sfondo 3D fisso */}
      <div className="scene-bg">
        <Canvas
          shadows={{ type: THREE.PCFShadowMap }}
          dpr={[1, 1.5]}
          camera={{ position: [0, 5, 19], fov: 39, near: 0.1, far: 500 }}
          gl={{ antialias: false, stencil: false, depth: true, toneMapping: THREE.ACESFilmicToneMapping }}
        >
          <color attach="background" args={['#0a0e16']} />
          <Suspense fallback={null}>
            <Backdrop />
            <Scene />
          </Suspense>
        </Canvas>
      </div>

      {/* Livello di oscuramento allo scorrimento */}
      <motion.div className="scrim" style={{ opacity: scrimOpacity }} aria-hidden="true" />

      {/* Livello fisso sezione lavori: solo oscuramento (dimezzato), sfocatura commentata per ora */}
      <motion.div
        className="stage-fog"
        style={{ background: fogBg /* , backdropFilter: fogBlur, WebkitBackdropFilter: fogBlur */ }}
        aria-hidden="true"
      />

      {/* Binario destro satinato fisso (appare entrando nella sezione curriculum) */}
      <motion.div className="glass-rail" style={{ opacity: railOpacity }} aria-hidden="true" />

      {/* Sfondo sfumato inferiore prima schermata, sfuma allo scorrimento — commentato temporaneamente per verificare effetto */}
      {/* <motion.div
        className="hero-gradient"
        style={{ opacity: heroGradientOpacity }}
        aria-hidden="true"
      /> */}

      {/* Selettore lingua temporaneamente nascosto, predefinito italiano */}
      {/* <LangToggle lang={lang} onToggle={() => setLang((l) => (l === 'en' ? 'zh' : 'en'))} /> */}

      {/* Decorazione prima schermata: cornice interna sottile + marcatori ai 4 angoli + metadati negli angoli (sfuma allo scorrimento) */}
      <motion.div className="hero-chrome" style={{ opacity: heroChromeOpacity }} aria-hidden="true">
        <div className="hero-frame" />
        <span className="hero-mark tl">+</span>
        <span className="hero-mark tr">+</span>
        <span className="hero-mark bl">+</span>
        <span className="hero-mark br">+</span>
        <div className="hero-meta hm-tl">
          <span className="hm-name">Claudio Sulas</span>
          <span>ICT &amp; Electronic Engineer · AI &amp; Embedded ML Engineer</span>
        </div>
        <div className="hero-meta hm-tr">Portfolio — 2026</div>
        <div className="hero-meta hm-bl">AI · Embedded ML · IoT</div>
        <div className="hero-meta hm-right">Based in Turin, Italy</div>
      </motion.div>

      {/* Livello grana pellicola a schermo intero (fusione multiply) */}
      <NoiseOverlay />

      {/* Contenuto scorrevole */}
      <main className="content">
        <Hero lang={lang} cueOpacity={cueOpacity} />
        <Resume lang={lang} />
        <Works lang={lang} innerRef={worksRef} />
      </main>
    </>
  )
}
