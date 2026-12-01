import { motion } from 'framer-motion'
import { ZooopLogo } from './ZooopLogo'
import { SOCIAL_ICONS } from './SocialIcons'
import { FOCUS_POINTS } from '../data/focusPoints'

const SOCIAL_LINKS = [
  {
    id: 'douyin',
    label: 'Douyin',
    href: 'https://www.douyin.com/user/MS4wLjABAAAAlmQDgHf0NlbsjrfWENm8LyrIikxSRRq7mzlzQSIStQJkV7Ju52B6A55zw5TUDU5d',
  },
  {
    id: 'bilibili',
    label: 'Bilibili',
    href: 'https://space.bilibili.com/275344092?spm_id_from=333.937.0.0',
  },
  {
    id: 'xiaohongshu',
    label: 'Xiaohongshu',
    href: 'https://www.xiaohongshu.com/user/profile/5ceba8c8000000000502fd69',
  },
]

// Dati del curriculum (bilingue). L'inglese è la traduzione di riferimento.
interface ResumeGroup {
  heading?: string
  logo?: string
  logoImg?: string
  sub?: string
  link?: string
  items?: string[]
  links?: { id: string; label: string; href: string }[]
}
interface ResumeEntry {
  period: string
  place: string
  role?: string
  logo?: { src: string; alt: string }
  points?: string[]
  groups?: ResumeGroup[]
}
const RESUME: Record<'en' | 'zh', { title: string; entries: ResumeEntry[] }> = {
  en: {
    title: 'Résumé',
    entries: [
      {
        period: '2013 – 2017',
        place: 'Sun Yat-sen University',
        role: 'B.S. in Software Engineering',
      },
      {
        period: '2017 – 2020',
        place: 'HOTSAR Studio · Shanghai',
        role: 'Co-founder',
        logo: { src: `${import.meta.env.BASE_URL}images/hotsar.jpg`, alt: 'HOTSAR' },
        points: [
          'Co-founder · team of 20+',
          'Clients: Alibaba brands, Tencent, NetEase, DiDi, China Resources, McDonald’s…',
          'Work: development / creative direction / animation / team management',
        ],
      },
      {
        period: '2020 – 2025',
        place: 'Bad Printer Studio · Shenzhen',
        role: 'Founder',
        logo: { src: `${import.meta.env.BASE_URL}images/bp.png`, alt: 'Bad Printer Studio' },
        points: [
          'Founder · team of 14',
          'Clients: Honor of Kings / Trip.com / ByteDance / Kuaishou / VIVO / Tecno / Xiaomi / IM Motors…',
          'Work: team management / creative direction / animation / development',
        ],
      },
      {
        period: '2025 – Now',
        place: 'Content Creator',
        groups: [
          {
            heading: '小郑还挺忙',
            logoImg: `${import.meta.env.BASE_URL}images/buzyzheng.png`,
            sub: 'tech-DIY creator',
            items: ['120K on Douyin · 87K on Bilibili · 23K on Xiaohongshu'],
            links: SOCIAL_LINKS,
          },
        ],
      },
      {
        period: '2026 – Now',
        place: 'Indie Developer',
        groups: [{ logo: 'zooop', sub: 'AI creation platform', link: 'https://zooop.ai/' }],
      },
    ],
  },
  zh: {
    title: 'Résumé',
    entries: [
      {
        period: '2013 – 2017',
        place: 'Sun Yat-sen University',
        role: 'Laurea triennale · Ingegneria del Software',
      },
      {
        period: '2017 – 2020',
        place: 'HOTSAR Studio · Shanghai',
        role: 'Co-fondatore',
        logo: { src: `${import.meta.env.BASE_URL}images/hotsar.jpg`, alt: 'HOTSAR' },
        points: [
          'Co-fondatore, team di oltre 20 persone',
          'Clienti: brand del gruppo Alibaba, Tencent, NetEase, DiDi, China Resources, McDonald’s…',
          'Ruolo: sviluppo tecnico / direzione creativa / animazione / gestione del team',
        ],
      },
      {
        period: '2020 – 2025',
        place: 'Bad Printer Studio · Shenzhen',
        role: 'Fondatore',
        logo: { src: `${import.meta.env.BASE_URL}images/bp.png`, alt: 'Bad Printer Studio' },
        points: [
          'Fondatore, team di 14 persone',
          'Clienti: Honor of Kings / Trip.com / ByteDance / Kuaishou / VIVO / Tecno / Xiaomi…',
          'Ruolo: gestione del team / direzione creativa / animazione / sviluppo tecnico',
        ],
      },
      {
        period: '2025 – Oggi',
        place: 'Content Creator',
        groups: [
          {
            heading: '小郑还挺忙',
            logoImg: `${import.meta.env.BASE_URL}images/buzyzheng.png`,
            sub: 'Creator tech DIY',
            items: ['120K su Douyin · 87K su Bilibili · 23K su Xiaohongshu'],
            links: SOCIAL_LINKS,
          },
        ],
      },
      {
        period: '2026 – Oggi',
        place: 'Sviluppatore indipendente',
        groups: [{ logo: 'zooop', sub: 'Piattaforma di creazione AI', link: 'https://zooop.ai/' }],
      },
    ],
  },
}

// Le voci del curriculum corrispondono in sequenza agli ancoraggi di messa a fuoco nel glb (punti di sosta della camera), l'ordine deve coincidere con entries.
// L'elenco è l'unica fonte di verità, vedi data/focusPoints.ts (anche Scene.tsx legge da lì).
const POINT_ORDER = FOCUS_POINTS

const EASE = [0.22, 1, 0.36, 1]
const containerV = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.04 } },
}
const itemV = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.75, ease: EASE } },
}

function Group({ group }: { group: ResumeGroup }) {
  const heading =
    group.logo === 'zooop' ? (
      <a
        className="zooop-logo-link"
        href={group.link}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="ZOOOP"
      >
        <ZooopLogo className="zooop-logo" animated />
      </a>
    ) : group.link ? (
      <a className="about-link" href={group.link} target="_blank" rel="noopener noreferrer">
        {group.heading}
      </a>
    ) : (
      <span>{group.heading}</span>
    )

  return (
    <motion.div className="tl-group" variants={itemV}>
      <div className="tl-group-head">
        {group.logoImg && (
          <span className="tl-group-logo">
            <img src={group.logoImg} alt={group.heading || ''} loading="lazy" />
          </span>
        )}
        {heading}
        {group.sub && <span className="tl-group-sub">{group.sub}</span>}
      </div>
      {group.items && (
        <ul className="tl-points">
          {group.items.map((it, i) => (
            <li key={i}>{it}</li>
          ))}
        </ul>
      )}
      {group.links && (
        <div className="tl-logos">
          {group.links.map((l) => {
            const Icon = SOCIAL_ICONS[l.id as keyof typeof SOCIAL_ICONS]
            return (
              <a
                key={l.id}
                className="tl-logo"
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={l.label}
                title={l.label}
              >
                <Icon />
              </a>
            )
          })}
        </div>
      )}
    </motion.div>
  )
}

function Entry({ entry, index }: { entry: ResumeEntry; index: number }) {
  return (
    <motion.div
      className="tl-entry"
      data-point={POINT_ORDER[index]}
      variants={containerV}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-12% 0px -12% 0px' }}
    >
      <motion.span className="tl-dot" variants={itemV} aria-hidden="true" />
      {/* tl-body avvolge il contenuto testuale (il punto resta fuori come marcatore della timeline): su mobile può ricevere uno sfondo a card,
          e aderisce esattamente all'altezza del contenuto senza includere il grande padding di tl-entry usato per il layout.
          Usa un normale div (non motion): le varianti framer passano attraverso via React context, gli elementi foglia restano
          figli stagger diretti di tl-entry, l'animazione d'ingresso è identica a prima del wrapping. */}
      <div className="tl-body">
        <motion.div className="tl-period" variants={itemV}>
          {entry.period}
        </motion.div>
        <motion.div className="tl-head" variants={itemV}>
          {entry.logo && (
            <span className="tl-logo-chip">
              <img src={entry.logo.src} alt={entry.logo.alt} loading="lazy" />
            </span>
          )}
          <h3 className="tl-place">{entry.place}</h3>
        </motion.div>
        {entry.role && (
          <motion.div className="tl-role" variants={itemV}>
            {entry.role}
          </motion.div>
        )}
        {entry.points && (
          <motion.ul className="tl-points" variants={itemV}>
            {entry.points.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </motion.ul>
        )}
        {entry.groups && entry.groups.map((g, i) => <Group key={i} group={g} />)}
      </div>
    </motion.div>
  )
}

export default function Resume({ lang }: { lang: 'en' | 'zh' }) {
  const data = RESUME[lang]
  return (
    <section className="resume" lang={lang}>
      <motion.h2
        className="resume-title"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-10% 0px' }}
        transition={{ duration: 0.7, ease: EASE }}
      >
        {data.title}
      </motion.h2>
      <div className="timeline">
        {data.entries.map((e, i) => (
          <Entry key={i} entry={e} index={i} />
        ))}
      </div>
    </section>
  )
}
