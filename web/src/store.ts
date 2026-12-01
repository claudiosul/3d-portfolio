import { create } from 'zustand'

// Stato interattivo globale: dominio attualmente espanso / dominio in hover / ingresso completato
interface StoreState {
  active: string | null // id del dominio attualmente espanso (null = panoramica)
  hovered: string | null // id del dominio in hover
  entered: boolean // se l'ingresso è stato completato
  setActive: (id: string | null) => void
  setHovered: (id: string | null) => void
  enter: () => void
}

export const useStore = create<StoreState>((set) => ({
  active: null,
  hovered: null,
  entered: false,
  setActive: (id) => set({ active: id }),
  setHovered: (id) => set({ hovered: id }),
  enter: () => set({ entered: true }),
}))

// Hook di debug in sviluppo: in console si può usare __store.getState().setActive('ads')
declare global {
  interface Window {
    __store?: typeof useStore
  }
}
if (import.meta.env.DEV) window.__store = useStore
