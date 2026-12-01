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
    awardsLabel: 'Premi',
    visitLabel: 'Visita il lavoro',
    detailPlaceholder: 'Descrizione del tuo lavoro',
    phImageLabel: 'Immagine / Video',
    phButtonLabel: 'Pulsante link',
    countLabel: (n) => `${n} lavori`,
    sections: [
      {
        id: 'ad',
        no: '01',
        title: 'Progetti pubblicitari',
        tagline: 'Studio Bad Printer',
        items: [
          { name: 'Chi suona il Guqin', meta: 'Progetto interattivo', slug: 'guqin' },
          { name: 'Lianhe Zaobao · Macchina del tempo del campus', meta: 'Progetto interattivo', slug: 'time-machine' },
          { name: 'Raccolta animazioni', meta: 'Animazione', slug: 'animation-collection' },
          { name: 'Altri lavori', slug: 'other-works' },
        ],
        awards: ['Tiger Roar', 'FWA', 'Awwwards'],
      },
      {
        id: 'maker',
        no: '02',
        title: 'Content Creator',
        tagline: '230K follower ｜ Creator annuale',
        items: [
          {
            name: 'Ho trasformato la parete di vetro dello studio in una console di gioco',
            meta: '17M visualizzazioni',
            tags: ['Bilibili Weekly Picks', 'Bilibili Trending'],
            slug: 'glass-wall-arcade',
          },
          {
            name: 'Ho scritto del codice nei vestiti del mio cane',
            meta: '9M visualizzazioni',
            tags: ['In tendenza su Weibo / Douyin / Bilibili'],
            slug: 'dog-code-clothes',
          },
          {
            name: 'Ho ingrandito una Switch di dieci volte trasformandola in una cuccia smart per gatti',
            meta: '5M visualizzazioni',
            tags: ['Bilibili Weekly Picks'],
            slug: 'switch-cat-house',
          },
          { name: 'Ci siamo sposati dentro un gioco Famicom degli anni \'80!!', slug: 'retro-game-wedding' },
        ],
        footer: 'Modellazione 3D · Stampa 3D · Design PCB · Sviluppo embedded · Sviluppo software · Motion graphics',
      },
      {
        id: 'product',
        no: '03',
        title: 'Prodotti',
        tagline: 'ZOOOP',
        items: [
          { name: 'ZOOOP', meta: 'Piattaforma di creazione AI-native', link: 'https://zooop.ai/', slug: 'zooop' },
        ],
      },
      {
        id: 'graphics',
        no: '04',
        title: 'Progetti personali',
        tagline: 'Raymarching · WebGL · Blender',
        items: [
          { name: 'Raymarching', slug: 'raymarching' },
          { name: 'WebGL', slug: 'webgl' },
          { name: 'Blender', slug: 'blender' },
          { name: 'Altri progetti personali', slug: 'other-side-works' },
        ],
      },
    ],
  },
  en: {
    title: 'Works',
    closeLabel: 'Back',
    openLabel: 'Explore',
    hint: 'Keep scrolling',
    awardsLabel: 'Awards',
    visitLabel: 'Visit site',
    detailPlaceholder: 'Your work description',
    phImageLabel: 'Image / Video',
    phButtonLabel: 'Link button',
    countLabel: (n) => `${n} works`,
    sections: [
      {
        id: 'ad',
        no: '01',
        title: 'Advertising',
        tagline: 'HOTSAR · Bad Printer',
        items: [
          { name: 'Who’s Talking About Guqin', meta: 'Interactive', slug: 'guqin' },
          { name: 'Lianhe Zaobao · Campus Time Machine', meta: 'Interactive', slug: 'time-machine' },
          { name: 'Animation Reel', meta: 'Animation', slug: 'animation-collection' },
          { name: 'Other works', slug: 'other-works' },
        ],
        awards: ['Tiger Roar', 'FWA', 'Awwwards'],
      },
      {
        id: 'maker',
        no: '02',
        title: 'Content Creator',
        tagline: '230K followers',
        items: [
          {
            name: '“I Turned the Studio’s Glass Wall into a Game Console”',
            meta: '17M views',
            tags: ['Bilibili Weekly Picks', 'Bilibili Trending'],
            slug: 'glass-wall-arcade',
          },
          {
            name: '“I Wrote Code into My Dog’s Clothes”',
            meta: '9M views',
            tags: ['Trending on Weibo / Douyin / Bilibili'],
            slug: 'dog-code-clothes',
          },
          {
            name: '“I Made a 10× Switch into a Smart Cat House”',
            meta: '5M views',
            tags: ['Bilibili Weekly Picks'],
            slug: 'switch-cat-house',
          },
          { name: '“We Got Married in an 80s Famicom Game!!”', slug: 'retro-game-wedding' },
        ],
        footer: 'Tech: 3D modeling · 3D printing · PCB design · embedded · software · motion graphics',
      },
      {
        id: 'product',
        no: '03',
        title: 'Products',
        tagline: 'ZOOOP',
        items: [
          { name: 'ZOOOP', meta: 'AI-native creation platform', link: 'https://zooop.ai/', slug: 'zooop' },
        ],
      },
      {
        id: 'graphics',
        no: '04',
        title: 'Side Projects',
        tagline: 'Raymarching · WebGL · Blender',
        items: [
          { name: 'Raymarching', slug: 'raymarching' },
          { name: 'WebGL', slug: 'webgl' },
          { name: 'Blender', slug: 'blender' },
          { name: 'Other side projects', slug: 'other-side-works' },
        ],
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
