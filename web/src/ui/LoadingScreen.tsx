import { useEffect, useRef, useState } from 'react'
import { useProgress } from '@react-three/drei'

// Overlay di caricamento a schermo intero: legge l'avanzamento di three LoadingManager (useProgress),
// dopo che tutti i modelli/texture sono caricati (avanzamento arrivato a 100) sfuma e si smonta, garantendo che la scena sia pronta all'ingresso.
// UI puramente dinamica: anello rotante che si riempie con l'avanzamento reale, senza testo.
// Usa transizioni CSS + setTimeout per controllare dissolvenza/smontaggio (non dipende da rAF, affidabile anche in background/offscreen).
export default function LoadingScreen() {
  const { progress } = useProgress()
  // reached: se l'avanzamento ha raggiunto il 100% (unidirezionale false→true, evita sfarfallii nel caricamento a blocchi)
  const [reached, setReached] = useState(false)
  const [hiding, setHiding] = useState(false) // inizia dissolvenza
  const [removed, setRemoved] = useState(false) // smontaggio completo
  // Registra l'avanzamento massimo per evitare che l'anello si ritragga quando si registrano risorse a blocchi
  const peak = useRef(0)
  peak.current = Math.max(peak.current, Math.min(Math.max(progress, 0), 100))

  useEffect(() => {
    if (progress >= 100) setReached(true)
  }, [progress])

  // Dopo aver raggiunto il 100%: pausa breve → dissolvenza → smontaggio (una tantum, bloccato e non influenzato da cambi successivi)
  useEffect(() => {
    if (!reached) return
    const t1 = setTimeout(() => setHiding(true), 400)
    const t2 = setTimeout(() => setRemoved(true), 1100)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [reached])

  if (removed) return null

  const R = 34
  const C = 2 * Math.PI * R
  const offset = C * (1 - peak.current / 100)

  return (
    <div className={`loading-screen${hiding ? ' is-hidden' : ''}`} aria-hidden="true">
      <div className="loading-ring">
        <svg viewBox="0 0 80 80">
          <circle className="lr-track" cx="40" cy="40" r={R} />
          <circle
            className="lr-arc"
            cx="40"
            cy="40"
            r={R}
            style={{ strokeDasharray: C, strokeDashoffset: offset }}
          />
        </svg>
      </div>
    </div>
  )
}
