---
title: La Social Network Analysis (SNA)
order: 2
---

La **Social Network Analysis** (SNA), o **analisi delle reti sociali**, è un
insieme di teorie e metodi per studiare le relazioni tra persone, gruppi o
organizzazioni. Il suo punto di partenza è semplice: analizzare **chi è in
relazione con chi** e come queste relazioni si organizzano.

Gli studi più comuni descrivono le persone attraverso i loro **attributi**: età,
genere, risultati, opinioni. La SNA aggiunge un altro tipo di dato, quello
**relazionale**, che non appartiene a una persona ma a una coppia. «Anna sceglie
Bea» non è una caratteristica di Anna né di Bea: è un legame tra le due. Da
legami di questo tipo emerge una struttura che nessun attributo individuale
mostra.

## 1 Le origini

La SNA si è sviluppata dall'incontro di più tradizioni di ricerca. La
**sociometria** di Jacob L. Moreno, presentata nella pagina _La Sociometria di
Moreno_, ne è una delle radici più dirette: con il sociogramma, Moreno rende
visibile la struttura dei legami di un gruppo.

Negli stessi decenni la **teoria dei grafi** offriva il linguaggio matematico
per descrivere punti e linee, e la **psicologia sociale** studiava come le
relazioni tra persone tendano all'equilibrio (Fritz Heider, poi Dorwin Cartwright
e Frank Harary). In **antropologia** la scuola di Manchester usa il termine
_rete sociale_ per descrivere relazioni che attraversano i confini dei gruppi
formali: John Barnes nel 1954, studiando una comunità di pescatori norvegesi, ed
Elizabeth Bott, studiando le famiglie londinesi. Dagli anni Sessanta e Settanta,
il gruppo di Harrison White a Harvard e studi come quello di Mark Granovetter
sulla «forza dei legami deboli» consolidano la SNA come campo autonomo, con
misure formalizzate come quelle di centralità proposte da Linton Freeman.

Oggi la SNA si applica in contesti molto diversi: organizzazioni e lavoro,
scuola, diffusione di informazioni e malattie, comunità online, relazioni tra
imprese o istituzioni. Non coincide quindi con la sociometria, ma ne conserva
l'impianto e permette di analizzare anche i dati raccolti attraverso un
questionario sociometrico: è ciò che fa AB-Gram.

## 2 Nodi, legami e direzione

Una rete è costituita da due elementi:

- i **nodi** (o attori), cioè le persone, i gruppi o le organizzazioni che ne
  fanno parte;
- i **legami**, cioè le connessioni tra i nodi: per esempio una scelta, una
  collaborazione o uno scambio di informazioni.

Quando il legame va da un attore a un altro, la rete si dice **orientata** e i
legami si chiamano **archi**. Per esempio, se Anna sceglie Bea come compagna di
lavoro, si disegna una freccia da Anna verso Bea. Questo non implica che Bea
scelga Anna: se lo fa, si aggiunge una seconda freccia, nella direzione opposta.
Si ha così una **scelta reciproca**, all'interno di una rete che resta orientata.

In una rete **non orientata**, invece, il legame non distingue una direzione e
si chiama **spigolo** (o lato): per esempio, una collaborazione tra Anna e Bea
può essere rappresentata da un'unica linea senza frecce, se interessa soltanto
sapere che collaborano.

**In questa documentazione ci occupiamo soprattutto di reti orientate.** Le
scelte e i rifiuti raccolti con un questionario sociometrico sono per natura
orientati: chi sceglie e chi è scelto non sono la stessa cosa, e una scelta può
non essere ricambiata. Molte nozioni presentate di seguito valgono anche per le
reti non orientate, ma le definizioni e gli esempi assumono sempre che i legami
abbiano una direzione.

Una rete orientata si può rappresentare anche come **matrice di adiacenza**,
come nell'esempio della pagina _La Sociometria di Moreno_ (sezione 3.1): le righe
registrano i legami emessi, le colonne quelli ricevuti. Poiché un legame da Anna
a Bea non implica il legame inverso, la matrice di una rete orientata in genere
non è simmetrica. È su questa forma, più che sul disegno, che si calcolano le
metriche.

## 3 Tipi di rete

Oltre alla distinzione tra orientate e non orientate, le reti si differenziano
per altri aspetti che cambiano il modo di analizzarle:

- **Binarie o pesate.** In una rete binaria il legame c'è o non c'è. In una rete
  pesata ha un valore: un ordine di preferenza, una frequenza, un'intensità.
- **Con un solo tipo di legame o con più tipi.** Scelte e rifiuti sono due
  relazioni diverse tra gli stessi attori: una positiva, una negativa. Le reti
  che distinguono legami positivi e negativi si dicono **segnate**; quelle che
  ne affiancano tipi diversi si dicono **multiplex**.
- **Complete o egocentrate.** Una rete completa rileva i legami tra tutti i
  membri di un gruppo definito, come una classe. Una rete egocentrata parte da
  una persona e rileva i suoi contatti, e a volte i legami tra loro.
- **A una o due modalità.** Di solito i nodi sono tutti dello stesso tipo
  (persone legate a persone). Nelle reti a due modalità i legami uniscono nodi
  di tipo diverso, per esempio persone e attività a cui partecipano.

Il questionario sociometrico produce reti **complete, orientate, a una
modalità**, con legami positivi e negativi.

## 4 Livelli di lettura

La SNA non si limita a disegnare una mappa: offre metriche per descriverne la
struttura. La stessa rete si può leggere a livelli diversi, che non si
sostituiscono: il singolo nodo, la coppia, la terna, i sottogruppi, la rete nel
suo insieme.

I due estremi mostrano bene perché servono tutti. **Dal punto di vista del
gruppo** l'unità di analisi è la rete intera, e la domanda riguarda la sua
forma: quanto è fitta, se tutti possono raggiungersi, se le posizioni si
somigliano. Queste proprietà non appartengono a un membro. Una rete può essere
spezzata in parti che non comunicano anche se ogni persona ha almeno un legame:
nessun nodo, da solo, mostra quella frattura.

**Dal punto di vista del nodo** l'unità è ciascun attore, e la domanda riguarda
la posizione che occupa. Due attori con lo stesso numero di legami possono stare
in posti diversi: uno dentro un sottogruppo fitto, l'altro come unico ponte tra
parti altrimenti separate. La mappa vista dall'insieme può rendere simili queste
posizioni; la lettura del nodo le distingue.

Le letture si correggono a vicenda. Sapere che la rete è centralizzata non dice
chi sta al centro, né se quel centro è un ponte o un nucleo di persone già
legate tra loro. Sapere che una persona è centrale non dice in quale rete si
trova. Una stella, in cui un attore è collegato a tutti e gli altri non lo sono
tra loro, e un gruppo in cui molti occupano posizioni simili possono assegnare
lo stesso punteggio a qualcuno, con significati diversi.

### 4.1 Il nodo: grado, centralità, posizione

Le metriche individuali descrivono una posizione, non un tratto della persona.

In una rete orientata la misura più semplice si sdoppia:

- il **grado in entrata** (_in-degree_) conta i legami ricevuti: quante volte
  un attore è scelto;
- il **grado in uscita** (_out-degree_) conta i legami emessi: quante scelte
  fa.

Le due misure rispondono a domande diverse. Il grado in entrata dice quanto un
attore è cercato dagli altri e corrisponde, nella rete delle scelte, al numero
di scelte ricevute degli indici sociometrici. Il grado in uscita dice quanto un
attore si rivolge agli altri, e dipende molto dalle regole del questionario
(pagina _La Sociometria di Moreno_, sezione 2.2). Un attore che non riceve legami e non ne emette è un **isolato**;
uno che ne emette ma non ne riceve è isolato soltanto in entrata, e la
differenza conta.

Le metriche di **centralità** mettono in evidenza aspetti diversi. Ad esempio:

- la **centralità di grado** guarda ai legami diretti;
- la **centralità di vicinanza** (_closeness_) guarda a quanti passaggi servono
  per raggiungere gli altri;
- la **centralità di intermediazione** (_betweenness_) guarda a quanto spesso un
  attore si trova sui percorsi più brevi tra altri due, e quindi tiene insieme
  parti diverse della rete;
- la **centralità di PageRank** e le misure simili tengono conto sia di quanti
  legami si ricevono sia di quanto sono centrali coloro da cui provengono.

In una rete orientata anche queste misure dipendono dalla direzione: raggiungere
gli altri non equivale a essere raggiunti.

Non esiste quindi un'unica centralità, né una metrica che stabilisca il **valore
di una persona**. Lo stesso punteggio può corrispondere a posizioni diverse, e
lo stesso posto ha un significato diverso a seconda del legame osservato: essere
centrali nella rete delle scelte non equivale a esserlo in quella dei rifiuti.

Infine, la SNA definisce in modo preciso l'idea di «stessa posizione». Due
attori sono **strutturalmente equivalenti** quando hanno gli stessi legami con
gli stessi altri, anche se non sono legati tra loro. Questo permette di
riconoscere ruoli simili senza guardare a chi conosce chi direttamente.

### 4.2 La coppia: reciprocità

Considerando una sola rete, per esempio quella delle scelte, ogni coppia di
attori (una **diade**) può trovarsi in uno di tre stati: **reciproca** (ciascuno
sceglie l'altro), **asimmetrica** (solo uno sceglie l'altro) o **nulla**
(nessuno dei due sceglie l'altro). Quando si considerano insieme scelte e
rifiuti, le combinazioni si moltiplicano, come mostrano le configurazioni di
coppia descritte nella pagina _Tipi di legami_.

La proporzione di legami ricambiati, la **reciprocità**, è una delle misure più
informative in sociometria. Una rete in cui molte scelte restano senza risposta
ha una struttura diversa da una con lo stesso numero di legami, quasi tutti
ricambiati, anche se la densità è identica.

### 4.3 La terna: transitività

Il passo successivo sono le terne di attori (**triadi**). In una rete orientata
una triade può assumere sedici configurazioni diverse, e contarle (il
_censimento triadico_) descrive come i legami si combinano oltre la coppia.

La più studiata è la **transitività**: se A sceglie B e B sceglie C, A sceglie
anche C? Le reti di legami positivi tendono a chiudersi in triangoli di questo
tipo più spesso di quanto accadrebbe per caso. Altre configurazioni, come la
catena aperta (A→B→C senza legame tra A e C) o il ciclo (A→B→C→A), dicono cose
diverse sulla struttura e sulla gerarchia del gruppo.

### 4.4 I sottogruppi

Tra il nodo e la rete intera ci sono i **sottogruppi**. Alcuni si definiscono in
base alla raggiungibilità: una **componente** è una parte della rete i cui
membri sono collegati tra loro e separati dal resto. Altri si definiscono in
base alla coesione: una **cricca** è un insieme di attori tutti legati tra loro.
Esistono anche metodi meno rigidi, che individuano gruppi più legati
all'interno che verso l'esterno.

Nelle reti orientate la raggiungibilità ha due versioni. Una componente è
**debolmente connessa** se i suoi membri sono collegati ignorando la direzione
delle frecce, **fortemente connessa** se ciascuno può raggiungere ogni altro
seguendo le frecce. Una classe può essere un unico pezzo nel primo senso e
dividersi in più parti nel secondo.

### 4.5 La rete: le metriche di gruppo

Le metriche di gruppo descrivono la forma della rete, non le persone. Non si
riducono a un'unica misura, né alla densità o alla centralizzazione: famiglie
diverse rispondono a domande diverse, e nessuna riassume le altre.

A titolo di esempio, la **densità** confronta i legami osservati con quelli
possibili e dice quanto la rete è fitta. In una rete orientata di _n_ attori i
legami possibili sono _n_(_n_ − 1), perché ogni coppia ne ammette due, uno per
direzione.

La densità non dice se gli attori si raggiungono. A questo guardano le metriche
di raggiungibilità e di distanza: se la rete è un unico pezzo o è spezzata in
parti che non comunicano, e quanti passaggi servono per andare da un attore
all'altro. In una rete orientata la distanza da A a B può essere diversa da
quella da B a A, o uno dei due percorsi può non esistere. Una rete rada può
essere tutta raggiungibile; una rete connessa può comunque tenere gli attori
lontani.

La **centralizzazione** riguarda quanto le posizioni si discostano l'una
dall'altra. È alta quando pochi attori concentrano i legami o i percorsi, bassa
quando le posizioni si somigliano. Non dice quanto è centrale un attore tipico:
è una proprietà della distribuzione.

La **chiusura**, misurata per esempio con la transitività, riguarda la tendenza
dei legami a formare triangoli e sottogruppi piuttosto che catene aperte. Due
reti con la stessa densità possono chiudersi in modi molto diversi. Anche la
**reciprocità**, calcolata sull'intera rete, è una metrica di gruppo.

Nessuna di queste metriche, da sola, qualifica il gruppo. Il significato di
ciascuna dipende anche dal tipo di legame osservato e dal modo in cui i dati
sono stati raccolti.

La definizione e il significato di ciascuna metrica calcolata da AB-Gram sono
illustrati nelle sezioni dedicate della documentazione.

## 5 Legami positivi e legami negativi

Le reti delle scelte e dei rifiuti non si leggono allo stesso modo. I legami
positivi tendono a collegare tra loro più persone: se A sceglie B e B sceglie C,
è plausibile che A scelga anche C, e così si formano catene, sottogruppi e
circuiti di relazioni.

Per i legami negativi il discorso è diverso. La **teoria dell'equilibrio
strutturale** (Heider, Cartwright e Harary) prevede che le relazioni tendano a
configurazioni coerenti, come «il nemico del mio nemico è mio amico». Le
ricerche empiriche, però, confermano questa tendenza molto meno per i legami
negativi che per quelli positivi. In pratica, se A rifiuta B e B rifiuta C, non
possiamo dedurre in modo affidabile nulla del rapporto tra A e C. Un rifiuto
resta spesso un fatto circoscritto alla coppia, e le metriche che descrivono
percorsi, vicinanza o coesione sono quindi più difficili da interpretare sulla
rete dei rifiuti.

Per questo conviene analizzare le due reti separatamente e leggere con
particolare cautela gli indicatori calcolati sui rifiuti.
