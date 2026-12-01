---
title: Lavoro di esempio · Example Work
banner: /works/example/banner.jpg
year: 2026
role: Design / Sviluppo
tags: [Progetto interattivo, Tag di esempio]
link: https://example.com
---

> **Questo è un modello per i dettagli del lavoro.** Copia questo file in `src/content/works/<slug>.md`, dove
> `<slug>` corrisponde allo `slug` di un elemento in `src/data/works.ts`; una volta aperto, quel lavoro verrà
> renderizzato con i dettagli completi, altrimenti la pagina dei dettagli mostrerà il segnaposto predefinito. Questo file ha slug `example` e non corrisponde a nessun lavoro,
> quindi non apparirà online — serve solo come riferimento.

## Sottotitolo

Il testo supporta il Markdown standard: **grassetto**, *corsivo*, [link esterno](https://example.com) ed elenchi:

- Punto uno
- Punto due
- Punto tre

## Immagini e video

I media vanno inseriti in `public/works/<slug>/` e referenziati con percorso assoluto `/works/...` (`public/works/` di default
è escluso da git, vedi `.gitignore`):

![Immagine di esempio](/works/example/1.jpg)

<video src="/works/example/demo.mp4" autoplay muted loop playsinline></video>

---

Campi frontmatter disponibili (tutti opzionali):

| Campo | Descrizione |
| --- | --- |
| `title` | Titolo del dettaglio (in mancanza ricade sul nome del lavoro in `works.ts`) |
| `banner` | Percorso immagine banner superiore (in mancanza usa segnaposto sfumato) |
| `year` | Anno |
| `role` | Ruolo / Incarico |
| `tags` | Array di tag, es. `[Progetto interattivo, Premio]` |
| `link` | Link esterno, renderizzato come pulsante «Visita il lavoro» |
