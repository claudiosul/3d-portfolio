import { motion } from 'framer-motion'
import { SOCIAL_ICONS } from './SocialIcons'
import { FOCUS_POINTS } from '../data/focusPoints'

const SOCIAL_LINKS = [
  {
    id: 'github',
    label: 'GitHub',
    href: 'https://github.com/claudiosul',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/claudio-sulas/',
  },
  {
    id: 'email',
    label: 'Email · claudio.sulas@live.com',
    href: 'mailto:claudio.sulas@live.com',
  },
  {
    id: 'cv',
    label: 'Curriculum Vitae (PDF)',
    href: `${import.meta.env.BASE_URL}cv/CV_SULAS_1126.pdf`,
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
        period: '2022',
        place: 'Politecnico di Torino',
        role: 'B.Sc. in Electronic Engineering',
        logo: { src: `${import.meta.env.BASE_URL}images/polito.jpg`, alt: 'Politecnico di Torino' },
      },
      {
        period: '2026',
        place: 'Politecnico di Torino',
        role: 'M.Sc. in ICT Engineering (ICT for Smart Societies)',
        logo: { src: `${import.meta.env.BASE_URL}images/polito.jpg`, alt: 'Politecnico di Torino' },
      },
      {
        period: '2024',
        place: 'IoTail · Turin, Italy',
        role: 'Distributed IoT Platform',
        logo: { src: `${import.meta.env.BASE_URL}images/IoTail.png`, alt: 'IoTail' },
        points: [
          'Built a distributed microservices IoT platform for smart pet kennels with real-time telemetry (MQTT, REST APIs), Dockerized deployment, and a booking app.',
        ],
      },
      {
        period: '2025',
        place: 'STMicroelectronics · Agrate Brianza, Italy',
        role: 'R&D Intern',
        logo: { src: `${import.meta.env.BASE_URL}images/ST.svg`, alt: 'STMicroelectronics' },
        points: [
          'Developed SpoofingGEN, a Python simulation framework for physically coherent GNSS spoofing trajectories.',
          'Designed GNSS/IMU sensor fusion algorithms and deployed embedded ML classifiers on automotive STM32 microcontrollers via STM32Cube.AI.',
          'Co-inventor on a filed patent application for vehicular anti-spoofing detection.',
        ],
      },
      {
        period: 'Skills & Links',
        place: 'Core Stack & Connect',
        groups: [
          {
            heading: 'Technical Skills',
            sub: 'AI · Embedded · Full-Stack',
            items: [
              'Python (PyTorch, TensorFlow, Scikit-learn, OpenCV, FastAPI) · C · C++ · MATLAB · LabVIEW · STM32Cube.AI',
              'React · TypeScript · Flutter · Docker · MQTT · SQL/NoSQL',
            ],
            links: SOCIAL_LINKS,
          },
        ],
      },
    ],
  },
  zh: {
    title: 'Résumé',
    entries: [
      {
        period: 'Formazione',
        place: 'Politecnico di Torino',
        role: 'B.Sc. in Electronic Engineering',
        logo: { src: `${import.meta.env.BASE_URL}images/polito.jpg`, alt: 'Politecnico di Torino' },
      },
      {
        period: '2026',
        place: 'Politecnico di Torino',
        role: 'M.Sc. in ICT Engineering (ICT for Smart Societies)',
        logo: { src: `${import.meta.env.BASE_URL}images/polito.jpg`, alt: 'Politecnico di Torino' },
      },
      {
        period: 'Progetto',
        place: 'IoTail · Turin, Italy',
        role: 'Piattaforma IoT Distribuita',
        logo: { src: `${import.meta.env.BASE_URL}images/IoTail.png`, alt: 'IoTail' },
        points: [
          'Sviluppo di una piattaforma IoT a microservizi per cucce smart con telemetria in tempo reale (MQTT, REST API), containerizzazione Docker e app di prenotazione.',
        ],
      },
      {
        period: 'Esperienza',
        place: 'STMicroelectronics · Agrate Brianza, Italy',
        role: 'R&D Intern',
        logo: { src: `${import.meta.env.BASE_URL}images/ST.svg`, alt: 'STMicroelectronics' },
        points: [
          'Sviluppo di SpoofingGEN (framework di simulazione Python per traiettorie di spoofing GNSS fisicamente coerenti).',
          'Progettazione di algoritmi di sensor fusion GNSS/IMU e deployment di classificatori Machine Learning embedded su microcontrollori automotive STM32 tramite STM32Cube.AI.',
          'Co-inventore di una domanda di brevetto depositata per il rilevamento anti-spoofing veicolare.',
        ],
      },
      {
        period: 'Skill & Contatti',
        place: 'Tech Stack & Link',
        groups: [
          {
            heading: 'Competenze Principali',
            sub: 'AI · Embedded · Full-Stack',
            items: [
              'Python (PyTorch, TensorFlow, Scikit-learn, OpenCV, FastAPI) · C · C++ · MATLAB · LabVIEW · STM32Cube.AI',
              'React · TypeScript · Flutter · Docker · MQTT · SQL/NoSQL',
            ],
            links: SOCIAL_LINKS,
          },
        ],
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
  const heading = group.link ? (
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
