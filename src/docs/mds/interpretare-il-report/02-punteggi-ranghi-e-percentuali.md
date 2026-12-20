---
title: Tipi di punteggi
order: 2
---

Il report non usa un unico tipo di numero. Prima di leggere una pagina conviene
distinguere punteggio grezzo, rango e percentuale: i tre non si sommano e non si
confrontano tra loro.

- **Punteggio grezzo** — il valore della metrica prima di presentarlo come rango
  o come percentuale. Può essere un conteggio (membri, scelte, rifiuti,
  strutture), un indice intero oppure un decimale. Alcuni indici interi possono
  essere negativi, per esempio il bilancio tra scelte e rifiuti ricevuti.
- **Rango** — la posizione del membro nella classifica del gruppo per quella
  metrica. Nel riquadro il rango sta accanto al rango massimo: si legge «1 su
  10», non come una frazione del punteggio. Di norma il valore più alto riceve
  il rango 1. Fanno eccezione la distanza dai nodi centrali (PC) e il vincolo
  di Burt (CT): lì il rango 1 spetta al valore più basso. A pari merito i membri condividono il rango e la
  posizione successiva non salta: dopo due primi arriva il secondo, non il
  terzo. Il **rango massimo** è il numero di valori distinti e definiti nel
  gruppo, non il numero di membri.
- **Percentuale** — una quota riportata su 100. Serve per gli indici di rete
  compresi tra 0 e 1 e per le quote di legami sociometrici o di strutture. Non
  è un rango e non si somma ai conteggi.

Decimali e percentuali sono arrotondati per la lettura. Il rango usa gli stessi
valori mostrati: due punteggi che nel report coincidono occupano la stessa
posizione.

Il trattino **—** non è uno zero. Compare quando la metrica, per quel membro o
per quel gruppo, non è definita e quindi non riceve neppure un rango.

## 1 Copertina

Non contiene punteggi. Riporta il titolo e le note di avviso: la riservatezza e
i limiti interpretativi del report.

## 2 Elenco dei membri

Elenca i membri con identificativo e nome. Gli identificativi non sono
punteggi: servono a riconoscere ogni membro nelle pagine successive.

## 3 Scelte e rifiuti espressi

Per ogni membro mostra gli identificativi delle persone scelte (preceduti da
`+`) e di quelle rifiutate (preceduti da `-`), nell’ordine in cui le preferenze
sono state registrate. È l’elenco grezzo da cui derivano tutte le metriche: qui
non ci sono punteggi calcolati.

Il riempimento colorato indica una preferenza reciproca; il bordo senza
riempimento indica una preferenza a senso unico. Né l’uno né l’altro sono un
punteggio.

## 4 Scelte e rifiuti ricevuti

Per ogni membro mostra chi lo ha scelto (`+`) e chi lo ha rifiutato (`-`),
nell’ordine dell’elenco dei membri, non nell’ordine in cui è stato nominato.
È la stessa informazione della pagina precedente, letta in entrata. Anche qui
non ci sono punteggi calcolati. Riempimento e bordo hanno lo stesso significato.

## 5 Rete delle scelte e rete dei rifiuti

Ogni pagina mostra il grafico di rete e una tabella di **metriche di gruppo**.
La rete dei rifiuti compare solo se almeno un membro ha espresso un rifiuto.

La prima riga è un conteggio triplo, nell’ordine:

- numero di membri nel gruppo;
- totale delle scelte, o dei rifiuti, effettuate;
- numero di **coppie** reciproche. Due nomine ricambiate formano una coppia:
  non si contano le due frecce separatamente.

Seguono i legami uscenti e quelli entranti, ciascuno con minimo, primo
quartile, mediana, terzo quartile e massimo. Minimo e massimo sono conteggi;
quartile e mediana sono arrotondati.

Le ultime righe sono **percentuali**, nell’ordine in cui compaiono:

- densità della rete;
- frammentazione della rete;
- efficienza globale della rete;
- centralizzazione della rete;
- transitività della rete;
- reciprocità della rete.

Fa eccezione alla regola del trattino l’efficienza globale: con meno di due
membri non è definita, ma la barra compare a zero. Le altre percentuali di
questa tabella restano quote di rete, non ranghi.

## 6 Tipi di legami sociometrici

Classifica i legami in sei tipi, raggruppati in tre fasce: positivi,
potenzialmente problematici e problematici. Per ogni tipo e per ogni fascia il
numero è un **conteggio delle voci elencate**, non un rango e non una
percentuale.

T1, T4 e T5 elencano una voce per coppia. T5 è sempre orientata da chi sceglie
verso chi rifiuta. T2, T3 e T6 elencano una voce per direzione. Una stessa
coppia può comparire in più tipi, se sono presenti sia scelte sia rifiuti: i
totali di fascia sommano quelle voci e non contano coppie uniche.

Il significato di ciascun tipo è spiegato nella pagina dedicata ai legami
sociometrici.

## 7 Strutture interne alla rete delle scelte

Per ogni categoria mostra il **numero di strutture individuate**: un conteggio,
non una percentuale e non un rango. Le categorie di questa pagina sono, in
ordine: clique (CLQ), componenti debolmente connesse (WCC), componenti
fortemente connesse (SCC), componenti fortemente connesse e reciproche (SCM),
comunità di Louvain (LVN), comunità di Leiden (LDN), strutture quasi chiuse
(QCS), strutture chiuse (CS) e diadi chiuse (CD).

Louvain e Leiden riportano accanto al nome anche la modularità (Q). È un indice
decimale della partizione, non il numero di comunità. Se non è definito,
compare il trattino.

## 8 Pagine individuali dei membri

È la pagina che combina tutti e tre i tipi di valori. Si divide in cinque
blocchi.

### 8.1 Grafico ego

Mostra i legami sociometrici del membro, con lui al centro. Non contiene
punteggi: la lettura del grafico è nella pagina dedicata ai grafici.

### 8.2 Metriche

Le prime due righe sono i dodici **indici di Moreno**: GP, GR, RP, RR, MP, MR,
poi IM, BL, EI, OR, AI, II. Seguono le **metriche SNA** della rete delle
scelte: DG, PK, HA, HU, BT e CL nella terza riga; BD, BC, LC, CT, CN e PC
nella quarta. In ogni riquadro:

- il **punteggio grezzo** è intero per gli indici di Moreno e per CN; per le
  altre metriche SNA è un decimale arrotondato;
- accanto compaiono il **rango** e, più piccolo, il **rango massimo**.

Per esempio, `GP` con punteggio 10 e rango 1 su 10 significa che il membro ha
espresso 10 scelte e occupa la prima delle posizioni distinte del gruppo. Se
tutti avessero lo stesso punteggio, rango e rango massimo sarebbero entrambi 1.

Un rango basso non significa «valore migliore». Per i rifiuti ricevuti (RR) il
rango 1 spetta a chi ne ha ricevuti di più. Lo stesso vale per ogni metrica
tranne PC e CT: anche un indice negativo si ordina dal valore algebricamente
più alto. Un bilancio di −1 precede un bilancio di −4. Per PC e CT vale il
contrario: una distanza minore, e un vincolo minore, precedono.

Il trattino al posto del valore e del rango non è zero e non occupa una
posizione in classifica. Succede quando la metrica non è definita:

- LC, se il membro ha meno di due vicini distinti;
- CT, se il membro non ha alcun vicino distinto;
- HA e HU, se la rete delle scelte non ha legami o se l’algoritmo HITS non
  converge;
- PC, se dal membro non si raggiunge nessun nodo centrale seguendo le scelte;
- tutte le metriche SNA del riquadro, se il gruppo ha meno di due membri.

In questi casi il rango massimo conta solo i valori definiti: può essere
inferiore al numero di membri anche senza pari merito.

### 8.3 Legami sociometrici

Mostra i sei tipi T1–T6. Per ciascuno ci sono due numeri:

- il **conteggio**: quanti legami di quel tipo sono attribuiti al membro;
- la **percentuale**: la quota di quel conteggio sul totale dei conteggi
  attribuiti al membro, arrotondata.

T1, T4 e T5 attribuiscono la coppia a entrambi i membri. T2, T3 e T6 la
attribuiscono solo a chi ha espresso la preferenza. Una coppia presente in due
tipi entra in entrambi i conteggi, quindi anche nel totale su cui si calcola la
percentuale. Non è la quota di coppie distinte.

Se il membro ha almeno un legame attribuito, le sei percentuali si riferiscono
allo stesso totale. Se non ne ha nessuno, ogni quota è zero.

### 8.4 Strutture interne

Mostra, per la rete delle scelte, undici categorie: DYA (diadi asimmetriche),
DYS (diadi simmetriche), CLQ, WCC, SCC, SCM, LVN, LDN, QCS, CS e CD. DYA e DYS
non compaiono nella pagina di gruppo del §7.

Per ogni categoria ci sono due numeri:

- il **conteggio**: quante strutture di quel tipo contengono il membro;
- la **percentuale**: quel conteggio diviso per il numero di strutture di quel
  tipo nell’intero gruppo, arrotondato. Non è la quota delle strutture del
  membro.

Una struttura con più membri alza il conteggio di ciascuno. Per questo le
percentuali della stessa categoria, sommate fra i membri, possono superare 100.
Se la categoria è vuota, conteggio e percentuale sono zero, non un trattino.

### 8.5 Status sociometrico

Traduce l’indice `ss` in un’etichetta (per esempio «Popolare» o «Rifiutato»)
con una breve descrizione. È una categoria, non un punteggio: non ha rango né
percentuale. Il codice numerico interno, da 0 a 8, identifica la categoria e
non va letto come voto o come gravità.

Accanto all’etichetta compaiono due **punteggi grezzi**, il **bonus** (`BNS`) e
il **malus** (`MLS`): interi che pesano scelte e rifiuti ricevuti secondo
l’ordine di nomina. Essere indicati per primi pesa di più. Nel report non hanno
rango né percentuale.

Servono a distinguere due membri con la **stessa** etichetta. A parità di
status, un bonus più alto o un malus più basso descrive un diverso peso delle
nomine ricevute, non un valore personale né una misura di benessere. L’ordine è
interpretabile come priorità solo se la consegna lo prevede. Calcolo e
significato sono nella pagina sullo status sociometrico.

## 9 Sintesi

Per ogni membro riunisce identificativo, nome, bonus e malus, status
sociometrico e segnalazioni di centralità.

`BNS/MLS` è la coppia dei due punteggi grezzi, separati da una barra. Quella
barra non è un rango e i due numeri non vanno sommati.

I puntini riguardano solo otto metriche della rete delle scelte: DG, PK, HA,
HU, BT, CL, BD e BC. Non compaiono gli indici di Moreno, né LC, CT, CN e PC. Il
puntino colorato con anello è il rango 1; quello colorato senza anello è il
rango 2 o 3; quello grigio indica che il membro non è fra i primi tre. Se più
membri condividono il rango 1, l’anello compare per ciascuno.

Un punteggio non definito — per esempio HA o HU quando non sono disponibili —
compare anch’esso come puntino grigio. Il grigio da solo non dice se il membro
è quarto o se il rango manca: per distinguerli si guarda il trattino nella
pagina individuale. I puntini non sono punteggi da sommare per costruire una
graduatoria complessiva.

## 10 Distribuzione dei ranghi

Una riga per ciascuna metrica dei riquadri individuali del §8.2, nello stesso
ordine. Bonus, malus e status sociometrico non sono in questa pagina.

I cerchi non mostrano il punteggio grezzo. Il numero al centro è il **rango**,
elencato una sola volta e in ordine crescente. Le tacche sul bordo sono un
**conteggio**: una tacca per ogni membro che condivide quel rango. Quattro
membri al rango 2 producono un solo cerchio con il numero 2 e quattro tacche.

I cerchi diventano più scuri al crescere del conteggio. La scala è comune a
tutte le righe e parte dal conteggio più alto della pagina: la stessa tonalità
indica lo stesso numero di membri, anche per metriche diverse.

Il trattino (`-`), se presente, chiude la riga e raggruppa i membri senza rango
per quella metrica. Non è l’ultimo posto e non entra nel rango massimo.

## 11 Glossario

Non contiene punteggi. Elenca le sigle usate nelle pagine e il loro significato
esteso.
