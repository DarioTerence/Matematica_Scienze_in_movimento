# La Matematica e le Scienze in Movimento

Animazioni didattiche interattive di matematica e scienze per la scuola secondaria di primo grado, a cura di Prof. T.

Sito: https://scienzainmovimento.it/

Questo file raccoglie le procedure tecniche del sito. Le opzioni di ogni file condiviso sono spiegate nei commenti in testa al file stesso.

**Indice:** [Contenuto](#contenuto) · [Aggiungere un'animazione](#aggiungere-unanimazione) · [Head](#head) · [Intestazione](#intestazione) · [Fondo pagina](#fondo-pagina) · [Comandi delle animazioni](#comandi-delle-animazioni) · [Modalità console](#modalità-console) · [Scena fissa](#scena-fissa) · [Avviso di preparazione](#avviso-di-preparazione) · [Three.js](#threejs) · [Nuova disciplina](#attivare-una-nuova-disciplina) · [Novità sulle card](#novità-sulle-card) · [Frasi della home](#frasi-della-home) · [Temi stagionali](#temi-stagionali-della-home) · [Immagini](#rigenerare-le-immagini) · [Dominio](#dominio-e-pubblicazione) · [Statistiche](#statistiche-e-motori-di-ricerca) · [Crediti](#crediti)

## Contenuto
Il sito è statico: HTML e CSS scritti a mano, nessun framework, nessuna build. Uniche eccezioni nelle pagine del sito: `frasi.js`, `temi.js`, il contatore GoatCounter e, in `chi_e_prof_t.html`, poche righe che compongono l'indirizzo email. Le animazioni hanno il loro JavaScript e non sono file autonomi: usano i file condivisi della radice.

| File o cartella | Che cosa contiene |
|---|---|
| `index.html`, `style.css` | home con le quattro aree e il fumetto delle frasi, stile condiviso |
| `chi_e_prof_t.html` | pagina Il progetto, aperta dalla caricatura della home |
| `frasi.js` | rotazione casuale delle frasi |
| `temi.js`, `temi.css` | temi stagionali della home e segnale NEW sulle card |
| `animazioni.css`, `animazioni.js` | comandi condivisi delle animazioni |
| `lib/` | Three.js r187 e `kit_luce.js`, luci e resa comuni |
| `modello/` | due pagine di partenza per le nuove animazioni, escluse da `robots.txt` |
| una cartella per disciplina | `index.html` con l'elenco e un file HTML per ogni animazione |
| `immagini/` | pose di Prof. T, texture, micrografie, sorgenti di `og_image.jpg` e `apple-touch-icon.png` |
| `firma.svg`, `favicon.svg`, `prof_t*.webp`, `bagliore.svg` | firma, icona, caricatura della home animata solo con CSS |
| `CNAME`, `sitemap.xml`, `robots.txt`, `LICENSE` | dominio (non rimuovere), motori di ricerca, licenza |

**File usati da più pagine.** Una modifica va provata in tutte.

| File | Pagine |
|---|---|
| `animazioni.css`, `animazioni.js` | tutte le animazioni |
| `lib/kit_luce.js` | quelle su r187, tranne I moti della Terra |
| `chimica/molecole_3d.js` | le quattro di Chimica |
| `chimica/banco_kit.js` | Miscugli, Trasformazioni, Acidi |
| `biologia/cellula_kit.js` | La cellula, La divisione cellulare, Batteri e virus |
| `biologia/organuli_3d.js` | La cellula, Batteri e virus |

**File di una sola pagina.** `biologia/modelli/` (Sistematica, un file per gruppo e i `.bin` caricati quando servono), `biologia/batteri_kit.js`, `fisica/lago_kit.js`, `anatomia/modelli/` (apparati locomotore, digerente e riproduttore, `enzimi.bin` per il digerente), `scienze_della_terra/terra_in_movimento_dati.js`, `terra_in_movimento_pangea.js` e `terremoto_3d.js` (scheda 04: la pagina resta su r128 e scarica la r187 solo aprendo quella scheda, in `carica3D`).

**Pagine di rimando.** `biologia/cellula_3D.html`, `osmosi_3D.html` e `cellula_osmosi_2D.html` portano a `cellula.html`: non cancellarle, i link sono già condivisi.

**Indirizzi brevi dei reel.** `keplero/`, `nascita/`, `cerchio/`, `centro-della-terra/` (primo episodio con Prof. T), `osmosi/` (secondo episodio), `galleggiare/` (terzo episodio, apre la scheda 02 con `#densita`), `polipo/` (quarto episodio, apre la scheda 02 sul polipo con `#polipo`), `luna/` (quinto episodio), `stagioni/`, `terra/`, `capodanno/` e `muscoli/` (apparato locomotore) contengono solo un `index.html` che porta all'animazione aggiungendo la campagna di GoatCounter (`utm_source=reel_...`). `gravidanza/` porta alla stessa pagina di `nascita/`, ma serve solo al post in un gruppo (`utm_source=insegnanti20_gennaio`). Sono fuori dalla sitemap e non si cancellano: gli indirizzi stanno nei post.

**Nomi** di file e cartelle: minuscolo, senza accenti, parole separate da underscore.

**Rilievi della Terra.** In `immagini/terra/` ogni blocco dei margini ha superficie NASA e rilievo NOAA. Nel rilievo la quota in metri è rosso · 256 + verde − 10000.

## Aggiungere un'animazione
1. Partire da `modello/modello_passi.html` (procedure a passi con esercizi numerici) o `modello/modello_scena.html` (scene da esplorare, con Opzioni e quiz).
2. Sostituire le parti in maiuscolo tra parentesi quadre, togliere la riga `robots noindex` e i blocchi tra "INIZIO FACOLTATIVO" e "FINE FACOLTATIVO" che non servono.
3. Copiare il file nella cartella della disciplina.
4. Aggiungere la card nell'`index.html` della disciplina e aggiornare la descrizione della card in home. Tutte e due con `data-new` (vedi [Novità sulle card](#novità-sulle-card)).
5. Aggiungere l'indirizzo in `sitemap.xml`, completo e senza barra finale.
6. Aggiungere una frase per il fumetto della home.
7. Controllare head, intestazione e fondo pagina con le sezioni qui sotto.
8. Provare in Chromium a 390 e 1100 px, poi su un telefono vero.

La card di una pagina con la modalità console prende la classe `con-console` e l'etichetta `<span class="etichetta-console">` (copiarla da una card esistente), solo nella pagina della disciplina. La numerazione di sezioni, card e linguette è automatica.

### Head
Dopo `<meta charset>`: `<meta name="author" content="Prof. T">` e il commento `<!-- © 2026 Prof. T. Tutti i diritti riservati. -->`.

`<title>`: "Titolo dell'animazione - Scienza in Movimento". Subito dopo, nell'ordine:
- `meta description`, una frase di massimo 160 caratteri sui contenuti reali, senza nomi di classi né di libri;
- `<link rel="canonical">` con l'indirizzo completo (barra finale solo per le discipline);
- Open Graph: `og:type` website, `og:site_name` Scienza in Movimento, `og:locale` it_IT, `og:title` uguale al title, `og:description` uguale alla description, `og:url` uguale al canonical, `og:image` `https://scienzainmovimento.it/og_image.jpg` con larghezza 1200, altezza 630 e alt "Prof. T - La Matematica e le Scienze in Movimento";
- `<meta name="twitter:card" content="summary_large_image">`;
- `<link rel="apple-touch-icon" href="../apple-touch-icon.png">`.

### Intestazione
Sopra, il nome della disciplina (classe `.eyebrow`, 13 px, maiuscolo) nel colore della disciplina di `style.css`. Sotto, il titolo in bianco, identico a quello della card. Poi, se serve, una riga descrittiva.

### Fondo pagina
Prima di `</body>`, dopo gli script, nell'ordine. I blocchi sono già nei modelli.
1. `<p class="di-cosa-parla">`: una o due frasi sugli argomenti.
2. `<p class="riga-fb">`: icone di Facebook (`link-fb`) e YouTube (`link-fb link-yt`), senza testo, in una riga propria fuori dalle Fonti. In home e nelle discipline stanno accanto al copyright.
3. Firma: link `class="firma-home"` verso la home con `../firma.svg`, e sotto "© 2026 Prof. T · " seguito dalla riga Fonti.
4. Bottone di ritorno `class="torna-sito"` verso l'`index.html` della disciplina, con il colore dell'area: numeri #6aa5ff, materia #ffb454, viventi #6fd08c, cosmo #b38cff.
5. Ultima riga, il contatore: `<script data-goatcounter="https://scienzainmovimento.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>`

**Riga Fonti,** obbligatoria in ogni animazione: `<details class="fonti"><summary>Fonti</summary><ul>…</ul></details>`. Una voce `<li>` per ogni dato numerico, fatto storico o citazione. Prima che cosa dice la pagina, senza due punti come punteggiatura, poi il link con `target="_blank" rel="noopener"`. L'ultima voce è sempre "Materiali" (Three.js se c'è il 3D, font della firma, texture e modelli di terzi). Esempio completo in `fisica/stati_materia.html`.

## Comandi delle animazioni
Nell'head, dopo il proprio `<style>`: `<link rel="stylesheet" href="../animazioni.css">`. Prima dello script della pagina: `<script src="../animazioni.js"></script>`. Sul body i due colori, area e disciplina, per esempio `<body style="--area:#6aa5ff;--disciplina:#9cc5ff">`.

Quattro livelli, con forma e posto fissi, dall'alto in basso:
1. **Schede:** `<nav class="schede">` con `<button class="scheda">` numerati. La scelta ha la classe `attiva`; dopo ogni ridisegno si chiama `centraScheda(nav)`.
2. **Modalità:** `<div class="modalita">`, per esempio Esplora e Allenati.
3. **Azioni:** `<div class="azioni">` con `<button class="azione">`. Uno solo è pieno (`azione primaria`), gli altri semplici, `azione link` o `azione icona`. Sopra, `passoHTML(i, n)`; per Esplora `azioniHTML(primo, ultimo, "Nuove frazioni")`.
4. **Opzioni:** `<details class="opzioni">` con interruttori `<button class="levetta" role="switch" aria-checked="true">`. Le scelte tra parti della scena sono `<button class="chip">` con il colore in `--chip` e la classe `attivo`. I comandi della vista hanno la classe `comando-scena`.

Al massimo tre azioni visibili insieme. Sugli schermi touch le risposte numeriche usano `tastierinaHTML({virgola, meno, verifica, idVerifica})` e `tastierinaCollega(pad, casella, {max, alVerifica, nuovoSeEsterno})`. Il Reattore dei numeri ha una tastiera propria.

### Modalità console
È lo schermo intero in stile controller, per le schede di scienze con una scena. Non va in matematica né in Allenati.
- Il blocco della scheda prende `data-intero` e un id. Dentro la scena, in alto a destra, un `<button class="comando-scena" id="…"></button>` vuoto: l'icona la mette lo script. Poi `schermoIntero(blocco, pulsante, alCambio)`, dove `alCambio` ridimensiona la scena.
- **Disposizione:** in verticale un pannello in basso, in orizzontale sempre due colonne con la scena in mezzo. Le regole sono nel kit `.con` di `animazioni.css` e la pagina non le riscrive:
  - `<div class="layout con" id="…" data-intero>` sul blocco, più `tempo` se c'è la barra e `play` se c'è Riproduci;
  - primo `<div>` con `.stage` (comandi della vista, uscita per prima) ed eventuale `.k-bar`;
  - `<aside>` con `.k-sx` (che cosa si guarda: Prof. T, modalità, mappe, valori) e `.k-dx` (i comandi: croce `.csel`, levette, Opzioni, `k-play`).
- Partenza pronta in `modello/modello_scena.html`, esempio completo in `anatomia/apparato_riproduttore.html`. Le pagine precedenti al 24 dic 2026 tengono regole locali.
- `solo-pagina` nasconde un elemento in console, `solo-intero` lo mostra solo lì.
- Lo script gestisce da solo pillola dorata al primo uso (localStorage `sim_console_usata`), invito quando si gira il telefono, uscita con Esc o gesto indietro, versione simulata su iPhone, margini per la tacca, evento `console-<pagina>` in GoatCounter.

### Scena fissa
Solo telefono in verticale (fino a 760 px): la scena resta ferma in alto mentre si scorre il testo.
- `scena-fissa-col` sulla colonna della scena, `class="stage scena-fissa"` sulla scena, `scena-fissa-bar` sulla barra subito sotto.
- Altezza nella variabile `--sf-h` (36vh, minimo 230 px). `sf-nat` lascia l'altezza naturale.
- In console si disattiva da sola. Struttura interna della Terra e Sistematica hanno regole locali.

### Avviso di preparazione
Ogni animazione ha, come prima riga del body, `<div class="preparo" role="status">Sto preparando l'animazione…</div>`. Compare solo se l'attesa supera un quarto di secondo, all'apertura e, nelle pagine 3D, toccando schede, chip e frecce.
- Con gli script `defer` che costruiscono la scena più tardi si aggiunge `data-scena` (Tegumento, Batteri e virus).
- Le pagine che caricano i modelli uno alla volta hanno anche un avviso nella scena, con le classi `preparo qui`.
- In Batteri e virus all'apertura si costruisce solo la scheda 01. Una scheda nuova va scritta come `FAI[n]=function(){…}`.

### Three.js
Convivono due versioni, tutte e due con licenza MIT:
- **r128** da cdnjs, nelle pagine non ancora migrate e in `modello_scena.html`;
- **r187** in copia locale, `lib/three/three_r187.min.js`, con dentro THREE anche RoomEnvironment, EffectComposer, RenderPass, GTAOPass e OutputPass (come è stato ottenuto in `lib/three/LEGGIMI.txt`).

Per migrare una pagina, una alla volta:
1. cambiare i due `<script src>` (`three_r187.min.js` e `kit_luce.js`);
2. sostituire `texture.encoding = THREE.sRGBEncoding` con `texture.colorSpace = THREE.SRGBColorSpace` e togliere `renderer.outputEncoding`;
3. sostituire le luci con `KitLuce(R, scene, {...})` e `kit.ombre(scene)`. Le intensità in r187 sono circa pi greco volte quelle di r128. Con i piani di sezione le ombre vanno spente;
4. passare a MeshPhysicalMaterial dove serve;
5. confrontare prima e dopo, poi riprovare su computer, telefono e smartboard.

## Attivare una nuova disciplina
1. In `index.html` sostituire la card spenta (`<div class="card fisica in-arrivo">`) con il link (`<a class="card fisica" href="fisica/">`) e scrivere la descrizione.
2. Creare `<disciplina>/index.html` copiando una disciplina esistente. Cambiare classe di colore, titolo, description, canonical e Open Graph. Restano favicon, `../temi.css` e `../temi.js` dopo `style.css`, footer, bottone di ritorno e contatore.
3. Aggiungere la pagina a `sitemap.xml`, con barra finale.
4. Valutare se aggiornare la description della home.

## Novità sulle card
La card di una pagina nuova e quella della sua disciplina in home portano `data-new="AAAA-MM-GG"` con la **data di pubblicazione su main**. Per 7 giorni (`GIORNI` in `temi.js`) nel titolo compare una scintilla con "NEW", poi sparisce da sola e l'attributo si può lasciare.
- Se la disciplina ha già un NEW, si aggiorna la data.
- Non si usa per le pagine ampliate, solo per quelle nuove.
- Usa la data del dispositivo. Per provarlo si cambia la data, oppure si controlla in Chromium che `.nuovo` ci sia o no.

## Frasi della home
Un elenco `<ul class="frasi">` in `index.html`:

`<li class="CLASSE_DISCIPLINA"><p class="frase">TESTO</p><p class="fonte"><span class="disc">Disciplina</span> · Fonte</p></li>`

- Massimo circa 150 caratteri. Un solo `<li>` ha la classe `attiva`, la frase visibile senza JavaScript.
- Citazioni con autore solo se verificabili, con la fonte e l'indicazione di parafrasi o traduzione.
- **Frasi con data:** `data-dal="MM-GG"` e `data-al="MM-GG"`, estremi compresi, anche a cavallo di Capodanno. Compaiono solo in quei giorni, ogni anno, e per prime. Nel testo la data dell'evento, mai gli anni trascorsi. Mai la classe `attiva`. Se il giorno cade nel fine settimana, allargare a un giorno di scuola.
- La frase di compleanno (`frase-eta`) è un segnaposto: il testo vero lo scrive `temi.js`.
- La classe `informatica` è un grigio neutro, perché l'informatica non ha una disciplina.

## Temi stagionali della home
`temi.js` legge il calendario `TEMI` in cima al file e, se la data del dispositivo cade in un periodo, scrive `data-tema="nome"` su `<html>`. Le regole di `temi.css` cominciano tutte con `[data-tema="nome"]`, quindi negli altri giorni non cambia nulla. Movimenti fermi con `prefers-reduced-motion`. Le discipline caricano i due file solo per la neve di Natale, le animazioni non li caricano.

| Tema | Periodo | Contenuto |
|---|---|---|
| `compleanno` | 3-5 ottobre | cappellino, coriandoli, età del sito in binario, base dieci e numeri romani, "Tanti auguri a te" |
| `natale` | 8 dicembre - 6 gennaio | cappello, cristalli di neve, neve posata sulle card, tre brani in versione carillon o rock, frasi con data |

**Aggiungere un tema:** una riga in `TEMI`, una funzione per le decorazioni in `temi.js`, le regole in `temi.css`, eventuali frasi con data nello stesso periodo.

**Musica:** `musica(brani, conRock)` mette un altoparlante accanto alla caricatura, spento all'apertura. Le melodie, solo di pubblico dominio, sono scritte nota per nota (`'G4:0.75 F#4:1'`, nome con ottava e durata, più `bpm`) e suonate con la Web Audio API, senza file audio.
- Per la versione rock ogni brano ha `accordi`, `unita` (4 quarti, 8 ottavi), `misura`, `levare` e `bpmRock`.
- Costanti `PAUSA` (4 secondi tra i brani), `VOLUME` (0,045) e `VOLUME_ROCK` (0,7, perché i due stili suonino ugualmente forti).

**Anteprima:** `index.html?data=MM-GG` per tema e frasi, `?tema=nome` solo per il tema, `?anno=AAAA` per l'età del sito.

## Rigenerare le immagini
- `og_image.jpg`: modificare `immagini/og_image/og_image.html` e lanciare `genera_og_image.py` (istruzioni nel file). Le anteprime già condivise si aggiornano con il Debugger di condivisione di Facebook.
- `apple-touch-icon.png`: modificare `immagini/apple_touch_icon/apple_touch_icon.svg` e lanciare `genera_apple_touch_icon.py`.

## Dominio e pubblicazione
GitHub Pages pubblica il ramo `main` di questo repository, che deve restare pubblico: con il piano gratuito un repository privato smette di pubblicare il sito.

DNS di `scienzainmovimento.it` (pannello Aruba):

| Tipo | Nome | Valore |
|---|---|---|
| A | dominio principale | 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153 |
| AAAA | dominio principale | 2606:50c0:8000::153, 2606:50c0:8001::153, 2606:50c0:8002::153, 2606:50c0:8003::153 |
| CNAME | `www` | `darioterence.github.io` |
| TXT | `_github-pages-challenge-darioterence` | verifica del dominio su GitHub, non eliminare |
| TXT | dominio principale | due `google-site-verification=…`, uno per proprietario di Search Console, non eliminare |
| MX | `@` | `mx1.improvmx.com` priorità 10, `mx2.improvmx.com` priorità 20 (Record MX personalizzati attivi) |
| TXT | `@` | `v=spf1 include:spf.improvmx.com ~all` |

- **Posta:** il dominio non ha caselle. `prof.t@scienzainmovimento.it` è un inoltro gratuito di ImprovMX, gestito su improvmx.com.
- **Attenzione:** passare il dominio ad Aruba Hosting o SuperSite azzera i DNS e manda offline sito e posta.
- **In GitHub:** dominio verificato nell'account, dominio personalizzato nelle impostazioni Pages, "Enforce HTTPS" attivo.

Se qualcosa non funziona:
- certificato HTTPS bloccato: togliere e riscrivere il dominio nelle impostazioni Pages;
- DNS senza la cache del router: `nslookup scienzainmovimento.it. 1.1.1.1`;
- tornare all'indirizzo github.io: togliere il dominio dalle impostazioni Pages ed eliminare `CNAME`.

Se cambia il dominio si aggiornano `CNAME`, canonical, `og:url`, `og:image`, `sitemap.xml` e `robots.txt`.

## Statistiche e motori di ricerca
- **GoatCounter:** anonimo, senza cookie, codice `scienzainmovimento`. Per non contare le proprie visite si apre una volta https://scienzainmovimento.it/#toggle-goatcounter su ogni browser e dispositivo (riaprendolo il conteggio torna attivo). Le anteprime fuori dal dominio non si contano.
- **Search Console:** proprietà di tipo Dominio con due proprietari, ciascuno con il proprio TXT. Dopo una pubblicazione si reinvia `sitemap.xml`. La richiesta di indicizzazione si fa una volta per pagina.

## Crediti
- **Firma** (`firma.svg`): dal font Nothing You Could Do di Kimberly Geswein, SIL Open Font License 1.1.
- **Three.js:** licenza MIT.
- **Modelli di Anatomia,** modificati: BodyParts3D, © The Database Center for Life Science, CC BY 4.0; Human Reference Atlas, CC BY 4.0; Carnegie Human Embryo di kbrowne (NIH 3D), CC BY; MakeHuman, CC0.
- **Enzimi dell'apparato digerente:** superfici calcolate dalle strutture 1SMD, 4PEP, 2PTN, 1LPB, 2QLY e 4FYQ del RCSB Protein Data Bank, CC0.
- **Micrografie della pelle:** Kilbad, Wikimedia Commons, pubblico dominio.
- **Texture del terreno** (`immagini/texture/`): ambientCG, CC0.
- **La Terra in movimento:**
  - immagini NASA Blue Marble Next Generation (NASA Earth Observatory), rilievo NOAA ETOPO1;
  - confini delle placche dal modello PB2002 di Bird (2003), versione di Hugo Ahlenius, ODC-By;
  - terremoti dal catalogo USGS;
  - vulcani dal Global Volcanism Program della Smithsonian Institution, uso educativo non commerciale con citazione (un uso commerciale richiede il permesso);
  - età dei fondali di Seton e altri (2020), EarthByte, Creative Commons Attribuzione;
  - continenti dal modello di Müller e altri (2019), EarthByte, CC BY-SA 4.0. Il file `terra_in_movimento_pangea.js`, che ne deriva, ha la stessa licenza.

Le fonti dei dati di ogni pagina sono nella riga Fonti in fondo alla pagina.

## Licenza
© 2026 Prof. T. Tutti i diritti riservati (vedi `LICENSE`). Librerie, font e dati di terzi restano soggetti alle rispettive licenze. Eccezione: `scienze_della_terra/terra_in_movimento_pangea.js` è CC BY-SA 4.0.
