# AC Consulting, versione professionale

**Idea**: un sito di studio di ingegneria serio. Comandano le foto di opere vere e poche parole chiare. Il terreno resta solo come disegno tecnico sottile.
Riferimenti: `riferimenti/note.md` e `inspo/NOTE-ingegneri.md`.

## Colori
| Nome | Valore | Uso |
|---|---|---|
| Bianco | `#FFFFFF` | fondo principale |
| Nebbia | `#F2F4F7` | fondo alternato |
| Cemento | `#DDE2E9` | fondo del ritratto |
| Inchiostro | `#17163A` | testi, contatti |
| Blu del logo | `#29265F` | tasti secondari, percorso sulla mappa |
| Rosso del logo | `#E2231A` | solo tasto principale, voce attiva, punto sulla mappa |

## Font
Archivo, in locale. Titoli 500, stretti (`-.03em`), grandi. Testi 400. Numeri e dati 500.
Nessuna etichetta maiuscola sopra i titoli, nessuna parola colorata o in corsivo nei titoli.

## Forme
Angoli a 0. Niente ombre, niente sfumature decorative (solo il velo sulla foto d'apertura, per leggere il testo). Righe da 1px.
Griglia a 12 colonne, margine `--pad`. Tutto allineato a sinistra.

## Apertura
Video di sfondo: un palo che affonda nel terreno (`video/`, Pexels, autore Sergei Starostin, licenza gratuita, pagina pexels.com/video/39933092). Solo sfondo: mai presentarlo come lavoro dello studio. Se papà ha un video suo, si sostituisce.
Barra trasparente sul video, senza riquadri: logo senza contorni bianchi (Cristian non li vuole), con la C in un blu più chiaro `#5157CF` solo sul video (`logo-ac-video.svg`), nome in Manrope 800 azzurro `#AEBBFF`, tasto "Contattami" di vetro, arrotondato, con punto rosso che lo riempie (unico elemento tondo del sito). Scendendo la barra diventa bianca, il nome blu `#29265F` e la C torna del blu originale. Voci del menu: pastiglia di vetro che segue il mouse da una all'altra. Al clic, su voci e tasto: tre strati (azzurro, blu, rosso) che salgono e poi escono dall'alto.

## Servizi
Niente foto (scelta di Cristian). A destra un modello 3D su canvas, senza librerie (`servizi.js`), con materiali fotografici presi da immagini fal.ai (`img/modello/`, ricavati con `riferimenti/ai-servizi/materiali*.py`).
Terreno in 4 strati: prato e terreno vegetale, argilla e limo, sabbia e ghiaia, roccia (sequenza tipica: da far confermare a papà per Benevento). Edificio con vetrate tutte uguali, piano terra vetrato, tetto con parapetto.
Quattro scene: terremoto e controventi rossi, pozzi che tolgono l'inquinamento, strati che si aprono col sondaggio, pali che scendono fino alla roccia. Cambiano col cursore (mai obbligare al clic), col focus, col tocco e scrollando.
Tasto Giorno / Notte: notte fondo blu e vetri blu, giorno fondo arancio caldo e vetri color tramonto. Parte in base all'ora (7-19 giorno).
È uno schema: non mettere misure o numeri.

## Movimento
Dopo l'ok sulla versione ferma. Morbido e discreto: solo `transform` e `opacity`.

## Testi
"Geologo" è un titolo protetto: si scrive "laureato anche in geologia". Niente numeri non verificati.
Le foto con scritto "Esempio" vanno sostituite prima di pubblicare.
**Collaudo**: il collaudo statico lo fa un ingegnere che non ha progettato né diretto l'opera. Mai scrivere che lo stesso tecnico segue tutto "fino al collaudo".
**Relazione geologica**: di norma la firma un geologo iscritto all'albo. Far confermare a papà se può offrirla lui.

## Contatti
Pannello unico con tre tasti (Chiamami, WhatsApp, Scrivimi): icone disegnate a mano che si animano (squillo, puntini, busta che si apre), luce che segue il cursore, freccia che entra, strati al clic. Su telefono tre righe che si accendono da sole quando arrivano sullo schermo e al tocco. Niente scritte piccole dentro i tasti.
Chiamami copia il numero (da telefono apre anche la chiamata); WhatsApp apre la chat con un messaggio pronto; Scrivimi apre l'app di posta da telefono, da PC fa scegliere Gmail, Outlook, app o copia.

## Ritratto
`img/antonello-ritratto.webp`: ritocco con Nano Banana 3 della foto di gruppo (colletto completato, tessuto da completo). Viso non modificato. Meglio sostituirlo con una foto nuova vera quando papà la fa.
