// Specifica contenuti dettaglio lavoro: un file markdown per lavoro, in src/content/works/<slug>.md
//
// Campi frontmatter (tra ---) (tutti opzionali):
//   title   Titolo (in mancanza ricade sul nome del lavoro nell'elenco)
//   banner  Percorso immagine banner superiore (es. /works/guqin/banner.jpg; in mancanza usa segnaposto sfumato)
//   year    Anno
//   role    Ruolo / Incarico
//   tags    Array di tag: [Progetto interattivo, Premio]
//   link    Link esterno (pulsante «Visita il lavoro»)
// Corpo (dopo il frontmatter) in markdown: testo / immagini ![](...) / video <video src=...>.
//
// Le risorse (immagini/video) vanno in public/works/, referenziate con percorso assoluto /works/....
// L'elenco (item in works.ts) si collega al md qui tramite `slug`; gli item senza slug usano comunque il dettaglio segnaposto.

export interface WorkDoc {
  slug: string
  title?: string
  banner?: string
  year?: string
  role?: string
  tags?: string[]
  link?: string
  body: string
}

// Includi inline tutti i md come stringhe raw in fase di build
const files = import.meta.glob('../content/works/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

// Parsing frontmatter minimalista (key: value, array con [a, b]) — evita di importare librerie dipendenti da Buffer
function parseFrontmatter(raw: string): {
  data: Record<string, string | string[]>
  body: string
} {
  const m = /^---\s*\n([\s\S]*?)\n---\s*\n?([\s\S]*)$/.exec(raw)
  if (!m) return { data: {}, body: raw }
  const data: Record<string, string | string[]> = {}
  for (const line of m[1].split('\n')) {
    const mm = /^([A-Za-z0-9_-]+)\s*:\s*(.*)$/.exec(line.trim())
    if (!mm) continue
    const rawVal = mm[2].trim()
    let val: string | string[]
    if (rawVal.startsWith('[') && rawVal.endsWith(']')) {
      val = rawVal
        .slice(1, -1)
        .split(',')
        .map((s) => s.trim().replace(/^['"]|['"]$/g, ''))
        .filter(Boolean)
    } else {
      val = rawVal.replace(/^['"]|['"]$/g, '')
    }
    data[mm[1]] = val
  }
  return { data, body: m[2].trim() }
}

const docs: Record<string, WorkDoc> = {}
for (const path in files) {
  const slug = path.split('/').pop()!.replace(/\.md$/, '')
  const { data, body } = parseFrontmatter(files[path])
  docs[slug] = { slug, ...data, body } as WorkDoc
}

export function getWorkDoc(slug?: string): WorkDoc | null {
  return slug ? docs[slug] || null : null
}
