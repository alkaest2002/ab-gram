---
title: La Sociometria di Moreno
order: 1
---

La **sociometria** studia le relazioni tra i membri di un gruppo attraverso la
raccolta e l'analisi delle loro preferenze. Il suo scopo è **misurare e
rappresentare** i legami di scelta e di rifiuto, per comprendere come il gruppo
si organizza al suo interno.

Non descrive le persone in assoluto: mette in luce la loro **posizione
relazionale in un determinato gruppo**, rispetto a una situazione specifica.

## 1 Le origini

La sociometria è stata ideata dallo psichiatra **Jacob L. Moreno** (1889–1974),
nato a Bucarest, formatosi a Vienna e trasferitosi negli Stati Uniti nel 1925.
Moreno è noto anche come fondatore dello psicodramma: la sociometria nasce
all'interno della stessa visione della persona e del gruppo.

Il metodo viene presentato in modo sistematico in _Who Shall Survive?_ (1934),
frutto anche del lavoro con Helen Hall Jennings in un istituto educativo
femminile dello Stato di New York. Lì le scelte espresse dalle ragazze venivano
usate per comporre i gruppi di convivenza e di lavoro, con l'obiettivo di
ridurre tensioni e fughe.

Moreno partì da un'idea semplice: per comprendere un gruppo non basta osservarlo
dall'esterno, occorre conoscere anche le preferenze espresse dai suoi membri.
Chiedere con chi una persona vorrebbe svolgere un'attività, e con chi
preferirebbe non svolgerla, permette di esplorare una rete di legami che non
sempre coincide con i ruoli formali o con le interazioni più visibili.

Per Moreno la rilevazione non è fine a sé stessa: serve al gruppo per conoscersi
e svilupparsi. Questa prospettiva è approfondita nella pagina _Sociometria e SNA
insieme_. La sociometria è inoltre una delle radici dell'analisi delle reti
sociali, presentata nella pagina _La Social Network Analysis (SNA)_.

## 2 Il questionario sociometrico

Il punto di partenza è il **questionario sociometrico**. A ogni membro si chiede
di indicare le persone del gruppo che sceglierebbe per una determinata
situazione e, se il questionario lo prevede, quelle che non sceglierebbe.

### 2.1 Il criterio

La situazione a cui si riferisce la domanda definisce il **criterio
sociometrico**. Per esempio:

> Con chi vorresti lavorare a un progetto di gruppo?

Il criterio è essenziale per interpretare le risposte: scegliere qualcuno come
compagno di lavoro non significa necessariamente sceglierlo anche per
trascorrere il tempo libero, né rivolgersi a lui in un momento di difficoltà.
**Cambiando il criterio, può cambiare la rete delle preferenze espresse dai
membri**, e reti diverse possono coesistere senza contraddirsi.

Per essere utile, un criterio dovrebbe essere:

- **comprensibile**, senza formulazioni ambigue;
- **rilevante** per la vita e gli obiettivi del gruppo;
- **specifico**, così da chiarire quale relazione si sta esplorando;
- **sostenibile**, cioè proporzionato alla fiducia presente e alla possibilità
  di gestire ciò che emergerà.

Va chiarito anche se si rilevano relazioni già esistenti o preferenze per
un'attività futura: _«Con chi hai studiato?»_ e _«Con chi vorresti studiare?»_
non producono lo stesso tipo di dato. Una mappa tecnicamente corretta può essere
poco utile se la domanda è mal posta.

### 2.2 Le regole di risposta

Oltre al criterio, il questionario stabilisce come si risponde:

- se il numero di persone da indicare è **libero** o **limitato** (per esempio
  al massimo tre);
- se si chiedono anche i **rifiuti** o soltanto le scelte;
- se è prevista un'indicazione di **neutralità**, cioè la possibilità di
  dichiarare che non si ha una preferenza;
- se le persone vanno indicate in **ordine di preferenza**.

Queste regole non sono dettagli tecnici: incidono su ciò che i dati possono
mostrare e sul valore degli indici. I loro effetti sulle misure di rete sono
descritti nella pagina _La Social Network Analysis (SNA)_, sezione 5.

## 3 Dalle risposte alla rappresentazione

Le risposte vengono organizzate e rappresentate attraverso:

- la **matrice sociometrica**, una tabella in cui righe e colonne corrispondono
  ai membri del gruppo e le celle registrano scelte e rifiuti;
- gli **indici sociometrici**, misure che sintetizzano la posizione dei singoli
  membri e le caratteristiche del gruppo (sezione 4);
- il **sociogramma**, una rappresentazione grafica in cui le persone sono nodi e
  i legami sono frecce, orientate da chi esprime una preferenza a chi la riceve.
  Il modo in cui Moreno lo usava è descritto nella pagina _Sociometria e SNA
  insieme_.

### 3.1 Un esempio

Consideriamo un gruppo formato da Anna, Bea e Carlo. Nella matrice seguente le
righe indicano **chi esprime** una scelta o un rifiuto e le colonne **chi lo
riceve**. Il segno `+` indica una scelta e il segno `−` un rifiuto; il simbolo
`·` indica che non è stata espressa nessuna delle due indicazioni.

|           | Anna | Bea | Carlo |
| --------- | :--: | :-: | :---: |
| **Anna**  |  ·   |  +  |   ·   |
| **Bea**   |  ·   |  ·  |   −   |
| **Carlo** |  +   |  ·  |   ·   |

Anna sceglie Bea, Bea rifiuta Carlo e Carlo sceglie Anna. Le celle sulla
diagonale sono sempre vuote, perché nel questionario non si indicano scelte o
rifiuti verso sé stessi. In questo piccolo gruppo nessuna scelta è ricambiata:
Anna e Carlo, ad esempio, non si scelgono a vicenda.

Per analizzare separatamente i due tipi di relazione, la tabella può essere
tradotta in due **matrici di adiacenza**: una per le scelte ($A$) e una per i
rifiuti ($B$). Righe e colonne mantengono lo stesso ordine (Anna, Bea, Carlo).
Ogni elemento vale $1$ se la relazione è stata espressa e $0$ altrimenti; gli
elementi sulla diagonale valgono sempre $0$.

$$
A =
\begin{pmatrix}
0 & 1 & 0 \\\\
0 & 0 & 0 \\\\
1 & 0 & 0
\end{pmatrix}
\qquad
B =
\begin{pmatrix}
0 & 0 & 0 \\\\
0 & 0 & 1 \\\\
0 & 0 & 0
\end{pmatrix}
$$

Leggendo una riga si ottengono le indicazioni che una persona ha espresso;
leggendo una colonna, quelle che ha ricevuto.

## 4 Gli indici sociometrici

Dalle risposte si ricavano **indici sociometrici** che sintetizzano la posizione
dei singoli membri e alcune caratteristiche del gruppo. Si distinguono due
famiglie:

- gli indici **individuali**, che descrivono le scelte e i rifiuti ricevuti o
  espressi da ciascun membro e quanto queste preferenze siano ricambiate. I più
  semplici contano le scelte ricevute, i rifiuti ricevuti, le indicazioni
  espresse e le scelte reciproche;
- gli indici **di gruppo**, che descrivono aspetti complessivi della rete, come
  la reciprocità delle scelte o la diffusione dei rifiuti.

Combinando scelte e rifiuti ricevuti si può inoltre definire lo **status
sociometrico** di un membro: una categoria che distingue, per esempio, chi
riceve molte scelte e pochi rifiuti, chi riceve molti rifiuti, chi riceve poche
indicazioni di entrambi i tipi e chi molte di entrambi. Una classificazione di
questo tipo, molto diffusa, è stata proposta da Coie, Dodge e Coppotelli nel 1982.
Lo status sintetizza una posizione nel gruppo rispetto a un criterio, non
un tratto stabile della personalità, e le sue categorie non vanno usate come
etichette per le persone.

Molti indici sociometrici hanno un corrispettivo nelle misure dell'analisi delle
reti: per esempio, il numero di scelte ricevute coincide con il grado in entrata
nella rete delle scelte (pagina _La Social Network Analysis (SNA)_).

La definizione e il metodo di calcolo di ciascuna metrica disponibile in
**AB-Gram** sono illustrati nelle sezioni dedicate della documentazione.

## 5 A cosa serve e come interpretarla

Affiancata all'osservazione e alla conoscenza del contesto, la sociometria può
orientare interventi educativi e organizzativi nella scuola, nel lavoro e nello
sport.

I risultati sociometrici richiedono però alcune cautele. Essi:

- **Descrivono un momento e un criterio.** I legami sociometrici possono
  cambiare nel tempo e variare a seconda della domanda posta. Due rilevazioni a
  distanza di qualche mese possono mostrare strutture diverse senza che nessuna
  delle due sia sbagliata.
- **Non spiegano da soli le cause.** Ricevere poche scelte non basta, per
  esempio, a concludere che una persona sia esclusa dal gruppo.
- **Dipendono da come si raccolgono i dati.** La formulazione delle domande, le
  regole di risposta (sezione 2.2) e la partecipazione dei membri incidono sulla
  lettura dei risultati.
- **Richiedono riservatezza.** Scelte e rifiuti nominano sempre altre persone:
  vanno trattati con cura, evitando esposizioni pubbliche ed etichette
  stigmatizzanti. Le decisioni da prendere prima della raccolta sono descritte
  nella pagina _Sociometria e SNA insieme_, sezione 4.3.

L'analisi sociometrica è quindi un **punto di partenza per comprendere il gruppo
e progettare interventi**, non un giudizio definitivo sulle persone.
