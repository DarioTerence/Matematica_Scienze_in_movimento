# La Matematica e le Scienze in Movimento

Animazioni didattiche interattive di matematica e scienze per la scuola secondaria di primo grado, a cura di Prof. T.

Sito: https://scienzainmovimento.it/

## Contenuto
- `index.html`: home con le quattro aree (Numeri e forme, Materia ed energia, Viventi, Terra e cosmo) e il fumetto con le frasi
- `style.css`: stile condiviso, tema scuro
- `frasi.js`: rotazione casuale delle frasi nel fumetto della home
- `temi.js` e `temi.css`: temi stagionali e ricorrenze della home (compleanno del sito, Natale); `temi.js` accende anche il segnale NEW sulle card (vedi "Novità sulle card")
- `animazioni.css`, `animazioni.js`: componenti condivisi dei comandi delle animazioni (vedi "Comandi delle animazioni")
- `modello/`: pagine di partenza per le nuove animazioni (non collegate e non indicizzate): `modello_passi.html` (procedure a passi con Esplora e Allenati) e `modello_scena.html` (scena 3D o 2D da esplorare, parti da scegliere, Opzioni, quiz)
- `favicon.svg`: icona del sito
- `apple-touch-icon.png`: icona 180x180 px per la schermata Home di iPhone e iPad, indicata da `<link rel="apple-touch-icon">` in tutte le pagine; sorgente in `immagini/apple_touch_icon/`
- `firma.svg`: firma "Prof. T"
- `prof_t.webp`, `prof_t_occhiolino.webp`, `bagliore.svg`: caricatura di Prof. T nella home (occhi aperti, occhiolino, bagliore sulla lente), animata solo con CSS
- `aritmetica/`, `algebra/`, `geometria/`, `fisica/`, `chimica/`, `biologia/`, `anatomia/`, `scienze_della_terra/`, `astronomia/`: una cartella per disciplina, con `index.html` (elenco) e un file HTML per ogni animazione (con `animazioni.css` e `animazioni.js` dalla radice). Eccezioni: `biologia/modelli/` (modelli 3D di `biologia/sistematica_viventi.html`: `kit_modelli.js` con gli attrezzi comuni, un file per gruppo di viventi e i file `.bin` con le forme scolpite, caricati solo quando si sceglie il modello), `biologia/organuli_3d.js` (forme 3D degli organuli usate da `biologia/cellula.html`; `cellula_3D.html`, `osmosi_3D.html` e `cellula_osmosi_2D.html` restano solo come pagine di rimando a `cellula.html`, per i link già condivisi) e, per La Terra in movimento, i due file di dati `scienze_della_terra/terra_in_movimento_dati.js` (confini delle placche, terremoti, vulcani) e `scienze_della_terra/terra_in_movimento_pangea.js` (posizione dei continenti negli ultimi 250 milioni di anni), troppo grandi per stare nella pagina. Per Chimica `chimica/molecole_3d.js` (dal 28 nov 2026): atomi e molecole in 3D, zoom a tappe, particelle in movimento e costruttore di molecole (lo stesso di `biologia/biomolecole.html`, per il saccarosio), usato da `atomi_molecole_elementi.html`, `miscugli_soluzioni.html`, `trasformazioni_reazioni.html` e `acidi_basi.html`; si collega dopo `animazioni.js` con `<script src="molecole_3d.js"></script>` e ogni modifica va provata in tutte le pagine di Chimica.
- `CNAME`: dominio personalizzato del sito (non rimuovere)
- `immagini/prof_t/`: pose di Prof. T usate nelle animazioni (WebP trasparenti, per esempio `prof_t_maglietta_verde_saluto.webp`); `immagini/terra/`: superficie e rilievo della Terra (NASA Visible Earth) per La struttura interna della Terra; per La Terra in movimento la Terra con i fondali (`terra_fondali_nasa.jpg`), l'età dei fondali (`terra_eta_fondali_earthbyte.png`), la carta dell'Italia (`italia_superficie_nasa.jpg`) e, per ognuno dei sei blocchi dei margini, superficie NASA e rilievo NOAA (`<blocco>_superficie_nasa.jpg`, `<blocco>_rilievo_noaa.png`, quota in metri = rosso·256 + verde − 10000). Le animazioni le richiamano con un percorso (`../immagini/prof_t/…`), non incorporate in base64; `precarica()` di `animazioni.js` le scarica in anticipo
- `og_image.jpg`: immagine 1200x630 px per l'anteprima dei link condivisi (WhatsApp, chat, social), indicata da `og:image` in tutte le pagine; sorgente in `immagini/og_image/`
- `sitemap.xml`, `robots.txt`: elenco delle pagine per i motori di ricerca
- `LICENSE`: licenza (tutti i diritti riservati)

Il sito è statico: solo HTML e CSS scritti a mano, nessun framework e nessuna build. Uniche eccezioni nelle pagine del sito: `frasi.js`, `temi.js` (con `temi.css`), il contatore anonimo GoatCounter e, nella pagina `chi_e_prof_t.html`, poche righe che compongono l'indirizzo email. Le animazioni hanno il loro JavaScript e usano i file condivisi `animazioni.css` e `animazioni.js`: non sono più file autonomi, funzionano dentro la loro cartella del sito.

Nomi di file e cartelle: minuscolo, senza accenti, parole separate da underscore (es. `vita_stelle.html`).

## Aggiungere un'animazione
Una nuova animazione parte da uno dei due modelli in `modello/`: `modello_passi.html` per le procedure da spiegare passo per passo con esercizi numerici (matematica, parti di fisica e chimica), `modello_scena.html` per le scene da esplorare con parti da scegliere, Opzioni ed eventuale quiz a scelta multipla (biologia, scienze della Terra, astronomia, chimica). Head, intestazione, comandi, Prof. T, fondo pagina e collegamenti ai file comuni sono già pronti; si sostituiscono le parti in maiuscolo tra parentesi quadre e si toglie la riga `robots noindex`. Le parti che non servono (Allenati, tastierina, Opzioni, modalità, quiz, scena 3D) sono tra i commenti "INIZIO FACOLTATIVO" e "FINE FACOLTATIVO" e si tolgono intere. La cartella `modello/` è esclusa dai motori di ricerca in `robots.txt`.

1. Copiare il file `.html` nella cartella della disciplina.
2. Incollare una card nella pagina `index.html` di quella disciplina e aggiornare la descrizione della card della disciplina in home.
3. Aggiungere l'indirizzo della nuova pagina in `sitemap.xml` (indirizzo completo, senza barra finale per le animazioni).
4. Controllare nell'animazione le parti descritte sotto (head, intestazione, fondo pagina).

### Head
Subito dopo `<meta charset>`: `<meta name="author" content="Prof. T">` e il commento `<!-- © 2026 Prof. T. Tutti i diritti riservati. -->`.

Dopo `<title>`, nell'ordine:
- `meta description`: una frase, massimo 160 caratteri, scritta sui contenuti reali, senza nomi di classi né di libri;
- `<link rel="canonical">` con l'indirizzo completo (`https://scienzainmovimento.it/...`; barra finale per le pagine di disciplina, nessuna per le animazioni);
- Open Graph: `og:type` (website), `og:site_name` (Scienza in Movimento), `og:locale` (it_IT), `og:title` identico al `<title>`, `og:description` identica alla description, `og:url` identico al canonical, `og:image` (`https://scienzainmovimento.it/og_image.jpg`), `og:image:width` 1200, `og:image:height` 630, `og:image:alt` ("Prof. T - La Matematica e le Scienze in Movimento");
- `<meta name="twitter:card" content="summary_large_image">`;
- `<link rel="apple-touch-icon" href="../apple-touch-icon.png">`.

Il modo più semplice è copiare il blocco da un'animazione esistente (ad esempio `geometria/aree_perimetri.html`) e cambiare titolo, descrizione e indirizzi.

Formato del `<title>`: "Titolo dell'animazione - Scienza in Movimento"; per le pagine di disciplina "Disciplina - Scienza in Movimento".

### Intestazione
Sopra il titolo il nome della disciplina in maiuscolo piccolo (classe `.eyebrow`, 13 px) nel colore della disciplina (gli stessi valori di `style.css`); sotto, il titolo in bianco (#e6ecf5, Cambria), identico al titolo della card. Un'eventuale riga descrittiva non contiene nomi di classi.

### Avviso di preparazione
Dal 24 dic 2026 ogni animazione ha, come prima riga dentro `<body>`, `<div class="preparo" role="status">Sto preparando l'animazione…</div>` (già nei due modelli). Stile in `animazioni.css`, comportamento in fondo ad `animazioni.js`: all'apertura resta fino al primo disegno della scena 3D (senza 3D, finché gli script sono pronti); nelle pagine con il 3D torna anche toccando una scheda, un chip o una freccia. Si vede solo se l'attesa supera un quarto di secondo. Con gli script `defer` che costruiscono la scena un attimo dopo si aggiunge l'attributo `data-scena` (Tegumento, Batteri e virus). Le pagine che caricano i modelli uno alla volta (Sistematica, Apparato locomotore, La Terra in movimento) hanno anche un avviso proprio dentro la scena, con le classi `preparo qui`.

Per aprire prima le pagine 3D (24 dic 2026): `lib/kit_luce.js` calcola i riflessi su una mappa da 128 pixel per lato invece di 256 (a occhio identici, circa metà del tempo); in Batteri e virus all'apertura si costruisce solo la scheda 01, le altre arrivano in sottofondo una alla volta o appena si toccano (`FAI`, `prepara`, `sottofondo`). Una scheda nuova in quella pagina va scritta come `FAI[n]=function(){…}`.

### Fondo pagina
Prima di `</body>`, dopo gli script dell'animazione, nell'ordine:
1. il paragrafo `<p class="di-cosa-parla">` (stile in linea: larghezza massima 640 px, centrato, 13 px Calibri, colore #8fa0b8, margine superiore 32 px) con una o due frasi sugli argomenti trattati;
   Subito sotto, dal 15 dic 2026, la riga del link alla Pagina Facebook: `<p class="riga-fb"><a class="link-fb" href="https://www.facebook.com/scienzainmovimento" target="_blank" rel="noopener">` con la sola icona SVG "f" (aria-label e title "Novità sulla Pagina Facebook del progetto"; stile in animazioni.css; copiare da un modello). Non va dentro la riga Fonti. In home e nelle discipline l'icona resta accanto al copyright.
   Dal 22 dic 2026 accanto all'icona Facebook c'è quella del canale YouTube (https://www.youtube.com/@scienzainmovimento), monocromatica, con `class="link-fb link-yt"` (eredita lo stile e si distanzia) e aria-label e title "Novità sul canale YouTube del progetto" nelle animazioni, "Prof. T su YouTube" in home e discipline. Stanno nella stessa riga; in Il progetto il link YouTube ha una riga propria con il testo. Copiare da un modello.
2. la firma: `<div>` centrato con il link `class="firma-home"` verso `../index.html` che contiene `<img src="../firma.svg">` (dal 20 ott 2026 non più incorporata in base64), e sotto la riga "© 2026 Prof. T" (12 px, #6f819c);
   Nella stessa riga, dopo "© 2026 Prof. T · ", la riga **Fonti** (dal 5 nov 2026, obbligatoria in ogni animazione): `<details class="fonti"><summary>Fonti</summary><ul>…</ul></details>`, stile in animazioni.css. Una voce `<li>` per ogni dato numerico, fatto storico o citazione della pagina: prima che cosa dice la pagina (senza due punti come punteggiatura), poi il link alla fonte con `target="_blank" rel="noopener"`. Ultima voce sempre "Materiali" (Three.js con licenza MIT se la pagina è in 3D; font della firma con licenza SIL OFL 1.1; eventuali texture NASA). Le pagine di sola matematica hanno almeno la voce Materiali. Le stesse fonti vanno in claude/fonti.md del project. Esempio completo in fisica/stati_materia.html;
3. il bottone di ritorno `class="torna-sito"` verso `index.html` della disciplina ("← Fisica", "← Biologia", ...), fisso in basso a sinistra, con il colore dell'area al passaggio del mouse: numeri #6aa5ff, materia #ffb454, viventi #6fd08c, cosmo #b38cff;
4. come ultima riga lo script di GoatCounter:
   `<script data-goatcounter="https://scienzainmovimento.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>`

Il codice completo di firma e bottone si copia da un'animazione esistente della stessa area, cambiando solo il nome della disciplina.

### Comandi delle animazioni
Le animazioni collegano i file condivisi: nell'head, dopo il proprio `<style>`, `<link rel="stylesheet" href="../animazioni.css">`; prima dello script dell'animazione `<script src="../animazioni.js"></script>`. Sul `<body>` si impostano i due colori, ad esempio `<body style="--area:#6aa5ff;--disciplina:#9cc5ff">` (area e sfumatura della disciplina, gli stessi valori di `style.css`).

I comandi hanno quattro livelli, ognuno con una forma e un posto fissi (dall'alto in basso):
1. Schede o stazioni: `<nav class="schede">` con `<button class="scheda">` numerati (`<span class="num">01</span>Nome`); la scheda scelta ha la classe `attiva` e, dopo ogni ridisegno, va chiamata `centraScheda(nav)`, che la porta al centro della striscia.
2. Modalità (Esplora / Allenati e simili): `<div class="modalita">` con i pulsanti; quello scelto ha la classe `attiva`.
3. Azioni: `<div class="azioni">` con `<button class="azione">`; uno solo è pieno (`azione primaria`: Avanti, Verifica), gli altri semplici, `azione link` o `azione icona` (Indietro come ‹). Sopra, l'indicatore del passo: `passoHTML(i, n)`; per Esplora `azioniHTML(primo, ultimo, "Nuove frazioni")` crea Indietro, Avanti e l'azione "nuovo", che all'ultimo passo diventa il pulsante pieno.
4. Opzioni: interruttori `<button class="levetta" role="switch" aria-checked="true">` dentro `<details class="opzioni"><summary><b>Opzioni</b></summary>…</details>`; scelte tra elementi della scena con `<button class="chip">` (colore del pallino con `style="--chip:#…"`, scelto con `attivo`); comandi della vista sopra la scena con `comando-scena`.

Pochi comandi visibili: al massimo tre azioni insieme, il resto nelle Opzioni. Al primo ingresso il fumetto di Prof. T dice quale pulsante toccare. Sugli schermi touch le risposte numeriche si scrivono con la tastierina sullo schermo: `tastierinaHTML({virgola, meno, verifica, idVerifica})` e `tastierinaCollega(pad, casella, {max, alVerifica, nuovoSeEsterno})` di `animazioni.js` (esempi nel modello, in Aree e perimetri e in Celsius e Kelvin). Il Reattore dei numeri ha una tastiera propria, parte della grafica.

Schermo intero (dal 24 nov 2026, prova sulla scheda La mitosi di La divisione cellulare): solo per schede con una scena da guardare, non per matematica né per Allenati. Il blocco della scheda prende `data-intero` e un id; nella scena, in alto a destra, il pulsante `<button class="comando-scena" id="...">` vuoto (l'icona la mette lo script), con i comandi della vista spostati sotto di un posto; poi `schermoIntero(blocco, pulsante, alCambio)` di `animazioni.js`, dove `alCambio` ridimensiona la scena. Dove il browser lo permette lo schermo intero è vero, altrimenti (iPhone) il blocco riempie la finestra; si esce con il pulsante, con Esc e con il gesto indietro. Dentro devono restare la scena e tutti i comandi della scheda, Opzioni comprese; si nascondono testi, Prof. T e didascalie con la classe `solo-pagina`, e `solo-intero` mostra ciò che serve solo lì (es. il nome della fase). La disposizione è in stile console, con le regole `.intero` nello stile dell'animazione: la scena occupa tutto lo schermo e i comandi stanno su pannelli scuri sopra il bianco; in verticale un pannello in basso, in orizzontale (telefono, desktop, LIM) SEMPRE DUE colonne laterali, sinistra e destra, con la scena in mezzo e la barra in basso; i chip delle fasi diventano un selettore con le frecce. Le Opzioni, dove ci sono, diventano un pulsante sul pannello che apre un piccolo menu sopra la scena con le stesse levette della pagina. Lo script dichiara `viewport-fit=cover` solo a schermo intero, così i margini `env(safe-area-inset-*)` tengono i comandi lontani da tacca e fotocamera. Nome per gli studenti "Modalità console": icona del controller per entrare; finché non è mai stata usata su quel dispositivo il pulsante è una pillola dorata con la scritta (localStorage `sim_console_usata`); sul telefono, girandolo in orizzontale, compare per 4 s l'invito "Modalità console?" (CONSOLE_INVITO_MS); l'orientamento non si blocca, dentro si può girare il telefono; ogni ingresso è contato in GoatCounter come evento `console-<pagina>`. Nella pagina della disciplina la card prende la classe `con-console` e l'etichetta dorata `<span class="etichetta-console">` (style.css); il fumetto di Prof. T della scheda invita a provarla. Provare telefono in verticale, telefono in orizzontale e desktop.

Kit della console a due colonne (dal 24 dic 2026, obbligatorio nelle pagine nuove): le regole sono in `animazioni.css`, blocco "KIT .con", e la pagina non le riscrive. Struttura: `<div class="layout con" id="..." data-intero>` con dentro un primo `<div>` (`.stage` con i comandi della vista, l'uscita per prima, e sotto l'eventuale `.k-bar`) e un `<aside>` con `.k-sx` (che cosa si guarda: spiegazione di Prof. T, modalità, mappe, valori) e `.k-dx` (i comandi: croce `.csel` con `.cnome`, levette, elenchi, Opzioni). Sul blocco si aggiungono `tempo` se c'è la barra del tempo e `play` se c'è il pulsante Riproduci (`k-play`, tasto tondo in basso a destra). Fuori dalla console Prof. T sta in cima alla colonna, sempre visibile. Partenza pronta in `modello/modello_scena.html`, esempio completo in `anatomia/apparato_riproduttore.html` (quattro schede). Le pagine precedenti tengono le loro regole locali.

Scena fissa (dal 15 dic 2026, solo telefono in verticale, `max-width:760px` e `orientation:portrait`; regole in animazioni.css): la scena resta ferma in alto mentre si scorre il testo sotto. Sul contenitore della colonna della scena `scena-fissa-col` (diventa `display:contents`, così la scena è figlia diretta della griglia della scheda), sulla scena `class="stage scena-fissa"` e, se serve, sulla barra dei comandi subito sotto (tempo, azioni) `scena-fissa-bar`, che si ferma sotto la scena. Altezza della scena nella variabile `--sf-h` (36vh, minimo 230 px); dove la pagina ha una regola più specifica sull'altezza (Gli stati della materia) vale la sua. Nella modalità console `.intero` la scena torna assoluta. Usata in La Terra in movimento (schede 01-03), La divisione cellulare (schede 01-04), Gli stati della materia (schede 01-03), La stazione meteo (schede 01-03), le quattro pagine 3D di Chimica (scheda 3D, con la barra di avanzamento), Batteri e virus, Il tegumento, La cellula (scena `#stage` senza classe `stage`, perciò `#stage.scena-fissa`), Le biomolecole, Massa, peso e densità (classe `sf-nat`, altezza naturale della scena SVG); struttura interna della Terra e Sistematica hanno ancora la loro regola locale. Da provare su telefono vero in verticale, console compresa.

Numerazione: sezioni della home "Sezione 01…04", card delle discipline in home A, B, C (ripartono in ogni sezione), card delle animazioni nelle pagine di disciplina α, β, γ, linguette dentro le animazioni 01, 02, 03 (i numeri solo dove l'ordine conta). Tutto automatico in `style.css` e `animazioni.js`.

## Attivare una nuova disciplina
1. In `index.html`, sostituire la card spenta (`<div class="card fisica in-arrivo">`) con il link (`<a class="card fisica" href="fisica/">`) e scrivere la descrizione con le animazioni.
2. Creare `<disciplina>/index.html` copiando una pagina di disciplina esistente: cambiare classe di colore, titolo, description, canonical e Open Graph; restano favicon (`../favicon.svg`), le righe di `../temi.css` e `../temi.js` (neve di Natale), footer con "© 2026 Prof. T", bottone "← Scienza in Movimento" con la classe dell'area e GoatCounter.
3. Aggiungere la pagina a `sitemap.xml` (con barra finale).

## Novità sulle card
Ogni card di una pagina nuova, e la card della sua disciplina in home, porta `data-new="AAAA-MM-GG"` con la **data di pubblicazione** (il giorno in cui va su main, non quello in cui è stata costruita): `<a class="card aritmetica" href="..." data-new="2026-12-20">`. L'ultima funzione di `temi.js` la legge e, finché non sono passati `GIORNI` giorni (7) dalla data, scrive nel titolo una scintilla rotante con "NEW" (classe `.nuovo`, regole in fondo a `style.css`, colore dell'area, ferma con `prefers-reduced-motion`, testo nascosto "novità" per gli screen reader). Poi il segno sparisce da solo: l'attributo si può lasciare nell'HTML. Usa la data del dispositivo; senza JavaScript non compare nulla.
- A ogni pubblicazione: `data-new` sulla card della pagina e sulla card della disciplina in home (aggiornando la data se la disciplina ha già un NEW). Nelle discipline appena attivate vale lo stesso, e la riga di `temi.js` c'è già.
- Il 20 dic 2026 il segnale è stato introdotto con la data del giorno per le pagine uscite dal 7 dic (Cantiere delle espressioni, Tegumento, Apparato locomotore, Moti della Terra, Batteri e virus, Stazione meteo, Grafici meteo): NEW fino al 26 dic compreso.
- Prova: aprire la home o una disciplina con la data del dispositivo cambiata, oppure controllare in Chromium che `.nuovo` ci sia (7 giorni) o non ci sia (dopo).

## Frasi della home
Le frasi sono un elenco `<ul class="frasi">` in `index.html`. Per aggiungerne una, copiare un `<li>` e cambiare testo, fonte e classe della disciplina:

`<li class="CLASSE_DISCIPLINA"><p class="frase">TESTO</p><p class="fonte"><span class="disc">Disciplina</span> · Fonte</p></li>`

Massimo circa 150 caratteri. Un solo `<li>` ha la classe `attiva` (la frase visibile senza JavaScript). Citazioni con autore solo se verificabili, indicando fonte e se si tratta di parafrasi o traduzione.

Frasi con data (anniversari, ricorrenze): aggiungere al `<li>` gli attributi `data-dal="MM-GG"` e `data-al="MM-GG"`, estremi compresi. La frase compare solo in quei giorni, ogni anno, secondo la data del dispositivo di chi visita, ed è la prima mostrata all'apertura della home; funziona anche a cavallo di Capodanno (`data-dal="12-08" data-al="01-06"`). Nel testo la data dell'evento, mai il numero di anni trascorsi, perché la frase torna da sola. Una frase con data non ha mai la classe `attiva`. Se il giorno cade nel fine settimana, allargare il periodo a un giorno di scuola. Anteprima: `index.html?data=MM-GG` fa comportare la home come in quel giorno.

`<li class="astronomia" data-dal="11-20" data-al="11-22"><p class="frase">TESTO</p><p class="fonte"><span class="disc">Astronomia</span> · Fonte (21/11/1676)</p></li>`

Frasi con data presenti: 3-5 ottobre Sputnik e compleanno del sito, 13-15 ottobre Programma 101, 20-22 novembre Rømer. La frase di compleanno ha la classe `frase-eta`: il testo nell'HTML è solo un segnaposto, quello vero lo scrive `temi.js` con l'età del sito in binario, in base dieci e in numeri romani. La classe `informatica` (grigio neutro, `--informatica` in `style.css`) colora le frasi di informatica, che non ha ancora una disciplina.

## Temi stagionali della home
`temi.js` e `temi.css` (radice) accendono e spengono da soli i temi della home secondo la data del dispositivo. Le pagine delle discipline (`index.html` di ogni cartella) li caricano solo per la neve di Natale (cristalli su tutta la pagina e neve posata sulle card, senza cappello né musica); le animazioni non li hanno. Una nuova disciplina deve avere le due righe di `temi.css` e `temi.js` dopo `style.css`, come le altre. Lo script legge il calendario `TEMI` all'inizio del file (nome, `dal` e `al` come "MM-GG", estremi compresi, anche a cavallo di Capodanno) e, se oggi cade in un periodo, scrive `data-tema="nome"` sull'elemento `<html>`; le regole di `temi.css` cominciano tutte con `[data-tema="nome"]`, quindi negli altri giorni non cambiano nulla. Movimenti sempre fermi con `prefers-reduced-motion`.

Temi presenti:
- `compleanno` (3-5 ottobre): cappellino SVG sulla caricatura, coriandoli nella zona del titolo, età del sito nella frase `frase-eta`, melodia di "Tanti auguri a te" (pubblico dominio).
- `natale` (8 dicembre - 6 gennaio): cappello natalizio SVG sulla caricatura (largo come la testa); cristalli di neve a sei bracci nella zona del titolo e, più radi, su tutta la pagina; neve posata sul bordo alto delle card e del fumetto; tre brani di pubblico dominio in ciclo (Jingle Bells con strofa e ritornello, 1857; We Wish You a Merry Christmas, tradizionale inglese, con Good tidings; Tu scendi dalle stelle, XVIII secolo), in versione normale o rock con il tasto della chitarra accanto all'altoparlante (in versione rock Prof. T ha occhiali da sole e giubbotto di pelle, `data-stile="rock"` su `<html>`); frasi con data nel fumetto (tre per tutto il periodo, solstizio 20-22 dicembre, Keplero 28 dicembre - 6 gennaio, perielio 2-5 gennaio, auguri di Prof. T 23 dicembre - 6 gennaio).

Musica dei temi: la funzione `musica(brani, conRock)` di `temi.js` mette accanto alla caricatura un altoparlante, spento all'apertura (i browser non lasciano partire suoni senza un tocco). Al tocco suona i brani dell'elenco uno dopo l'altro, con `PAUSA` secondi (4) tra un brano e l'altro, poi ricomincia; un altro tocco ferma tutto, e la musica si ferma anche se si cambia scheda. Volume in `VOLUME`. Le melodie sono scritte nel codice nota per nota (`['G4', 0.75]` oppure, più compatto, `'G4:0.75 F#4:1'`: nome della nota con l'ottava e durata in unità, più `bpm`) e suonate con la Web Audio API con un timbro da carillon: niente file audio, solo melodie di pubblico dominio. Se `conRock` è vero e ogni brano ha `accordi` (`'G:4 C:2'`), `unita` (4 quarti, 8 ottavi), `misura`, `levare` e `bpmRock`, compare il tasto della versione rock: chitarra solista, power chord, basso e batteria sintetizzati, programmati 0,4 s in anticipo; `VOLUME` (0,045) e `VOLUME_ROCK` (0,7, perché il rock suoni forte come il carillon). Mentre suona, accanto all'altoparlante compaiono la nota e la sua frequenza (La4 = 440 Hz, ogni semitono moltiplica per la radice dodicesima di 2).

Per aggiungere un tema: una riga nel calendario `TEMI`, le decorazioni in una funzione di `temi.js` richiamata con il nome del tema, le regole in `temi.css` sotto `[data-tema="nome"]`, eventuali frasi con data nel fumetto con lo stesso periodo.

Anteprima: `index.html?data=MM-GG` (stesso parametro delle frasi) o `index.html?tema=nome`; `?anno=AAAA` fa calcolare l'età come in quell'anno (es. `?data=10-04&anno=2028` mostra "10 anni… in binario").

## Rigenerare le immagini
- `og_image.jpg`: da rifare se cambiano titolo, sottotitolo, firma o caricatura. Modificare `immagini/og_image/og_image.html` e lanciare `genera_og_image.py` (Chromium tramite Playwright; istruzioni nel commento iniziale dello script). Cambria e Calibri sono sostituiti da Caladea e Carlito, di uguali misure. Le anteprime già condivise restano in cache: per aggiornarle usare il Debugger di condivisione di Facebook ("Scrape again").
- `apple-touch-icon.png`: da rifare se cambia la favicon. Modificare `immagini/apple_touch_icon/apple_touch_icon.svg` e lanciare `genera_apple_touch_icon.py`.

## Dominio e pubblicazione
Il sito è pubblicato con GitHub Pages dal ramo `main` di questo repository, che deve restare pubblico (con il piano gratuito di GitHub un repository privato smette di pubblicare il sito).

DNS del dominio `scienzainmovimento.it` (pannello del registrar):
- quattro record A sul dominio principale: 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153;
- quattro record AAAA: 2606:50c0:8000::153, 2606:50c0:8001::153, 2606:50c0:8002::153, 2606:50c0:8003::153;
- CNAME `www` verso `darioterence.github.io`;
- TXT `_github-pages-challenge-darioterence` per la verifica del dominio su GitHub (non eliminare);
- due TXT sul dominio principale `google-site-verification=...` per Search Console, uno per ciascun proprietario verificato (non eliminare: togliendone uno, quell'account perde la verifica).

Posta (dal 6 nov 2026): il dominio non ha caselle; `prof.t@scienzainmovimento.it` è un inoltro gratuito di ImprovMX verso una casella Gmail dedicata (indirizzo nelle note private, non qui). Nel pannello Aruba, scheda "Record MX", sono attivi i Record MX personalizzati al posto di quelli Aruba:
- MX `@` verso `mx1.improvmx.com`, priorità 10;
- MX `@` verso `mx2.improvmx.com`, priorità 20;
- TXT `@` `v=spf1 include:spf.improvmx.com ~all` (SPF), accanto agli altri TXT.

Alias e inoltri si gestiscono su improvmx.com (account con la casella Gmail dedicata). Cambiare gli MX non tocca il sito; passare il dominio ad Aruba Hosting o SuperSite invece azzera i DNS e manda offline sia il sito sia la posta.

In GitHub: dominio verificato nelle impostazioni dell'account, dominio personalizzato nelle impostazioni Pages del repository, "Enforce HTTPS" attivo. `www` e il vecchio indirizzo github.io rimandano al dominio principale.

Se qualcosa non funziona:
- certificato HTTPS bloccato: rimuovere e riscrivere il dominio nelle impostazioni Pages riavvia l'emissione;
- per controllare i DNS senza la cache del router: `nslookup scienzainmovimento.it. 1.1.1.1`;
- per tornare all'indirizzo github.io: rimuovere il dominio dalle impostazioni Pages ed eliminare `CNAME`.

Se un giorno cambiasse il dominio, l'indirizzo va sostituito in `CNAME`, canonical, `og:url`, `og:image`, `sitemap.xml` e `robots.txt`.

## Statistiche e motori di ricerca
- GoatCounter (senza cookie, anonimo), codice `scienzainmovimento`; i conteggi per pagina sono nella tabella dei percorsi della dashboard. Per non contare le proprie visite: nella console del browser (F12), aprendo il sito su scienzainmovimento.it, `localStorage.skipgc = 't'` (una volta per browser e dispositivo), oppure si apre una volta https://scienzainmovimento.it/#toggle-goatcounter (riaprendolo il conteggio si riattiva). Dal 24 dic 2026 le anteprime (raw.githack.com, file locali) non si contano: `animazioni.js` e `temi.js` spengono GoatCounter su ogni indirizzo diverso da scienzainmovimento.it.
- Google Search Console: proprietà di tipo Dominio, con due proprietari verificati (l'account personale dell'autore e, dal 7 nov 2026, l'account Gmail dedicato al sito), ciascuno con il proprio TXT di verifica. Dopo aver aggiornato `sitemap.xml` si può reinviarla oppure lasciare che Google la rilegga. La richiesta di indicizzazione si fa una volta per pagina (pagina nuova o cambiata molto): ripeterla non serve.

## Crediti
La firma "Prof. T" (`firma.svg`) è ricavata dal font Nothing You Could Do di Kimberly Geswein, licenza SIL Open Font License 1.1.

Le animazioni 3D usano Three.js (licenza MIT). Le pagine pubblicate fino al 6 dic 2026 caricano la r128 da cdnjs. Dal 7 dic 2026 le pagine migrate (Il tegumento, L'apparato locomotore, L'apparato riproduttore, La stazione meteo, Batteri e virus, I moti della Terra e le stagioni e, dal 24 dic 2026, La sistematica dei viventi, La cellula, La divisione cellulare, Miscugli e soluzioni, Trasformazioni e reazioni, Acidi, basi e pH e Massa, peso e densità) caricano la r187 da `lib/three/three_r187.min.js` (un solo file, con RoomEnvironment, EffectComposer, RenderPass, GTAOPass e OutputPass dentro THREE; come è stato ottenuto in `lib/three/LEGGIMI.txt`) e il kit luce comune `lib/kit_luce.js` (ambiente da studio virtuale, tone mapping neutro, ombra morbida). Migrare una pagina vuol dire cambiare i due `<script src>`, sostituire `texture.encoding = THREE.sRGBEncoding` con `texture.colorSpace = THREE.SRGBColorSpace`, togliere `renderer.outputEncoding`, sostituire le luci con `KitLuce(R, scene, {...})` e `kit.ombre(scene)`, passare i materiali a MeshPhysicalMaterial dove serve e riprovare su PC, telefono e LIM (La cellula e La divisione cellulare condividono anche `biologia/cellula_kit.js`, materiali con rilievo calcolato nello shader: ogni opzione è spiegata in testa al file; Batteri e virus usa anche `biologia/batteri_kit.js`, forme di capsidi, spicole, fibre, DNA avvolto, frammenti irregolari, cellula vegetale tagliata e globulo rosso, e gli organuli di `biologia/organuli_3d.js` (condivisi con La cellula: una modifica va provata in tutte e due); le tre pagine di Chimica con il banco condividono `chimica/banco_kit.js`, vetro, liquidi, piastra, fiamme e vapore, mentre Atomi, molecole ed elementi resta su r128 e `chimica/molecole_3d.js` funziona con tutte e due le versioni; Massa, peso e densità usa `fisica/lago_kit.js`, acqua, sponde, materiali dei cubi e paesaggi. In queste pagine e in La Terra in movimento la risoluzione scende da sola a gradini se il dispositivo è lento) (le intensità delle luci in r187 sono in unità fisiche, circa pi greco volte quelle di r128).

La Terra in movimento usa dati di terzi: immagini NASA Blue Marble Next Generation (credito NASA Earth Observatory); rilievo NOAA ETOPO1; confini delle placche dal modello PB2002 di Bird (2003), nella versione di Hugo Ahlenius (licenza ODC-By); terremoti dal catalogo USGS; vulcani dal Global Volcanism Program della Smithsonian Institution (uso educativo non commerciale con citazione, un uso commerciale richiede il permesso); età dei fondali di Seton e altri (2020), EarthByte (Creative Commons Attribuzione); ricostruzione dei continenti dal modello di Müller e altri (2019), EarthByte (Creative Commons Attribuzione - Condividi allo stesso modo 4.0). Il file `scienze_della_terra/terra_in_movimento_pangea.js`, ricavato da quest'ultimo modello, è distribuito con la stessa licenza CC BY-SA 4.0, indicata in testa al file.

## Licenza
© 2026 Prof. T. Tutti i diritti riservati (vedi `LICENSE`). Le librerie, i font e i dati di terzi restano soggetti alle rispettive licenze (vedi Crediti). Eccezione, indicata anche in `LICENSE`: `scienze_della_terra/terra_in_movimento_pangea.js` è CC BY-SA 4.0.
