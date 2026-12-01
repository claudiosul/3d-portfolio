# Elaborare il modello con intro3d: esporta visivamente il tuo me.glb (senza Blender)

> Obiettivo: senza aprire Blender, posiziona modello e camera direttamente nell'editor **intro3d** nel browser,
> esporta con un clic il file `me.glb` richiesto da questo portfolio 3D e inseriscilo nel tuo progetto forkato.

---

## 📺 Guarda prima il video

👉 **[Clicca qui per guardare il video tutorial su Bilibili](https://www.bilibili.com/video/BV1oF3U6oELF/)**

---

## Cosa fa (spiegato in un minuto)

Lo sfondo 3D di questo curriculum è essenzialmente un file `me.glb` con **animazione della camera** e alcuni **ancoraggi di messa a fuoco**
(originariamente realizzati in Blender, vedi [`CLAUDE.md`](../../CLAUDE.md) «Making it yours after a fork»).
**intro3d** trasforma tutto questo in un'operazione visuale sul web: posizioni il modello, imposti l'inquadratura per ogni nodo della timeline,
e lui effettua il baking dell'animazione camera e degli ancoraggi secondo le specifiche del progetto, esportando un `me.glb` pronto all'uso.

---

## Due cose da fare dopo l'esportazione

1. **Sostituisci il file del modello**: metti il `me.glb` esportato in [`web/public/models/me.glb`](../../web/public/models/me.glb) (sovrascrivendo l'originale).
2. **Allinea l'elenco dei punti di fuoco**: durante l'esportazione intro3d ti fornirà un array `FOCUS_POINTS`; inseriscilo in
   [`web/src/data/focusPoints.ts`](../../web/src/data/focusPoints.ts) e assicurati che il numero di voci del curriculum in
   [`web/src/ui/Resume.tsx`](../../web/src/ui/Resume.tsx) corrisponda
   — il numero di nodi è dinamico e i due lati devono coincidere (dettagli in CLAUDE.md).

Poi esegui `cd web && npm run dev` per vedere il risultato.

---

## Domande frequenti

- **Il modello si vede, ma nodi / inquadrature non coincidono?** → Probabilmente l'elenco in `focusPoints.ts` e il numero di voci in `Resume.tsx` non sono allineati; devono avere la stessa quantità.
- **Vuoi regolare manualmente camera / luci / profondità di campo?** → Tutti i parametri della scena sono nelle costanti in cima a [`web/src/scene/Scene.tsx`](../../web/src/scene/Scene.tsx).
