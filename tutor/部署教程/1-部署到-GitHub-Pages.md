# Tutorial deploy ①: Pubblicare su GitHub Pages (Gratuito)

> Obiettivo: trasformare il tuo fork di questo portfolio 3D in un sito accessibile a tutti, ad esempio
> `https://tuo-username.github.io/sen-3d-resume/`.
>
> Ti serve solo un account GitHub, **tutto a colpi di clic, senza digitare comandi**.
> Vuoi usare un tuo dominio? Vedi l'altra guida [«② Deploy su Cloudflare Pages»](2-部署到-Cloudflare-Pages.md).

---

## Capire come funziona in un minuto (facoltativo)

- In questo repository è già presente uno «script di deploy automatico»: [`.github/workflows/deploy.yml`](../../.github/workflows/deploy.yml).
- Il suo compito: **ogni volta che fai push del codice su GitHub, GitHub compila e pubblica automaticamente il sito**, senza che tu debba installare nulla.
- Devi fare solo due cose: ① mettere il codice nel tuo repository GitHub; ② attivare «Pages» nelle impostazioni del repository.

---

## Preparazione

1. Un account [GitHub](https://github.com).
2. Il progetto deve essere sotto **il tuo account** (non il repository dell'autore originale). Due casi comuni:
   - **Fork**: clicca `Fork` in alto a destra sul repository originale per copiarlo nel tuo account.
   - **Caricamento manuale**: crea un nuovo repository e carica il codice.
3. Verifica che il **branch predefinito si chiami `main`** (lo è nella maggior parte dei nuovi repository). Lo script di deploy automatico ascolta il branch `main`.

> 💡 Finché il codice è nel tuo account e il branch predefinito è `main`, puoi passare al passo successivo.

---

## Passo 1: Attiva GitHub Pages

1. Vai sulla pagina principale del tuo repository e clicca **Settings** in alto.
2. Nel menu a sinistra scorri fino a **Pages** e cliccaci sopra.
3. Nel menu a discesa **Build and deployment → Source**, seleziona **GitHub Actions**.

   > ⚠️ Devi assolutamente scegliere **GitHub Actions**, non “Deploy from a branch”.
   > Questo progetto viene compilato automaticamente con Actions; scegliendo l'altro non verrà pubblicato.

Dopo la selezione non serve salvare, viene ricordato automaticamente.

---

## Passo 2: Avvia un primo deploy

Lo script automatico parte solo quando «c'è un push di codice» o quando «clicchi manualmente». La prima volta puoi avviarlo a mano:

1. Torna alla pagina principale del repository e clicca sulla scheda **Actions** in alto.
2. A sinistra clicca sul workflow **Deploy to GitHub Pages**.
3. A destra clicca **Run workflow ▸**, seleziona il branch `main` e poi il pulsante verde **Run workflow**.

> D'ora in poi, **ogni volta che modifichi il codice e fai push su `main`, il deploy ripartirà automaticamente**, senza dover cliccare di nuovo.

---

## Passo 3: Attendi il completamento e ottieni l'URL

1. Sempre nella pagina **Actions**, vedrai un'esecuzione in corso (pallino giallo che gira, circa 1–3 minuti).
2. Quando diventa **verde ✓** significa che è riuscito.
3. Torna in **Settings → Pages**: in cima alla pagina apparirà il tuo URL:

   ```
   https://tuo-username-github.github.io/nome-repository/
   ```

   Ad esempio quello dell'autore originale è <https://dayinji.github.io/sen-3d-resume/>.

Apri questo URL e il tuo portfolio 3D è online 🎉

---

## Domande frequenti

**D: In Actions l'esecuzione è diventata rossa ✗, cosa faccio?**
Clicca sull'esecuzione fallita ed espandi il passaggio rosso per leggere l'errore. Il motivo più comune è un errore di sintassi nel codice — prova prima in locale `cd web && npm run build` e poi fai push.

**D: L'URL dà 404 / pagina bianca?**
- Verifica di aver selezionato **Source: GitHub Actions** (Passo 1), non la modalità branch.
- Verifica che l'esecuzione in Actions sia **verde**.
- Subito dopo il deploy a volte serve attendere 1–2 minuti o fare un refresh forzato (`Ctrl/Cmd + Shift + R`).

**D: La pagina si apre, ma il modello 3D e le immagini non si caricano?**
Il build del progetto usa già **percorsi relativi** (`base: './'` in `web/vite.config.ts`), quindi funziona anche nelle sottodirectory senza modifiche. Se hai sostituito modelli/immagini, controlla che i file siano effettivamente dentro `web/public/`.

**D: Il repository è privato (Private), posso usare Pages?**
Con un account gratuito GitHub Pages richiede che il repository sia **pubblico (Public)**. Per repository privati serve GitHub Pro, oppure usa [Cloudflare Pages](2-部署到-Cloudflare-Pages.md) (gratuito anche per repo privati).

**D: Voglio collegare un mio dominio (es. `me.example.com`)?**
Anche GitHub Pages supporta i domini personalizzati (Settings → Pages → Custom domain). Tuttavia, per velocità globale e gestione più flessibile di domini/cache, è consigliato [Cloudflare Pages](2-部署到-Cloudflare-Pages.md).

---

## Prossimi passi

- Vuoi inserire i tuoi contenuti (nome / modello / curriculum / lavori)? Leggi [`README.md`](../../README.md) e [`NOTICE`](../../NOTICE) (i materiali personali dell'autore non sono inclusi nella licenza open source, ricordati di sostituirli).
- Vuoi usare Cloudflare / collegare un dominio personalizzato? → [«② Deploy su Cloudflare Pages»](2-部署到-Cloudflare-Pages.md)
