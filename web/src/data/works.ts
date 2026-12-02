// Dati del portfolio (bilingue). 5 sezioni principali → clicca per aprire i dettagli del lavoro.
// Guidato dai dati: per aggiungere/rimuovere sezioni o lavori modifica solo questo file, Works.tsx si occupa solo del rendering.
//
// Campi della sezione:
//   id        Identificatore univoco (usato per l'animazione shared element framer layoutId)
//   no        Numero '01'…'05'
//   title     Titolo della sezione
//   tagline   Frase a destra della riga indice
//   items[]   Elenco lavori piatto: { name, meta?, tags?, link? }
//             Cliccando su un item si apre il dettaglio a schermo intero, con campi opzionali media/testo:
//             { image?, video?, year?, desc? } (in mancanza, media segnaposto e descrizione da meta/tag)
//   groups[]  Lavori raggruppati (alternativa a items): { heading, items: string[] }
//   awards[]  Chip premi (opzionale)
//   footer    Riga tecnologie/note in basso (opzionale)

export interface WorkListItem {
  name: string
  meta?: string
  tags?: string[]
  link?: string
  slug?: string
}

export interface WorkGroup {
  heading: string
  items: string[]
}

export interface WorkSection {
  id: string
  no: string
  title: string
  tagline: string
  items?: WorkListItem[]
  groups?: WorkGroup[]
  awards?: string[]
  footer?: string
}

export interface WorksLang {
  title: string
  closeLabel: string
  openLabel: string
  hint: string
  awardsLabel: string
  visitLabel: string
  detailPlaceholder: string
  phImageLabel: string
  phButtonLabel: string
  countLabel: (n: number) => string
  sections: WorkSection[]
}

export const WORKS: Record<'zh' | 'en', WorksLang> = {
  zh: {
    title: 'Works',
    closeLabel: 'Indietro',
    openLabel: 'Esplora',
    hint: 'Continua a scorrere',
    awardsLabel: 'Riconoscimenti',
    visitLabel: 'Visita il progetto',
    detailPlaceholder: 'Dettagli del progetto in arrivo.',
    phImageLabel: 'Immagine / Video',
    phButtonLabel: 'Link esterno',
    countLabel: (n) => `${n} progetti`,
    sections: [
      {
        id: 'ad',
        no: '01',
        title: 'AI & Embedded ML',
        tagline: 'STMicroelectronics · R&D',
        items: [
          {
            name: 'SpoofingGEN & Embedded Anti-Spoofing',
            meta: 'GNSS/IMU · STM32',
            tags: ['Python', 'PyTorch', 'STM32Cube.AI'],
            slug: 'spoofinggen',
          },
          {
            name: 'Anti-Spoofing Veicolare (Domanda di Brevetto)',
            meta: 'Co-inventore',
            tags: ['Sensor Fusion', 'Edge ML'],
            slug: 'spoofinggen',
          },
        ],
        awards: ['Domanda di brevetto depositata'],
        footer: 'Python · PyTorch · Scikit-learn · C · STM32Cube.AI',
      },
      {
        id: 'maker',
        no: '02',
        title: 'Sistemi IoT & Smart Grid',
        tagline: 'Architetture Distribuite & Embedded',
        items: [
          {
            name: 'IoTail — Piattaforma IoT per Cucce Smart',
            meta: 'Microservizi',
            tags: ['Python', 'MQTT', 'Docker'],
            slug: 'iotail',
          },
          {
            name: 'Sistema di Gestione Smart Microgrid',
            meta: 'INRIM',
            tags: ['C', 'LabVIEW'],
            slug: 'smart-microgrid',
          },
        ],
        footer: 'Python · CherryPy · MQTT · REST APIs · Docker · C · LabVIEW',
      },
      {
        id: 'product',
        no: '03',
        title: 'Navigazione & Algoritmi',
        tagline: 'Politecnico di Torino',
        items: [
          {
            name: 'PoliTo Indoor Navigation',
            meta: 'UWB Positioning',
            tags: ['UWB', 'Triangolazione', 'Mobile'],
            slug: 'polito-indoor-navigation',
          },
        ],
        footer: 'UWB Ranging · Pathfinding · Mobile Integration',
      },
      {
        id: 'graphics',
        no: '04',
        title: 'Biomedical & Stack',
        tagline: 'Signal & Image Processing · Competenze',
        items: [
          {
            name: 'Biomedical Signal & Image Processing',
            meta: 'Melanoma · EEG · Parkinson',
            tags: ['OpenCV', 'MATLAB', 'ML'],
            slug: 'biomedical-signal-image',
          },
          {
            name: 'Competenze Tecniche & Contatti',
            meta: 'Full-Stack · AI · Embedded',
            link: 'https://github.com/claudiosul',
            slug: 'tech-stack',
          },
        ],
        footer: 'PyTorch · TensorFlow · OpenCV · FastAPI · React · TypeScript · Flutter · SQL/NoSQL',
      },
    ],
  },
  en: {
    title: 'Works',
    closeLabel: 'Back',
    openLabel: 'Explore',
    hint: 'Keep scrolling',
    awardsLabel: 'Recognition',
    visitLabel: 'View project',
    detailPlaceholder: 'Project details coming soon.',
    phImageLabel: 'Image / Video',
    phButtonLabel: 'External link',
    countLabel: (n) => `${n} works`,
    sections: [
      {
        id: 'ad',
        no: '01',
        title: 'AI & Embedded ML',
        tagline: 'STMicroelectronics · R&D',
        items: [
          {
            name: 'SpoofingGEN & Embedded Anti-Spoofing',
            meta: 'GNSS/IMU · STM32',
            tags: ['Python', 'PyTorch', 'STM32Cube.AI'],
            slug: 'spoofinggen',
          },
          {
            name: 'Vehicular Anti-Spoofing Detection',
            meta: 'Co-inventor',
            tags: ['Sensor Fusion', 'Edge ML'],
            slug: 'spoofinggen',
          },
        ],
        awards: ['Filed Patent Application'],
        footer: 'Python · PyTorch · Scikit-learn · C · STM32Cube.AI',
      },
      {
        id: 'maker',
        no: '02',
        title: 'IoT & Smart Systems',
        tagline: 'Distributed & Microgrid Architectures',
        items: [
          {
            name: 'IoTail — Smart Pet Kennel IoT Platform',
            meta: 'Microservices',
            tags: ['Python', 'MQTT', 'Docker'],
            slug: 'iotail',
          },
          {
            name: 'Smart Microgrid Management System',
            meta: 'INRIM',
            tags: ['C', 'LabVIEW'],
            slug: 'smart-microgrid',
          },
        ],
        footer: 'Python · CherryPy · MQTT · REST APIs · Docker · C · LabVIEW',
      },
      {
        id: 'product',
        no: '03',
        title: 'Positioning & Mobile',
        tagline: 'Politecnico di Torino',
        items: [
          {
            name: 'PoliTo Indoor Navigation',
            meta: 'UWB Positioning',
            tags: ['UWB', 'Algorithms', 'Mobile Integration'],
            slug: 'polito-indoor-navigation',
          },
        ],
        footer: 'UWB Ranging · Triangulation · Pathfinding',
      },
      {
        id: 'graphics',
        no: '04',
        title: 'Biomedical & Stack',
        tagline: 'Signal & Image Processing · Skills',
        items: [
          {
            name: 'Biomedical Signal & Image Processing',
            meta: 'Melanoma · EEG · Parkinson’s',
            tags: ['OpenCV', 'MATLAB', 'ML'],
            slug: 'biomedical-signal-image',
          },
          {
            name: 'Core Skills & Links',
            meta: 'AI · Embedded · Full-Stack',
            link: 'https://github.com/claudiosul',
            slug: 'tech-stack',
          },
        ],
        footer: 'PyTorch · TensorFlow · OpenCV · FastAPI · React · TypeScript · Flutter · SQL/NoSQL',
      },
    ],
  },
}

// Immagine di copertina della sezione (copertina a tutta altezza a sinistra di ogni card nella galleria orizzontale). Da inserire in public/works/covers/.
// In mancanza di immagine, la colonna sinistra usa un segnaposto sfumato con numero grande; si attiva automaticamente inserendo l'immagine.
export const SECTION_COVERS: Record<string, string> = {
  ad: `${import.meta.env.BASE_URL}works/covers/ad.jpg`,
  maker: `${import.meta.env.BASE_URL}works/covers/maker.jpg`,
  product: `${import.meta.env.BASE_URL}works/covers/product.jpg`,
  graphics: `${import.meta.env.BASE_URL}works/covers/graphics.jpg`,
}

// Conta il numero di lavori di una sezione (somma di items o groups), usato per la visualizzazione in hover sulla riga indice
export function sectionCount(section: WorkSection): number {
  if (section.items) return section.items.length
  if (section.groups) return section.groups.reduce((n, g) => n + g.items.length, 0)
  return 0
}
