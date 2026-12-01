# Tutorial deploy ②: Deploy su Cloudflare Pages (Gratuito + ideale per domini personalizzati)

> Obiettivo: pubblicare il tuo fork di questo portfolio 3D su Cloudflare, ottenendo un URL
> `https://nome-progetto.pages.dev`, con la possibilità di collegare facilmente il tuo dominio.
>
> Rispetto a [GitHub Pages](1-部署到-GitHub-Pages.md), i vantaggi di Cloudflare Pages sono: **gratuito anche per repository privati**,
> CDN globale e gestione più semplice dei domini personalizzati. Anche qui è **quasi tutto a colpi di clic**.

---

## Capire come funziona in un minuto (facoltativo)

- Cloudflare Pages si **collega al tuo repository GitHub**: ogni volta che fai push, scarica, compila e pubblica automaticamente.
- Dobbiamo dirgli tre cose: **il codice è nella sottodirectory `web/`**, **quale comando usare per il build** e **in quale cartella si trova l'output**.
- Il progetto usa percorsi relativi (`base: './'` in `web/vite.config.ts`), quindi funziona direttamente anche alla radice di `*.pages.dev` senza modificare il codice.

---

## Preparazione

1. Un account [Cloudflare](https://dash.cloudflare.com/sign-up) (registrazione gratuita).
2. Il codice del progetto deve essere già nel **tuo account GitHub** (fork o caricamento manuale).
3. Ricorda la struttura chiave del progetto: **l'app front-end è nella directory `web/`, non alla radice del repository** — questo è fondamentale nella configurazione del build.

---

## Passo 1: Crea un progetto Pages e collega GitHub

1. Accedi alla [dashboard di Cloudflare](https://dash.cloudflare.com).
2. Nel menu a sinistra seleziona **Workers & Pages** e clicca **Create**.
3. Seleziona la scheda **Pages** e clicca **Connect to Git**.
4. Autorizza Cloudflare ad accedere al tuo GitHub (la prima volta verrai reindirizzato su GitHub; puoi autorizzare anche solo questo repository).
5. Seleziona il tuo repository `sen-3d-resume` dall'elenco e clicca **Begin setup**.

---

## Passo 2: Compila la configurazione di build (**il passaggio più importante**)

Nella pagina “Set up builds and deployments”, compila così:

| Impostazione | Cosa inserire | Note |
| --- | --- | --- |
| **Production branch** | `main` | Il branch principale su cui fai push |
| **Framework preset** | `Vite` (se non c'è scegli `None`) | Conta poco, contano soprattutto le tre voci sotto |
| **Build command** | `npm run build` | Comando di build |
| **Build output directory** | `dist` | Cartella di output del build |
| **Root directory (in Advanced)** | `web` | ⚠️ **Devi inserire `web`**, perché l'app è nella sottodirectory `web/` |

> ⚠️ **Errore più frequente**: poiché il codice è in `web/`, devi assolutamente espandere
> **Root directory (advanced)** e inserire `web`. Fatto questo, `npm run build` come comando
> e `dist` come output sono corretti (entrambi relativi a `web/`).
>
> Se nella tua interfaccia non trovi “Root directory”, puoi fare così:
> Build command: `cd web && npm install && npm run build`, Build output directory: `web/dist`.

**Aggiungi anche una variabile d'ambiente (fondamentale, altrimenti il build può fallire):**

Nella stessa pagina, sotto **Environment variables**, aggiungi:

```
Nome variabile: NODE_VERSION
Valore:         20
```

> Questo progetto richiede Node 20 (come lo script GitHub Actions). Senza specificarlo,
> Cloudflare potrebbe usare una versione di Node più vecchia causando errori di build.

Clicca **Save and Deploy**.

---

## Passo 3: Attendi il completamento e ottieni l'URL

1. Cloudflare avvierà il build (puoi vedere i log in tempo reale, circa 1–3 minuti).
2. Quando vedi **Success**, la pagina ti mostrerà un URL:

   ```
   https://nome-progetto.pages.dev
   ```

3. Aprilo: il tuo portfolio 3D è online 🎉

D'ora in poi, **ogni volta che fai push su `main`, Cloudflare eseguirà automaticamente il re-deploy**.

---

## Passo 4 (opzionale): Collega il tuo dominio

Se possiedi un dominio (es. `me.example.com`):

1. Nel progetto Pages, vai nella scheda **Custom domains** e clicca **Set up a custom domain**.
2. Inserisci il dominio che vuoi usare e segui le istruzioni:
   - Dominio già gestito su Cloudflare → configurazione automatica con un clic.
   - Dominio altrove → ti fornirà un **record CNAME** da aggiungere presso il tuo provider DNS.
3. Attendi la propagazione DNS (di solito da pochi minuti a qualche decina di minuti); il certificato HTTPS viene emesso automaticamente da Cloudflare.

---

## Domande frequenti

**D: Build fallito con errori nei log?**
- Controlla di aver impostato `NODE_VERSION=20` (Passo 2).
- Verifica che **Root directory sia `web`** (oppure che il build command usi `cd web && ...`).
- Esegui `cd web && npm run build` in locale per verificare che il codice compili senza errori prima di fare push.

**D: L'URL si apre, ma pagina bianca / risorse non caricate?**
- Verifica che **Build output directory** sia corretto (`dist` oppure `web/dist`).
- Prova un refresh forzato (`Ctrl/Cmd + Shift + R`).
- Se hai sostituito modelli/immagini, assicurati che siano in `web/public/`.

**D: Posso usare GitHub Pages e Cloudflare Pages insieme?**
Sì, non interferiscono tra loro e avrai due URL. Usa nel curriculum/README quello che preferisci.

**D: Posso caricare direttamente i file compilati senza collegare GitHub?**
Sì. Dopo `cd web && npm run build` in locale, puoi trascinare la cartella `web/dist` usando **Upload assets** di Cloudflare Pages, ma dovrai ricaricarla manualmente ad ogni aggiornamento.

---

## Prossimi passi

- Vuoi inserire i tuoi contenuti (nome / modello / curriculum / lavori)? Leggi [`README.md`](../../README.md) e [`NOTICE`](../../NOTICE) (i materiali personali dell'autore non sono inclusi nella licenza open source, ricordati di sostituirli).
- Vuoi vedere l'altra opzione gratuita? → [«① Pubblicare su GitHub Pages»](1-部署到-GitHub-Pages.md)
