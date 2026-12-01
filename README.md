<h1 align="center">About Sen · Portfolio 3D</h1>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/code-MIT-blue.svg?style=flat" alt="License MIT"></a>
  <img src="https://img.shields.io/badge/React-18-61DAFB?style=flat&logo=react&logoColor=white" alt="React 18">
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat&logo=typescript&logoColor=white" alt="TypeScript 5">
  <img src="https://img.shields.io/badge/three.js-r169-000000?style=flat&logo=three.js&logoColor=white" alt="three.js r169">
  <img src="https://img.shields.io/badge/Vite-5-646CFF?style=flat&logo=vite&logoColor=white" alt="Vite 5">
  <a href="https://about.senbuzy.com/"><img src="https://img.shields.io/badge/live-demo-brightgreen?style=flat" alt="Live Demo"></a>
</p>

<p align="center"><b>Lo scorrimento è la regia. Il tuo curriculum cresce dentro una scena 3D.</b></p>

<p align="center">
  <a href="https://about.senbuzy.com/">Anteprima online</a> |
  <a href="#avvio-rapido">Avvio rapido</a> |
  <a href="#personalizzazione">Personalizzazione</a> |
  <a href="#cambiare-il-modello-3d">Cambia modello</a> |
  <a href="#tutorial">Tutorial</a> |
  <a href="#deploy">Deploy</a> |
  <a href="#codice-sorgente-vs-no-code">Codice sorgente vs No-code</a> |
  <a href="README.en.md">English</a>
</p>

<p align="center">
  <a href="https://about.senbuzy.com/"><img src="docs/preview.jpg" alt="Schermata iniziale portfolio 3D: modello guidato dallo scorrimento + testo About in primo piano" width="800"></a>
</p>

Un portfolio 3D personale a scorrimento basato su **React Three Fiber + TypeScript**: uno sfondo 3D fisso (un modello che muove la camera con lo scorrimento) + un livello di contenuti HTML scorrevoli (About → Curriculum → Portfolio). Il percorso della camera riutilizza direttamente l'animazione integrata nel file glb, la barra di scorrimento «scorre» la timeline, con in più profondità di campo autofocus e occhi che seguono il cursore. SPA puramente front-end: `npm run build` genera una cartella statica `dist/` pronta per qualsiasi hosting.

> **Nota open source (leggi prima)**
> Il **codice** è rilasciato sotto licenza **MIT** (vedi [`LICENSE`](LICENSE)), libero per studio, riutilizzo e sviluppo derivato.
> I **contenuti e materiali personali** (nome / modello del personaggio / curriculum / testi dei lavori / loghi brand / link social) **non rientrano nella licenza MIT** e restano di proprietà dell'autore — dopo il fork sostituiscili con i tuoi, vedi [`NOTICE`](NOTICE).

## Avvio rapido

### Senza scrivere codice

Prova [intro3d.com](https://intro3d.com): piattaforma DIY no-code per homepage 3D personali, intuitiva anche per principianti, con creazione e deploy tutto in uno. Rispetto a questo progetto manca solo l'interazione «occhi che seguono il cursore», il resto è completo. Se vuoi avere rapidamente un portfolio 3D simile, fa risparmiare tempo; per il confronto vedi [Codice sorgente vs No-code](#codice-sorgente-vs-no-code).

Anche scegliendo la strada del codice sorgente, intro3d può fungere da **esportatore visuale di glb**: senza aprire Blender, posiziona modello e camera nel browser ed esporta con un clic il `me.glb` richiesto da questo progetto, vedi [Tutorial elaborazione modello con intro3d](tutor/intro3d处理模型教程/intro3d处理模型教程.md).

### Esecuzione in locale

L'intera app front-end si trova in [`web/`](web), **tutti i percorsi di codice / risorse citati di seguito sono relativi a `web/`** (es. `src/App.tsx` è `web/src/App.tsx`), e i comandi npm vanno eseguiti dentro `web/`.

```bash
git clone https://github.com/dayinji/sen-3d-resume.git
cd sen-3d-resume/web
npm install
npm run dev        # Sviluppo http://localhost:5173
```

Altri comandi:

```bash
npm run build      # Controllo tipi + build, output in dist/
npm run preview    # Anteprima del build
npm run typecheck  # Solo controllo tipi (tsc -b)
npm run lint       # ESLint
```

**Requisiti:** Node.js 20+ (richiesto da ESLint 10). Nessun backend, nessun database, nessuna API key richiesta.

## Cosa puoi fare

- Un curriculum online con regia: scorrendo su una voce, la camera si sposta sul relativo ancoraggio
- Sostituire il modello con il tuo (basta esportare un glb da Blender o intro3d)
- Galleria portfolio + pagine di dettaglio scritte in markdown
- Occhi che seguono il cursore, profondità di campo autofocus, Bloom, grana pellicola e atmosfera completa
- Pubblicazione gratuita: GitHub Pages / Cloudflare Pages / qualsiasi hosting statico
- Deploy in qualsiasi sottodirectory (`base: './'`, percorsi relativi)

## Personalizzazione

Contenuti e presentazione sono separati; per modificare i contenuti basta agire sui file dati:

| Cosa modificare | Dove modificare |
| --- | --- |
| Testo About iniziale | `COPY` in `src/App.tsx` |
| Curriculum (studi / esperienze / clienti / link social) | `src/ui/Resume.tsx` |
| Sezioni ed elenco lavori del portfolio | `src/data/works.ts` |
| Dettaglio del singolo lavoro | `src/content/works/<slug>.md` (frontmatter + markdown; formato in `src/data/workDocs.ts`, esempio in `src/content/works/example.md`) |
| Numero voci curriculum / punti di sosta camera | `FOCUS_POINTS` in `src/data/focusPoints.ts` (da aggiornare in sincrono con `entries` in `Resume.tsx`) |
| Luci / DoF / Bloom / sfumatura sfondo / posizione modello | **Costanti semplici** in cima ai componenti in `src/scene/Scene.tsx`, modifica diretta senza pannelli o file extra |
| Modello del personaggio | `public/models/me.glb`, vedi [Cambiare il modello 3D](#cambiare-il-modello-3d) |

I dettagli dei lavori usano markdown minimalista: un `.md` per lavoro, collegato tramite lo `slug` dell'item in `works.ts`; i lavori senza `.md` mostrano il dettaglio segnaposto predefinito.

## Materiali e media

- **I dettagli dei lavori sono segnaposto di default.** La versione open source non include i dettagli né i media personali dell'autore: la galleria mantiene i **titoli** delle sezioni e dei lavori, aprendo il dettaglio viene mostrato un testo segnaposto uniforme (modifica `detailPlaceholder / phImageLabel / phButtonLabel` in `works.ts`). Per compilare un lavoro, crea `src/content/works/<slug>.md` e verrà renderizzato automaticamente.
- **`public/works/` è escluso da git di default** (file pesanti e contenuti personali, vedi `.gitignore`) — restano solo le 4 copertine di sezione `public/works/covers/*.jpg`; per gli altri media inseriscili manualmente o usa una CDN, referenziandoli con percorso assoluto `/works/...`.
- I file in `public/models/`, `public/images/`, `public/textures/`, `public/fonts/` sono inclusi nel repository. Modello, loghi brand e immagini sono contenuti personali (vedi [`NOTICE`](NOTICE)); per font / HDR di terze parti verifica le rispettive licenze prima del riutilizzo.
- `scripts/compress-media.sh` comprime sul posto immagini/video in `public` tramite ffmpeg (larghezza max 1920, video H.264 ~2Mbps), sovrascrivendo solo se il file risultante è più piccolo.

## Cambiare il modello 3D

Per usare il tuo personaggio, sostituisci `public/models/me.glb` (il sorgente è [`blender/sen.blend`](blender) alla radice del repo: modificalo in Blender ed esporta il glb sovrascrivendolo), oppure modifica `src/scene/Scene.tsx` per la tua scena. Il codice cerca nel glb i seguenti elementi per **nome oggetto**; se ne manca uno, la relativa funzione si disattiva:

| Elemento nel glb | Funzione | Se manca |
| --- | --- | --- |
| Camera + clip animazione `CameraAction` | Percorso camera guidato dallo scorrimento; frame totali letti a runtime a 24fps dal clip | Nessun movimento camera, l'effetto non funziona |
| `focus-start` (o `focus-0`) | Ancoraggio messa a fuoco iniziale (oggetto vuoto), entrambi i nomi riconosciuti | Autofocus iniziale disattivato |
| Ancoraggi messa a fuoco timeline (un vuoto per voce) | Elencati in ordine in `FOCUS_POINTS` in `src/data/focusPoints.ts` — unica fonte condivisa tra `Scene.tsx` e `Resume.tsx`. **Il numero è dinamico** | Il nodo corrispondente non va a fuoco |
| `focus-works` | Ancoraggio messa a fuoco sezione lavori (oggetto vuoto), opzionale | Riutilizza automaticamente l'ultimo ancoraggio timeline |
| Mesh con `eye` nel nome | Occhi (inseguimento del cursore) | Gli occhi restano fermi |

## Come funziona

SPA puramente front-end, senza backend né routing: `index.html` → `src/main.tsx` → `src/App.tsx` (un `<Canvas>` 3D fisso di sfondo + livello HTML scorrevole).

- **Sfondo 3D**: `src/scene/Scene.tsx` carica `public/models/me.glb`, riproduce l'animazione camera integrata in 5 segmenti «scorsi» dallo scroll, aggiungendo autofocus DoF e inseguimento occhi; le luci arrivano da `src/scene/Env.tsx` (`public/textures/env.hdr` per IBL).
- **Contenuti scorrevoli**: `Hero` (About, in `App.tsx`) → `src/ui/Resume.tsx` (timeline curriculum) → `src/ui/Works.tsx` (galleria portfolio + modale dettaglio).
- **Effetti overlay**: `LoadingScreen` (schermata di caricamento fino al completamento dei modelli), `NoiseOverlay` (grana pellicola), oscuramento allo scorrimento / binario destro satinato / cornice decorativa iniziale (tutto in `App.tsx`).
- **Pipeline post-processing**: in `<EffectComposer>` l'ordine è DepthOfField → Bloom → SMAA; cambiando gli effetti presta attenzione all'ordine di composizione.
- **Stato globale**: `src/store.ts` (zustand, leggero).

L'allineamento tra camera e curriculum si basa sulla **convenzione dei frame** di `CameraAction` nel glb (24fps):

```
Frame 0                                                          Ultimo frame
  │        │        │        │        │        │                    │
focus-0  focus-1  focus-2  focus-3  focus-4  focus-5  ···  ···  focus-works
Home     ├─ 50 fr ─┤ 50 frame tra ogni nodo timeline   Coda = Sezione lavori (lunghezza libera)
```

```ts
// src/data/focusPoints.ts — unica fonte di verità per voci curriculum / punti di sosta camera
export const FOCUS_POINTS = ['focus-1', 'focus-2', 'focus-3', 'focus-4', 'focus-5'] as const
export const FRAMES_PER_NODE = 50
```

Quando aggiungi o rimuovi voci nel curriculum, modifica solo `FOCUS_POINTS` + `entries` in `Resume.tsx`: numero di nodi e intervalli di frame vengono derivati automaticamente.

## Struttura del repository

| Directory | Contenuto |
| --- | --- |
| [`web/`](web) | App front-end (React Three Fiber + TypeScript), qui risiedono tutte le convenzioni del codice |
| [`blender/`](blender) | File sorgente 3D della scena `sen.blend` (personaggio + animazione camera + ancoraggi fuoco) |
| [`tutor/`](tutor) | Tutorial passo-passo per personalizzazione (deploy, sticker, occhi, esportazione modello intro3d) |
| [`docs/`](docs) | Immagine di anteprima usata nel README |
| [`CLAUDE.md`](CLAUDE.md) [`AGENTS.md`](AGENTS.md) | Convenzioni di collaborazione per assistenti AI |
| [`LICENSE`](LICENSE) [`NOTICE`](NOTICE) | Licenza e note sui contenuti |

Dentro `web/`:

```
web/
  src/
    App.tsx              Canvas + composizione contenuti scorrevoli, About iniziale, caricamento/overlay
    main.tsx             Entry point
    store.ts             Stato interattivo globale (zustand)
    data/
      works.ts           Sezioni / elenco lavori del portfolio (sorgente dati portfolio)
      workDocs.ts        Inlining a build-time di content/works/*.md + parsing frontmatter
      focusPoints.ts     Elenco ancoraggi fuoco timeline (unica fonte per numero voci curriculum)
    content/works/       Markdown dettagli lavori; include modello example.md
    scene/
      Scene.tsx          Scena 3D: modello me.glb + animazione camera glb + guida da scroll / inseguimento occhi
      Env.tsx            Illuminazione ambientale env.hdr (IBL)
    ui/
      Resume.tsx         Timeline curriculum (con dati personali)
      Works.tsx          Galleria portfolio + modale dettaglio
      LoadingScreen.tsx / NoiseOverlay.tsx / SocialIcons.tsx / ZooopLogo.tsx
  public/
    models/  fonts/  images/  textures/   Risorse statiche
  scripts/compress-media.sh                Script compressione media (ffmpeg, sul posto)
```

## Tutorial

Guide passo-passo pensate anche per chi non programma, tutte in [`tutor/`](tutor):

| Tutorial | Argomento |
| --- | --- |
| [① Deploy su GitHub Pages](tutor/部署教程/1-部署到-GitHub-Pages.md) | Pubblica gratis su `tuo-username.github.io/sen-3d-resume/`, tutto a colpi di clic |
| [② Deploy su Cloudflare Pages](tutor/部署教程/2-部署到-Cloudflare-Pages.md) | Gratis anche per repo privati, CDN globale, domini personalizzati più semplici |
| [Preparare il modello con intro3d](tutor/intro3d处理模型教程/intro3d处理模型教程.md) | Senza Blender: posiziona modello e camera nel browser ed esporta `me.glb` (con video) |
| [Inseguimento occhi](tutor/眼球教程/眼球教程.md) | Come funzionano gli «occhi che seguono il mouse» e come collegarli al tuo modello (con video) |
| [Pacchetti sticker AI](tutor/贴纸教程/贴纸教程.md) | Genera in blocco sticker con sfondo trasparente tramite AI per viso / scena / web |

## Deploy

```bash
cd web
npm run build    # → dist/
```

In `vite.config.ts` è impostato `base: './'`, quindi i file generati usano percorsi relativi: `dist/` può essere aperto direttamente o caricato in qualsiasi sottodirectory (es. `example.com/portfolio/`). A runtime le risorse public usano `import.meta.env.BASE_URL`. Per il deploy basta caricare `dist/` su qualsiasi hosting statico (GitHub Pages / Cloudflare Pages / Netlify / Vercel / object storage / server proprio). Il repository include [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml): al push su `main` pubblica automaticamente su GitHub Pages.

## Codice sorgente vs No-code

Questo progetto e [intro3d.com](https://intro3d.com) sono due facce della stessa medaglia. Se vuoi andare online subito, usa intro3d; se vuoi il controllo totale e personalizzazioni profonde, usa questo codice sorgente (i due approcci sono anche combinabili: esporti il glb da intro3d e poi lo personalizzi nel codice).

|  | **Questo progetto (Codice sorgente)** | **intro3d (No-code)** |
| --- | --- | --- |
| Curva di apprendimento | Richiede basi di front-end / riga di comando | Tutto nel browser, adatto ai principianti |
| Libertà di personalizzazione | Totale — scena, post-processing, interazioni, struttura | Entro le funzionalità offerte dalla piattaforma |
| Occhi che seguono il cursore | ✅ | ❌ |
| Modello 3D | Creato in Blender o esportato da intro3d | Gestione visuale nella piattaforma |
| Deploy | Carichi `dist/` su qualsiasi hosting statico | Hosting tutto-in-uno |
| Licenza | Codice MIT (esclusi contenuti personali, vedi `NOTICE`) | Termini di servizio della piattaforma |

## Perché usarlo

- **Lo scorrimento è la regia**: il percorso della camera è già baked nel glb, lo scroll si limita a «scorrere» la timeline — molto più facile da regolare e sostituire rispetto all'interpolazione manuale.
- **Guidato dai dati**: per cambiare i contenuti tocchi solo i file dati (`Resume.tsx` / `works.ts` / `*.md` / `COPY`), senza toccare il codice 3D.
- **Numero di nodi dinamico**: il numero di voci del curriculum non è fisso; aggiungi una voce a `FOCUS_POINTS` e nodi e intervalli di frame si adattano da soli.
- **Parametri come costanti**: tutte le opzioni regolabili sono semplici costanti in cima ai componenti, senza livelli di configurazione nascosti.
- **Puramente statico**: nessun backend, nessun routing, nessuna API key; `dist/` funziona ovunque, anche in sottodirectory.
- **Ottimizzato per assistenti AI**: [`CLAUDE.md`](CLAUDE.md) / [`AGENTS.md`](AGENTS.md) definiscono le convenzioni del progetto per lavorare senza intoppi con gli assistenti AI.

## Stack tecnologico

React 18 · TypeScript · @react-three/fiber · @react-three/drei · @react-three/postprocessing · three · framer-motion · zustand · Vite

## Licenza e copyright

- **Codice**: [MIT](LICENSE).
- **Contenuti e materiali personali**: © Sen Zheng (SEN), tutti i diritti riservati, **esclusi dalla licenza MIT**, vedi [`NOTICE`](NOTICE). Dopo il fork sostituisci nome, modello, curriculum, lavori e loghi con i tuoi.
- **Materiali di terze parti** (font / HDR): verifica le rispettive licenze originali prima di ridistribuirli.
