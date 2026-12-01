---
name: sticker-pack
description: |
  Genera in blocco un «pacchetto di sticker a griglia» con l'AI: chiama GPT Image 2 sulla piattaforma ZOOOP per produrre un'immagine grande a griglia N,
  poi effettua automaticamente scontorno + taglio per griglia + salvataggio nella cartella specificata / Desktop. Da usare quando l'utente vuole creare sticker,
  pacchetti di emoji, sticker pack, die-cut stickers o un set di sticker stilizzati su un tema (professione / hobby / segni zodiacali / animali / umore…).
  Generate an AI die-cut sticker pack (1 / 4 / 9 / 16 stickers) via ZOOOP GPT Image 2, then auto matte + slice + save to a folder / Desktop.
---

# Produzione pacchetto sticker a griglia con AI

Flusso in una frase: **chiedi all'utente quanti → genera un'immagine grande a griglia (AI) → scontorno e taglio automatici → salva → verifica cella per cella**.

> Questo è uno dei tutorial «fai da te» di [sen-3d-resume](../../README.md). È generico — gli sticker trasparenti
> generati (WebP/PNG) possono essere usati ovunque: decalcomanie in scene 3D, pagine web, sticker per chat, stampa fustellata, ecc. Non è legato in modo rigido al portfolio 3D di questo repository.

## Cosa fa / non fa questo SKILL

- ✅ Trasforma «un tema in una frase» in un set coerente di sticker trasparenti: scrive prompt → genera → scontorna → taglia → salva.
- ✅ Supporta **1 / 4 / 9 / 16 sticker**, corrispondenti rispettivamente a griglia **singola / 2×2 / 3×3 / 4×4**.
- ✅ Dopo la generazione scontorna automaticamente lo sfondo, taglia per griglia in singole immagini trasparenti, salva nella cartella scelta dall'utente (default Desktop) e genera un contact sheet di verifica.
- ❌ Non gestisce librerie media / database / upload CDN — produce solo file locali trasparenti; come usarli dipende dall'utente.

## Dipendenze (installa prima queste due)

### 1. Skill ufficiale ZOOOP + API key

La generazione immagini usa la piattaforma **ZOOOP** (aggregatore AI per immagini/video/audio, include GPT Image 2 e altri modelli).

**Skill ufficiale (per l'agent)**: <https://github.com/zooopai/skill-zooop>

```bash
# Qualsiasi agent (consigliato)
npx skills add zooopai/skill-zooop
# Oppure nativo Claude Code
claude install github:zooopai/skill-zooop
# Installato in ~/.claude/skills/zooop/, caricato automaticamente quando si menziona ZOOOP / generazione immagini
```

Riferimento singolo file (se non vuoi clonare, scarica direttamente):
<https://raw.githubusercontent.com/zooopai/skill-zooop/main/SKILL.md>
· llms.txt: <https://api.zooop.ai/llms.txt>

**Se l'utente non ha ancora una API key (`$ZOOOP_API_KEY` è vuota), guidalo a crearne una:**

1. Ottieni un token: apri <https://zooop.ai/user#apiKeys> → **Create token** → scegli un project
   (non modificabile dopo la creazione, tutti i task/upload futuri apparterranno a quel project) → **imposta un limite di spesa giornaliero** (per sicurezza) →
   copia `zpk_live_…` (**mostrato una sola volta**). Per i team, il token si crea nella pagina API Keys della dashboard team con lo stesso procedimento.
2. Imposta la variabile d'ambiente nel terminale:
   - macOS / Linux / WSL / Git Bash:
     ```bash
     echo 'export ZOOOP_API_KEY=zpk_live_…' >> ~/.zshrc && source ~/.zshrc
     ```
   - Windows PowerShell:
     ```powershell
     [Environment]::SetEnvironmentVariable('ZOOOP_API_KEY','zpk_live_…','User')
     ```
   - Windows cmd: `setx ZOOOP_API_KEY "zpk_live_…"`
3. **Riavvia l'agent** affinché erediti la nuova variabile d'ambiente.

Una volta configurata, `GET /v1/me` mostra wallet e saldo; prima di generare, `POST /v1/quote` restituisce crediti ed ETA esatti.

### 2. Python + Pillow (script di taglio)

Lo scontorno/taglio usa [`scripts/slice_sheet.py`](scripts/slice_sheet.py) in questa directory, che richiede solo Pillow:

```bash
python3 -m pip install --upgrade Pillow
```

## Flusso interattivo (segui questo ordine)

### Passo 0 · Chiedi prima «quanti»

**Devi chiederlo prima** (a meno che l'utente non l'abbia già detto): **1 / 4 / 9 / 16** sticker? Il numero determina la griglia e il template del prompt:

| Quantità | Griglia | `slice_sheet.py --grid` | Template prompt        |
| -------- | ------- | ----------------------- | ---------------------- |
| 1        | Singola | `1`                     | Template «singolo»     |
| 4        | 2×2     | `2`                     | Template «griglia» (2 righe) |
| 9        | 3×3     | `3`                     | Template «griglia» (3 righe) |
| 16       | 4×4     | `4`                     | Template «griglia» (4 righe) |

Conferma anche: **tema** (es. «professione programmatore», «espressioni Shiba Inu», «segni zodiacali»), **stile** (vedi «Libreria stili» sotto, default «Retro Pop») e **dove salvare** (default `~/Desktop/<tema>-stickers/`).

### Passo 1 · Scrivi il prompt

Un'immagine grande a griglia = **sfondo magenta puro `#FF00FF`** (pulito e facile da scontornare) + N sticker fustellati + una frase breve e ironica di 1–3 parole ciascuno.
Ogni sticker = un **oggetto antropomorfo** (con faccia/emozione/azione) + frase in grassetto maiuscolo (ad arco o impilata).

**Template griglia (4/9/16 pezzi)** — compila `{N}` `{R}` `{C}` `{stile}` e la descrizione di ogni cella:

```
A sticker sheet of {N} die-cut stickers arranged in a perfect {R}x{C} grid with
even gaps, on a solid uniform magenta background (#FF00FF). {stile}
All words must be spelled EXACTLY as given, in chunky bold uppercase letters.

Grid order, strictly row by row, left to right:
Row 1: <descrizione cella 1>, text "<frase 1>"; <descrizione cella 2>, text "<frase 2>"; …
Row 2: …
(scrivi tante righe quante servono, {C} elementi per riga)

Stickers must not overlap or touch each other, all fully inside the canvas with
clear margins. No watermark, no grid lines, no extra text beyond the given words.
```

**Template singolo (1 pezzo)** — senza griglia:

```
A single die-cut sticker on a solid uniform magenta background (#FF00FF). {stile}
The sticker: <descrizione>, with chunky bold uppercase text "<frase>" spelled EXACTLY as
given. Thick white die-cut border, centered, clear margins, no watermark.
```

Punti chiave:
- **Le frasi devono essere d'impatto** (tipo SHIP IT / CHEF'S KISS / TO THE MOON), non frasi descrittive.
- **Il testo va scritto parola per parola** enfatizzando `spelled EXACTLY` — l'AI può sbagliare lo spelling, e anche una frase tronca è un errore.
- La forma del badge deve **variare** tra le celle (cerchio/stella/rettangolo arrotondato/gagliardetto/macchia organica), non tutti rettangoli arrotondati.
- Esempio completo modificabile in [`examples/prompt-career-retro.txt`](examples/prompt-career-retro.txt)
  (16 professioni · Retro Pop) con relativo [`examples/names.txt`](examples/names.txt).

### Passo 2 · Genera l'immagine grande a griglia (ZOOOP · GPT Image 2)

Se hai installato la skill ufficiale zooop, usa direttamente i suoi script; altrimenti usa `curl`.

**A. Trova il model id di GPT Image 2** (interfaceId + versionId):

```bash
curl -fsS "https://api.zooop.ai/v1/models?type=image&subtype=default" \
  -H "Authorization: Bearer $ZOOOP_API_KEY"
# Nella risposta cerca "GPT Image 2" per name, prendi interfaceId e un versions[].versionId (es. standard)
# Controlla anche params[] del modello per verificare nomi esatti e valori di quality/size/aspect_ratio/resolution
```

**B. Prepara il body della richiesta e invia** (gli sticker hanno testo → usa `quality` **Medium**; `low` sfoca spesso le lettere. Se il testo è ancora sfocato prova `High`. Il limite di risoluzione 1:1 è `2k`, non mettere 4k o fallirà):

```jsonc
{
  "interfaceId": "<interfaceId dal passo precedente>",
  "versionId":   "<versionId dal passo precedente, es. standard>",
  "params": {
    "prompt":       "<prompt scritto al passo 1>",
    "aspect_ratio": "1:1",
    "resolution":   "2k",
    "quality":      "Medium"   // rispetta esattamente maiuscole/minuscole di params[].options
  }
}
```

Con gli script della skill ufficiale (in `~/.claude/skills/zooop/`):

```bash
cd ~/.claude/skills/zooop
bash scripts/quote.sh  <interfaceId> <versionId> "$BODY"   # opzionale: vedi crediti/ETA esatti
bash scripts/submit.sh <interfaceId> <versionId> "$BODY"   # → taskId
bash scripts/poll.sh   <taskId>                            # → outputs[0].url
```

`$BODY` può essere costruito così (legge il prompt da file evitando problemi di escape):

```bash
BODY=$(python3 -c "import json,sys;print(json.dumps({'interfaceId':sys.argv[1],'versionId':sys.argv[2],'params':{'prompt':open(sys.argv[3]).read(),'aspect_ratio':'1:1','resolution':'2k','quality':'Medium'}}))" \
  "<interfaceId>" "<versionId>" "examples/prompt-career-retro.txt")
```

Equivalente con curl puro: `POST /v1/tasks` per inviare, `GET /v1/tasks/{id}` per polling (vedi SKILL.md ufficiale).

### Passo 3 · Scarica l'immagine grande

```bash
curl -fsSL "<outputs[0].url restituito dal poll>" -o sheet.png
```

### Passo 4 · Scontorno automatico + taglio per griglia + salvataggio

Un solo comando esegue scontorno, taglio per griglia in singole immagini trasparenti, ridimensionamento, salvataggio e genera l'immagine di verifica:

```bash
python3 scripts/slice_sheet.py sheet.png \
  --grid <1|2|3|4> \
  --out  "$HOME/Desktop/<tema>-stickers" \
  --contact "$HOME/Desktop/<tema>-stickers/contact.png" \
  [--names examples/names.txt]     # opzionale: un nome per riga (ordine per righe della griglia), usato come nome file di output
```

- `--grid` usa il valore della **tabella al passo 0** (4=2, 9=3, 16=4, 1=1). Supporta anche griglie non quadrate come `--grid 3x4` (3 righe, 4 colonne).
- Senza `--names` i file si chiamano `cell-<riga>-<colonna>.webp`.
- Output predefinito: **WebP** trasparente con lato lungo 512px; per PNG aggiungi `--format png`, per dimensioni maggiori `--size 1024`.
- Principio dello script: flood-fill dai bordi dell'intera immagine per rimuovere il fondo magenta → componenti connesse per trovare ogni soggetto sticker (bolle/decorazioni piccole vengono assegnate al soggetto più vicino) → ritaglio per celle della griglia, **mantenendo intatti gli sticker che escono dai bordi della cella**; le aree forate interne (es. dentro uno stetoscopio) vengono rese trasparenti tramite color-key con trattamento anti-alone rosa.

**«Salva nella cartella specificata / Desktop»**: se l'utente indica un percorso usa quello; altrimenti usa `~/Desktop/<tema>-stickers/`.

### Passo 5 · Verifica cella per cella (obbligatorio)

Apri `contact.png` con lo strumento Read e controlla cella per cella **spelling del testo** e contenuto. Per le celle riuscite male (lettere mancanti/sfocate/errori) → rifai solo quella cella:

1. Riscrivi il prompt di quella cella con il «Template singolo» (stesso blocco stile + descrizione singolo sticker) e genera un'immagine piccola (1:1 `1k`/Medium basta ed è più economico).
2. `python3 scripts/slice_sheet.py fix.png --grid 1 --out /tmp/fix`.
3. Sovrascrivi il file corrispondente nella directory di output con `/tmp/fix/…`.

## Libreria stili (default «Retro Pop»; alternativa «Doodle»)

Inserisci il blocco corrispondente in `{stile}` nel template del prompt. Sono due stili di tendenza tipo Xiaohongshu/Dribbble; **evita** icone pulite da stock (troppo old-school e poco attuali).

**Stile 1 · Retro Pop (retro pop mascot)**

```
Style: bold funky retro pop-art sticker pack — anthropomorphic objects with
googly eyes, cheeky expressions and lots of attitude; chunky rounded bold
uppercase typography, arced or stacked, integrated into the sticker design;
badge shapes vary between stickers (circle, starburst, rounded rectangle,
pennant flag, organic blob); limited retro palette of cream, tomato red,
mustard yellow, teal green, cobalt blue and black, thick black outlines,
thick white die-cut border around every sticker; flat colors with subtle
vintage grain, no gradients, no realistic shading.
```

**Stile 2 · Doodle (doodle blob)**

```
Style: playful hand-drawn doodle sticker pack — simple organic blobs, abstract
shapes and everyday objects with tiny naive faces, drawn with loose wobbly black
ink lines over flat bright color fills (cobalt blue, tomato red, lemon yellow,
bubblegum pink, teal, purple); quirky doodle hands, sparkles and squiggle
accents; rounded friendly handwritten-style text arced around the character;
minimal detail, generous negative space, cheerful naive energy; thick white
die-cut border around every sticker; no gradients, no shading, no realistic
rendering.
```

Per aggiungere un nuovo stile: scrivi un blocco `Style: …` come sopra e inseriscilo nel template; stile e tema sono indipendenti.

## Problemi noti

- **Errori nel testo**: con Medium, frasi lunghe o caratteri complessi possono risultare sfocati o incompleti; la verifica cella per cella su `contact.png` è indispensabile; rifai singolarmente le celle difettose (Passo 5).
- **Non modificare il body per «evitare duplicati» sull'idempotenza**: `submit.sh` di zooop usa `sha256(body)` come chiave di idempotenza; rilanciare lo stesso comando dopo un timeout è sicuro (non addebita due volte); se vuoi davvero più varianti con gli stessi parametri, imposta ogni volta un `ZOOOP_IDEMPOTENCY_KEY` diverso.
- **I task falliti vengono rimborsati automaticamente**; usa prima `quote.sh` per vedere i crediti esatti prima di `submit`.
- **Limite pixel**: 1:1 arriva massimo a `2k`, inserire 4k fallisce sempre.
- **Numero soggetti < celle griglia** (aloni degli sticker uniti in un'unica componente connessa) → rilancia `slice_sheet.py` con `--tolerance 44`; se la griglia non è perfettamente allineata, lo script ordina automaticamente per righe.
- **Possibili elementi di brand intrusi** (es. un baffo simile a un noto brand sulle scarpe) → controlla in fase di verifica e rifai la singola cella se necessario.
- **Scontorno impreciso / bordi grigi**: regola `--tolerance` (default 28, più basso se lo sfondo è molto uniforme); aumentalo leggermente se restano residui magenta sui bordi.
