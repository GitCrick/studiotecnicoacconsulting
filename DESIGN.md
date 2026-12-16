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
Niente foto (scelta di Cristian). A destra un modello 3D su canvas, senza librerie (`servizi.js`): terreno a 3 strati con edificio. Quattro scene: terremoto e controventi, pozzi che tolgono l'inquinamento, strati che si aprono col sondaggio, pali che scendono. Cambiano col cursore (mai obbligare al clic), col focus, col tocco e scrollando. Il rosso indica sempre l'intervento dello studio, tranne nella bonifica dove i granelli rossi sono l'inquinamento.
È uno schema: non mettere misure o numeri.

## Movimento
Dopo l'ok sulla versione ferma. Morbido e discreto: solo `transform` e `opacity`.

## Testi
"Geologo" è un titolo protetto: si scrive "laureato anche in geologia". Niente numeri non verificati.
Le foto con scritto "Esempio" vanno sostituite prima di pubblicare.
**Collaudo**: il collaudo statico lo fa un ingegnere che non ha progettato né diretto l'opera. Mai scrivere che lo stesso tecnico segue tutto "fino al collaudo".
**Relazione geologica**: di norma la firma un geologo iscritto all'albo. Far confermare a papà se può offrirla lui.
