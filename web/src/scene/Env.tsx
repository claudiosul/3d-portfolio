import { useEffect, useRef } from 'react'
import { useThree, useLoader } from '@react-three/fiber'
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js'
import * as THREE from 'three'

// env.hdr come ambiente di illuminazione / riflessione (IBL), e opzionalmente come sfondo visibile (sostituisce la sfera del cielo Sky.jsx).
// three r163+ supporta nativamente scene.environmentRotation / scene.backgroundRotation.
export default function Env({
  intensity,
  rotationX,
  rotationY,
  rotationZ,
  asBackground,
  bgIntensity,
  bgBlur,
}: {
  intensity: number
  rotationX: number
  rotationY: number
  rotationZ: number
  asBackground: boolean
  bgIntensity: number
  bgBlur: number
}) {
  const scene = useThree((s) => s.scene)
  const texture = useLoader(RGBELoader, `${import.meta.env.BASE_URL}textures/env.hdr`)

  // Registra lo sfondo precedente (colore scuro impostato in App.jsx), ripristinato alla chiusura di asBackground.
  const initialBg = useRef<any>(null)
  useEffect(() => {
    initialBg.current = scene.background
  }, [scene])

  // Come ambiente di illuminazione/riflessione
  useEffect(() => {
    texture.mapping = THREE.EquirectangularReflectionMapping
    scene.environment = texture
    return () => {
      scene.environment = null
    }
  }, [scene, texture])

  useEffect(() => {
    scene.environmentIntensity = intensity
  }, [scene, intensity])

  // Rotazione: lo stesso set di angoli di Eulero (gradi→radianti) guida sia le riflessioni ambientali che l'orientamento dello sfondo
  useEffect(() => {
    const x = THREE.MathUtils.degToRad(rotationX)
    const y = THREE.MathUtils.degToRad(rotationY)
    const z = THREE.MathUtils.degToRad(rotationZ)
    scene.environmentRotation.set(x, y, z)
    scene.backgroundRotation.set(x, y, z)
  }, [scene, rotationX, rotationY, rotationZ])

  // Come sfondo visibile
  useEffect(() => {
    scene.background = asBackground ? texture : initialBg.current
    return () => {
      scene.background = initialBg.current
    }
  }, [scene, texture, asBackground])

  // Controllo esposizione sfondo: backgroundIntensity scala solo la luminosità visibile dello sfondo senza influenzare l'illuminazione della scena;
  // backgroundBlurriness ammorbidisce lo sfondo attenuando i riflessi abbaglianti.
  useEffect(() => {
    scene.backgroundIntensity = bgIntensity
    scene.backgroundBlurriness = bgBlur
  }, [scene, bgIntensity, bgBlur])

  return null
}
