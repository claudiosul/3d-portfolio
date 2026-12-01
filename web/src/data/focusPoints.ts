// Ancoraggi di messa a fuoco della timeline: nomi degli oggetti vuoti `focus-*` nel glb, corrispondenti in ordine alle voci del curriculum (Resume.tsx).
// Questa è l'unica fonte di verità per «numero di voci del curriculum / punti di sosta della camera» — sia Scene.tsx che Resume.tsx leggono da qui,
// quando aggiungi o rimuovi voci del curriculum modifica solo qui + entries in Resume.tsx, il resto (numero nodi M, intervalli di frame) è derivato automaticamente da Scene.tsx.
//
// Convenzione frame dell'animazione camera (CameraAction nel glb):
//   Frame 0          → Inquadratura iniziale (ancoraggio iniziale: `focus-start` o `focus-0`, entrambi i nomi sono riconosciuti)
//   Frame 50·k       → k-esimo nodo della timeline (k = 1…M, corrispondente a FOCUS_POINTS[k-1])
//   Ultimo frame     → Inquadratura sezione lavori (`focus-works`; se assente riutilizza automaticamente l'ultimo nodo della timeline)
// Cioè ogni nodo dista FRAMES_PER_NODE frame; tra l'ultimo nodo e la sezione lavori c'è il segmento di frame della «sezione lavori»,
// lunghezza = totale frame animazione camera − 50·M, può essere lungo o corto (attualmente me.glb ha 100 frame di ingresso+traslazione).
//
// Entrambe le nomenclature sono supportate: il glb incluso in questo repo usa slug significativi (sotto); il glb esportato con un clic da intro3d usa numerazione uniforme
// `focus-0`(home) + `focus-1…M`(timeline), in tal caso sostituisci sotto con ['focus-1','focus-2',…].
// ⚠️ Deve corrispondere uno-a-uno ai nomi degli oggetti vuoti focus della timeline nel glb, e quantità = numero di entries in Resume.tsx.
// L'ancoraggio home focus-0 (o vecchio nome focus-start) + sezione lavori focus-works sono riconosciuti automaticamente da Scene.tsx, non elencati qui.
// Attualmente per il glb a 5 nodi con nomenclatura uniforme (focus-1…5). Quando modifichi il numero di voci del curriculum, aggiungi/rimuovi in sincrono qui + entries in Resume.tsx.
export const FOCUS_POINTS = ['focus-1', 'focus-2', 'focus-3', 'focus-4', 'focus-5'] as const

// Numero di frame occupati da ciascun nodo della timeline nell'animazione camera (il nodo k cade al frame k·FRAMES_PER_NODE).
export const FRAMES_PER_NODE = 50
