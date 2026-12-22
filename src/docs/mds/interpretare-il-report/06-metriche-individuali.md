---
title: Metriche individuali
order: 6
---

Le metriche individuali descrivono **la posizione di ciascun membro nel
gruppo**: chi è al centro dell'attenzione, chi è isolato, chi fa da ponte tra
gli altri. Si dividono in due famiglie:

- gli **indici di Moreno**, che contano in modo semplice le scelte e i rifiuti
  dati e ricevuti da ogni persona;
- le **metriche della Social Network Analysis (SNA)**, o analisi delle reti
  sociali, calcolate sulla sola rete delle scelte, che descrivono diverse forme
  di posizione strutturale.

Le misure riguardano le nomine raccolte, nel gruppo e nel momento considerati:
non sono valutazioni della persona, diagnosi o prove di ruoli sociali stabili.

In tutte le formule, $n$ è il **numero di membri** del gruppo e $i$ indica il
membro di cui stiamo calcolando la metrica. Si assume che nessuno scelga o
rifiuti sé stesso: per questo gli intervalli arrivano al massimo a $n - 1$.

Le sezioni 1 e 2 contengono solo le definizioni. La sezione 3 applica tutte le
metriche allo stesso gruppo. Per semplicità i calcoli sono mostrati solo per i
membri $1$ e $4$.

**Valori e ranghi.** Per ogni metrica il report mostra il **valore** e il
**rango** del membro. Il rango $1$ spetta al valore più alto (fanno eccezione
PC e CT, dove vincono la distanza minore e il vincolo minore). I membri con lo
stesso valore condividono lo stesso rango e il rango successivo non salta
numeri: tre membri a pari merito al rango $1$ sono seguiti dal rango $2$. Quando
una metrica non è calcolabile, il report mostra **—** al posto di valore e
rango.

## 1 Indici di Moreno

Gli indici di Moreno si ricavano da semplici somme sulle righe e sulle colonne
delle tabelle che registrano scelte e rifiuti, dette _matrici di adiacenza_:

- $a_{ij} = 1$ se il membro $i$ **sceglie** il membro $j$, altrimenti $0$;
- $b_{ij} = 1$ se il membro $i$ **rifiuta** il membro $j$, altrimenti $0$.

Per orientarsi nelle formule, basta ricordare che:

- il simbolo $\sum_{j}$ significa "somma su tutti gli altri membri $j$";
- sommare lungo **una riga** ($a_{ij}$, con $i$ fisso) conta ciò che il membro
  $i$ **esprime**; sommare lungo **una colonna** ($a_{ji}$, con $i$ fisso) conta
  ciò che il membro $i$ **riceve**;
- il prodotto $a_{ij} a_{ji}$ vale $1$ solo se $i$ sceglie $j$ **e** $j$ sceglie
  $i$, cioè se la scelta è **reciproca**.

Sotto ogni titolo una tabella riassume il grafo usato, se le frecce vengono
seguite e l'intervallo dei valori.

### 1.1 GP (scelte date)

<table class="[&_th]:w-px [&_th]:whitespace-nowrap [&_th]:font-semibold [&_th]:pe-3 [&_th]:align-baseline">
  <tbody>
    <tr><th scope="row">Grafo</th><td>Orientato</td></tr>
    <tr><th scope="row">Frecce</th><td>Seguite, in uscita</td></tr>
    <tr><th scope="row">Intervallo numerico</th><td>$0$ … $n - 1$</td></tr>
  </tbody>
</table>

**Scelte date positive** ($gp_i$): quante scelte ha espresso il membro $i$. Un
valore alto indica che il membro nomina molte persone, un valore basso che ne
nomina poche.

$$
gp_i = \sum_{j} a_{ij}
$$

### 1.2 RP (scelte ricevute)

<table class="[&_th]:w-px [&_th]:whitespace-nowrap [&_th]:font-semibold [&_th]:pe-3 [&_th]:align-baseline">
  <tbody>
    <tr><th scope="row">Grafo</th><td>Orientato</td></tr>
    <tr><th scope="row">Frecce</th><td>Seguite, in entrata</td></tr>
    <tr><th scope="row">Intervallo numerico</th><td>$0$ … $n - 1$</td></tr>
  </tbody>
</table>

**Scelte ricevute positive** ($rp_i$): quante scelte ha ricevuto il membro $i$.
Più il valore è alto, più il membro è scelto dai compagni. È il conteggio di base della
popolarità, ma non dice nulla su chi sono le persone che lo scelgono.

$$
rp_i = \sum_{j} a_{ji}
$$

### 1.3 MP (scelte reciproche)

<table class="[&_th]:w-px [&_th]:whitespace-nowrap [&_th]:font-semibold [&_th]:pe-3 [&_th]:align-baseline">
  <tbody>
    <tr><th scope="row">Grafo</th><td>Orientato</td></tr>
    <tr><th scope="row">Frecce</th><td>Seguite, nei due versi</td></tr>
    <tr><th scope="row">Intervallo numerico</th><td>$0$ … $n - 1$</td></tr>
  </tbody>
</table>

**Reciprocità positiva** ($mp_i$): con quante persone c'è una scelta a vicenda.
Ogni coppia reciproca viene contata una volta per ciascuno dei due membri.

$$
mp_i = \sum_{j} a_{ij} a_{ji}
$$

### 1.4 GR (rifiuti dati)

<table class="[&_th]:w-px [&_th]:whitespace-nowrap [&_th]:font-semibold [&_th]:pe-3 [&_th]:align-baseline">
  <tbody>
    <tr><th scope="row">Grafo</th><td>Orientato</td></tr>
    <tr><th scope="row">Frecce</th><td>Seguite, in uscita</td></tr>
    <tr><th scope="row">Intervallo numerico</th><td>$0$ … $n - 1$</td></tr>
  </tbody>
</table>

**Scelte date negative** ($gr_i$): quanti rifiuti ha espresso il membro $i$.

$$
gr_i = \sum_{j} b_{ij}
$$

### 1.5 RR (rifiuti ricevuti)

<table class="[&_th]:w-px [&_th]:whitespace-nowrap [&_th]:font-semibold [&_th]:pe-3 [&_th]:align-baseline">
  <tbody>
    <tr><th scope="row">Grafo</th><td>Orientato</td></tr>
    <tr><th scope="row">Frecce</th><td>Seguite, in entrata</td></tr>
    <tr><th scope="row">Intervallo numerico</th><td>$0$ … $n - 1$</td></tr>
  </tbody>
</table>

**Scelte ricevute negative** ($rr_i$): quanti rifiuti ha ricevuto il membro $i$.

$$
rr_i = \sum_{j} b_{ji}
$$

### 1.6 MR (rifiuti reciproci)

<table class="[&_th]:w-px [&_th]:whitespace-nowrap [&_th]:font-semibold [&_th]:pe-3 [&_th]:align-baseline">
  <tbody>
    <tr><th scope="row">Grafo</th><td>Orientato</td></tr>
    <tr><th scope="row">Frecce</th><td>Seguite, nei due versi</td></tr>
    <tr><th scope="row">Intervallo numerico</th><td>$0$ … $n - 1$</td></tr>
  </tbody>
</table>

**Reciprocità negativa** ($mr_i$): con quante persone c'è un rifiuto a vicenda.

$$
mr_i = \sum_{j} b_{ij} b_{ji}
$$

Gli indici che seguono combinano questi sei conteggi con somme e differenze, per
rispondere a domande più specifiche.

### 1.7 IM (impatto)

<table class="[&_th]:w-px [&_th]:whitespace-nowrap [&_th]:font-semibold [&_th]:pe-3 [&_th]:align-baseline">
  <tbody>
    <tr><th scope="row">Grafo</th><td>Orientato</td></tr>
    <tr><th scope="row">Frecce</th><td>Seguite, in entrata</td></tr>
    <tr><th scope="row">Intervallo numerico</th><td>$0$ … $2(n - 1)$</td></tr>
  </tbody>
</table>

**Impatto** ($im_i$): quante opinioni ha ricevuto in totale, positive e
negative. Dice **quanto il membro è "visibile"** agli occhi degli altri,
indipendentemente dal fatto che l'opinione sia buona o cattiva.

$$
im_i = rp_i + rr_i
$$

### 1.8 BL (bilancio)

<table class="[&_th]:w-px [&_th]:whitespace-nowrap [&_th]:font-semibold [&_th]:pe-3 [&_th]:align-baseline">
  <tbody>
    <tr><th scope="row">Grafo</th><td>Orientato</td></tr>
    <tr><th scope="row">Frecce</th><td>Seguite, in entrata</td></tr>
    <tr><th scope="row">Intervallo numerico</th><td>$-(n - 1)$ … $n - 1$</td></tr>
  </tbody>
</table>

**Bilancio** ($bl_i$): la differenza tra scelte e rifiuti ricevuti. È positivo
se riceve più scelte che rifiuti, negativo nel caso opposto, nullo se si
equivalgono. Dice **come** il membro è visto, mentre l'impatto dice **quanto**.

$$
bl_i = rp_i - rr_i
$$

### 1.9 EI (espressività)

<table class="[&_th]:w-px [&_th]:whitespace-nowrap [&_th]:font-semibold [&_th]:pe-3 [&_th]:align-baseline">
  <tbody>
    <tr><th scope="row">Grafo</th><td>Orientato</td></tr>
    <tr><th scope="row">Frecce</th><td>Seguite, in uscita</td></tr>
    <tr><th scope="row">Intervallo numerico</th><td>$0$ … $2(n - 1)$</td></tr>
  </tbody>
</table>

**Espressività** ($ei_i$): **numero totale di opinioni espresse** dal membro
nella rilevazione, positive e negative. È il corrispondente "in uscita"
dell'impatto.

$$
ei_i = gp_i + gr_i
$$

### 1.10 OR (orientamento)

<table class="[&_th]:w-px [&_th]:whitespace-nowrap [&_th]:font-semibold [&_th]:pe-3 [&_th]:align-baseline">
  <tbody>
    <tr><th scope="row">Grafo</th><td>Orientato</td></tr>
    <tr><th scope="row">Frecce</th><td>Seguite, in uscita</td></tr>
    <tr><th scope="row">Intervallo numerico</th><td>$-(n - 1)$ … $n - 1$</td></tr>
  </tbody>
</table>

**Orientamento** ($or_i$): la differenza tra scelte e rifiuti espressi. È
positivo se il membro tende a scegliere più che a rifiutare, negativo se accade
il contrario. È il corrispondente "in uscita" del bilancio.

$$
or_i = gp_i - gr_i
$$

### 1.11 AI (affiliazione)

<table class="[&_th]:w-px [&_th]:whitespace-nowrap [&_th]:font-semibold [&_th]:pe-3 [&_th]:align-baseline">
  <tbody>
    <tr><th scope="row">Grafo</th><td>Orientato</td></tr>
    <tr><th scope="row">Frecce</th><td>Seguite</td></tr>
    <tr><th scope="row">Intervallo numerico</th><td>$-2(n - 1)$ … $2(n - 1)$</td></tr>
  </tbody>
</table>

**Affiliazione** ($ai_i$): somma di bilancio (ricevuto) e orientamento
(espresso). Unisce in un solo numero lo squilibrio tra nomine positive e
negative, sia ricevute sia espresse: è alta quando il membro riceve più scelte
che rifiuti e a sua volta sceglie più di quanto rifiuti. Non misura direttamente
la disponibilità personale ad accogliere gli altri.

$$
ai_i = bl_i + or_i
$$

### 1.12 II (influenza)

<table class="[&_th]:w-px [&_th]:whitespace-nowrap [&_th]:font-semibold [&_th]:pe-3 [&_th]:align-baseline">
  <tbody>
    <tr><th scope="row">Grafo</th><td>Orientato</td></tr>
    <tr><th scope="row">Frecce</th><td>Seguite</td></tr>
    <tr><th scope="row">Intervallo numerico</th><td>$0$ … $2(n - 1)$</td></tr>
  </tbody>
</table>

**Influenza** ($ii_i$): scelte ricevute più scelte reciproche. Le scelte
ricambiate "pesano" quindi il doppio: è una scelta di costruzione dell'indice,
non una prova di solidità del legame o di influenza effettiva.

$$
ii_i = rp_i + mp_i
$$

### 1.13 Status sociometrico

<table class="[&_th]:w-px [&_th]:whitespace-nowrap [&_th]:font-semibold [&_th]:pe-3 [&_th]:align-baseline">
  <tbody>
    <tr><th scope="row">Grafo</th><td>Orientato</td></tr>
    <tr><th scope="row">Frecce</th><td>Seguite</td></tr>
    <tr><th scope="row">Intervallo numerico</th><td>Codici $0$ … $8$</td></tr>
  </tbody>
</table>

Lo **status sociometrico** ($ss_i$) classifica ogni membro in una di **nove
categorie**, combinando due informazioni già viste, l'impatto ricevuto (quanto
il membro è visibile) e il bilancio tra scelte e rifiuti (se prevalgono gli uni
o le altre). Le categorie, con il relativo codice e la dizione mostrata nel
report, sono:

| Codice | Categoria   | Etichetta nel report    |
| :----: | ----------- | ----------------------- |
|   0    | isolato     | Segnali di isolamento   |
|   1    | ignorato    | Riscontro assente       |
|   2    | marginale   | Indizi di marginalità   |
|   3    | apprezzato  | Apprezzato              |
|   4    | popolare    | Popolare                |
|   5    | malvisto    | Note di disapprovazione |
|   6    | rifiutato   | Segnali di rifiuto      |
|   7    | ambivalente | Elementi di ambivalenza |
|   8    | controverso | Accoglienza dibattuta   |

Le due colonne (categoria, etichetta nel report) esprimono lo **stesso
risultato** con un intento diverso. La **categoria** è la classificazione
sociometrica in senso stretto, cioè un'etichetta analitica riferita ai dati
raccolti (ad esempio "rifiutato"). L'**etichetta nel report** ne attenua la
formulazione trasformandola in un _segnale_ o in un _indicatore_ (ad esempio
"segnali di rifiuto"). Il report usa infatti questa seconda forma per descrivere
la posizione di un membro senza attribuirgli un giudizio sociale definitivo e
potenzialmente stigmatizzante.

Le categorie non formano una graduatoria e vanno lette così:

- **isolato** (0): nessuna nomina ricevuta né espressa;
- **ignorato** (1): nessuna nomina ricevuta, ma almeno una espressa;
- **tutte le altre** (2–8): il membro ha ricevuto almeno una nomina. Contano il
  livello **relativo** dell'impatto rispetto agli altri membri del gruppo
  (basso, medio, alto) e una regola di prevalenza tra scelte e rifiuti
  (prevalgono le scelte, prevalgono i rifiuti, oppure sono comparabili).

Il bilancio «neutro» usato per lo status non coincide necessariamente con
$bl_i = 0$.

La regola che assegna il codice procede in più passaggi successivi: ogni
passaggio è matematicamente semplice, ma nel loro insieme sono troppi per essere
riassunti in una formula leggibile. L'algoritmo è descritto nella pagina
successiva.

## 2 Metriche SNA

Le centralità misurano **quanto un nodo è importante nella rete del gruppo**. In
questo contesto la rete è un **grafo orientato** (tranne dove indicato nella
tabella di ciascuna metrica): ogni membro è un _nodo_ (un punto) e ogni scelta è
una _freccia_ che va da chi sceglie a chi è scelto. Esistono molti modi di
definire l'"importanza", e ogni centralità ne misura uno diverso: chi ha più
legami, chi è più vicino a tutti, chi fa da ponte, chi è scelto da persone a
loro volta importanti.

Le metriche si possono raggruppare per la domanda a cui rispondono:

- **quanto sono scelto?** DG, PK, HA;
- **quanto scelgo persone importanti?** HU;
- **quanto sono vicino agli altri?** CL, BD, PC;
- **faccio da ponte?** BT, BC;
- **sono nel cuore del gruppo, o in una zona coesa?** LC, CN;
- **i miei contatti sono ridondanti?** CT.

Non sono tutte centralità. CT non misura quanto un membro è importante: misura
quanto i suoi contatti si ripetono. Un valore basso indica un membro meno
vincolato.

Sotto ogni titolo una tabella riassume il grafo usato, se le frecce vengono
seguite e l'intervallo dei valori.

Un'avvertenza sulla notazione: in questa sezione $d(i)$ e $d(i,j)$ (con le
parentesi) indicano rispettivamente il **numero di legami** di un nodo e la
**distanza** tra due nodi, e non vanno confusi con $b_{ij}$ (senza parentesi),
che nella sezione precedente indicava il rifiuto.

Con meno di due membri, le metriche SNA individuali non vengono calcolate:
valore e rango non sono disponibili. L'intermediazione vale $0$ anche con due
membri, perché non esistono coppie di altri nodi tra cui fare da intermediario;
la sua formula normalizzata si applica per $n \ge 3$.

### 2.1 DG (grado entrante)

<table class="[&_th]:w-px [&_th]:whitespace-nowrap [&_th]:font-semibold [&_th]:pe-3 [&_th]:align-baseline">
  <tbody>
    <tr><th scope="row">Grafo</th><td>Orientato</td></tr>
    <tr><th scope="row">Frecce</th><td>Seguite, in entrata</td></tr>
    <tr><th scope="row">Intervallo numerico</th><td>$0$ … $1$</td></tr>
  </tbody>
</table>

La **centralità di grado entrante** conta le scelte ricevute dal membro,
rapportate al numero di altri membri ($n-1$). Vale $1$ quando il membro è scelto
da tutti gli altri. È quindi la versione **normalizzata** di RP, che permette di
confrontare gruppi di dimensione diversa.

$$
C_D^{\text{in}}(i) = \frac{d_{\text{in}}(i)}{n - 1} = \frac{rp_i}{n - 1}
$$

$d_{\text{in}}(i)$ è il numero di frecce che arrivano al membro. Il report
mostra solo questa misura normalizzata, non il conteggio grezzo delle scelte
ricevute né il grado uscente o totale.

### 2.2 PK (PageRank)

<table class="[&_th]:w-px [&_th]:whitespace-nowrap [&_th]:font-semibold [&_th]:pe-3 [&_th]:align-baseline">
  <tbody>
    <tr><th scope="row">Grafo</th><td>Orientato</td></tr>
    <tr><th scope="row">Frecce</th><td>Seguite</td></tr>
    <tr><th scope="row">Intervallo numerico</th><td>Almeno $\dfrac{1 - \alpha}{n}$, e minore di $1$. La somma dei PageRank del gruppo è $1$</td></tr>
  </tbody>
</table>

Il **PageRank** (l'algoritmo ideato per ordinare le pagine web) dà importanza ai
legami ricevuti **in base all'importanza di chi li esprime**: essere scelti da
una persona molto scelta vale più che essere scelti da una persona che nessuno
sceglie.

Il problema è circolare: l'importanza di $i$ dipende da quella di chi lo
sceglie, che a sua volta dipende da altri. Si risolve per approssimazioni
successive, partendo da un valore uguale per tutti e correggendolo finché i
valori si stabilizzano. Nella formula, $\text{In}(i)$ è l'insieme dei membri che
scelgono $i$. Ogni freccia ha un **peso** che dipende dall'ordine della lista:
la prima scelta pesa $M$, la seconda $M - 1$, e così via, dove $M = 35$ è il
numero massimo di membri. $w_{ji}$ è il peso della freccia da $j$ a $i$ e
$s_{\text{out}}(j)$ è la somma dei pesi delle frecce in uscita da $j$:
l'importanza di $j$ viene **divisa** tra coloro che $j$ sceglie, in proporzione
a questi pesi. Una scelta espressa per prima trasmette quindi una quota
maggiore del PageRank di chi la esprime rispetto a una scelta successiva.

$$
PR(i) = \frac{1 - \alpha}{n} + \alpha \sum_{j \in \text{In}(i)} PR(j)\frac{w_{ji}}{s_{\text{out}}(j)}
$$

Il parametro $\alpha$ si può immaginare così: chi passa da un membro all'altro
seguendo le frecce lo fa nell'$85\\%$ dei casi, e nel restante $15\\%$ salta a
un membro a caso. Il termine $\frac{1 - \alpha}{n}$ è quella quota, uguale per
tutti.

Se un membro non sceglie nessuno, il suo valore non ha dove andare: viene
redistribuito in parti uguali tra tutti. Alla formula si aggiunge allora
$\frac{\alpha}{n}\sum_{j:\,s_{\text{out}}(j)=0} PR(j)$, e la somma del gruppo
resta $1$.

### 2.3 HA e HU (autorità e hub HITS)

<table class="[&_th]:w-px [&_th]:whitespace-nowrap [&_th]:font-semibold [&_th]:pe-3 [&_th]:align-baseline">
  <tbody>
    <tr><th scope="row">Grafo</th><td>Orientato</td></tr>
    <tr><th scope="row">Frecce</th><td>Seguite</td></tr>
    <tr><th scope="row">Intervallo numerico</th><td>$0$ … $1$ se converge e c'è almeno un legame; somma $1$. Senza legami, $0$</td></tr>
  </tbody>
</table>

**HITS** distingue **due ruoli complementari** che un membro può avere
contemporaneamente:

- l'**autorità** ($a$): riceve legami da nodi con punteggio _hub_ elevato;
- l'**hub** ($h$): esprime legami verso nodi con punteggio di autorità elevato.

Sono ruoli matematici: non indicano che qualcuno sappia scegliere
«bene», scelga le persone «giuste» o possieda autorità effettiva nel gruppo.

Le due definizioni si richiamano a vicenda ($\text{Out}(i)$ è l'insieme dei
membri scelti da $i$). Come per il PageRank, ogni freccia pesa $M - p + 1$,
dove $p$ è la posizione nella lista e $M = 35$: una scelta espressa per prima
conta più di una successiva. I punteggi si calcolano per approssimazioni
successive e poi si normalizzano: autorità e hub hanno ciascuno somma $1$.

$$
a(i) \propto \sum_{j \in \text{In}(i)} w_{ji}\, h(j), \qquad h(i) \propto \sum_{j \in \text{Out}(i)} w_{ij}\, a(j)
$$

Il simbolo $\propto$ indica **proporzionalità**, non uguaglianza tra i punteggi
finali. Se la rete non ha legami, entrambi valgono zero. Se HITS non converge,
il report mostra **—** per valore e rango. I valori dell'esempio sono nel §3.

### 2.4 BT (intermediazione)

<table class="[&_th]:w-px [&_th]:whitespace-nowrap [&_th]:font-semibold [&_th]:pe-3 [&_th]:align-baseline">
  <tbody>
    <tr><th scope="row">Grafo</th><td>Orientato</td></tr>
    <tr><th scope="row">Frecce</th><td>Seguite</td></tr>
    <tr><th scope="row">Intervallo numerico</th><td>$0$ … $1$</td></tr>
  </tbody>
</table>

La **centralità di intermediazione** misura quanto il membro **fa da ponte**: in
quale quota dei percorsi più brevi tra due altri membri si trova in mezzo. Chi
ha un valore alto occupa una posizione di potenziale raccordo nella rete
rilevata: non significa necessariamente che controlli le informazioni o che
queste circolino seguendo le nomine.

La lunghezza di un percorso è il numero di frecce, non il peso delle scelte:
l'ordine in lista non accorcia né allunga un passaggio. Per ogni coppia ordinata
di altri membri $(s, t)$, si guarda quale frazione dei percorsi più brevi da
$s$ a $t$ passa per $i$, e si sommano le frazioni di tutte le coppie. Nella
formula, $\sigma_{st}$ è il numero di percorsi più brevi da $s$ a $t$ e
$\sigma_{st}(i)$ è il numero di quelli che passano per $i$. Si considerano solo
le coppie per cui esiste almeno un percorso ($\sigma_{st}>0$).

$$
C_B(i) = \frac{\sum_{s,t \ne i,\;s \ne t,\;\sigma_{st}>0} \frac{\sigma_{st}(i)}{\sigma_{st}}}{(n-1)(n-2)}
$$

Il denominatore $(n-1)(n-2)$ è il numero di coppie ordinate possibili e riporta
il risultato tra $0$ e $1$. Con meno di tre membri nessuno può fare da ponte e
il valore è $0$.

### 2.5 CL (vicinanza in entrata)

<table class="[&_th]:w-px [&_th]:whitespace-nowrap [&_th]:font-semibold [&_th]:pe-3 [&_th]:align-baseline">
  <tbody>
    <tr><th scope="row">Grafo</th><td>Orientato</td></tr>
    <tr><th scope="row">Frecce</th><td>Seguite, in entrata</td></tr>
    <tr><th scope="row">Intervallo numerico</th><td>$0$ … $1$</td></tr>
  </tbody>
</table>

La **centralità di vicinanza in entrata (CL)** misura quanto il membro è
**facile da raggiungere**: quanti passaggi, seguendo le frecce, servono agli
altri per arrivare a $i$.

Nella formula, $R_i$ è l'insieme degli altri membri che possono raggiungere $i$,
$|R_i|$ ne è il numero e $d(j,i)$ è la lunghezza del percorso più breve da $j$ a
$i$. Il secondo fattore è l'inverso della distanza media; il primo, detto
correzione di **Wasserman–Faust**, lo riduce in proporzione alla quota di altri
membri che non possono raggiungere $i$ nemmeno indirettamente. Se tutti possono
raggiungerlo, il primo fattore vale $1$; se nessuno può raggiungerlo, CL vale
$0$.

$$
C_C(i) = \frac{|R_i|}{n-1} \cdot \frac{|R_i|}{\sum_{j \in R_i} d(j,i)}
$$

Per esempio, nella catena $A \to B \to C$, sia $B$ sia $C$ ricevono una scelta
diretta (RP = 1). Solo $A$ può raggiungere $B$, in un passo: la vicinanza di $B$
è $1/2$. Entrambi gli altri membri raggiungono $C$, in due passi da $A$ e in uno
da $B$: la vicinanza di $C$ è $2/3$.

### 2.6 BD (vicinanza in uscita)

<table class="[&_th]:w-px [&_th]:whitespace-nowrap [&_th]:font-semibold [&_th]:pe-3 [&_th]:align-baseline">
  <tbody>
    <tr><th scope="row">Grafo</th><td>Orientato</td></tr>
    <tr><th scope="row">Frecce</th><td>Seguite, in uscita</td></tr>
    <tr><th scope="row">Intervallo numerico</th><td>$0$ … $1$</td></tr>
  </tbody>
</table>

La **vicinanza in uscita (BD, broadcast)** inverte la domanda: quanto è **facile
per $i$ raggiungere gli altri**, cioè quali altri membri può raggiungere
seguendo le frecce, e in quanti passi? AB-Gram calcola la stessa CL sul grafo a
frecce invertite. Sul grafo originale, $S_i$ è l'insieme degli altri membri
raggiungibili da $i$ e $d(i,j)$ è la lunghezza del percorso più breve da $i$ a
$j$.

$$
BD(i) = \frac{|S_i|}{n-1} \cdot \frac{|S_i|}{\sum_{j \in S_i} d(i,j)}
$$

Se $i$ non raggiunge nessuno, $S_i$ è vuoto e BD vale $0$.

Nella stessa catena, $A$ raggiunge $B$ in un passo e $C$ in due, ma nessuno
raggiunge $A$: per $A$ si ha **BD = $2/3$ e CL = $0$**. All'estremo opposto, $C$
non raggiunge nessuno: per $C$ si ha **BD = $0$ e CL = $2/3$**.

### 2.7 BC (centralità di ponte)

<table class="[&_th]:w-px [&_th]:whitespace-nowrap [&_th]:font-semibold [&_th]:pe-3 [&_th]:align-baseline">
  <tbody>
    <tr><th scope="row">Grafo</th><td>Orientato</td></tr>
    <tr><th scope="row">Frecce</th><td>Seguite</td></tr>
    <tr><th scope="row">Intervallo numerico</th><td>$0$ … meno di $1$, punteggio grezzo</td></tr>
  </tbody>
</table>

Quanto dipende la coesione del gruppo da una singola scelta data o ricevuta dal
membro? La **centralità di ponte** di Valente e Fujimoto (2010) misura la
perdita media di coesione quando si toglie una di queste frecce alla volta. A
differenza di BT, non conta i percorsi più brevi che attraversano il membro:
conta quanto si allungano o si interrompono i percorsi nella rete delle scelte.

**Passo 1: la coesione della rete.** Si considerano tutte le coppie ordinate di
membri distinti: un percorso minimo di un passo contribuisce con 1, uno di due
passi con ½, uno di tre con ⅓, una destinazione irraggiungibile con 0. La
coesione è la media di questi contributi. Nella formula, $d(s,t)$ è la lunghezza
del percorso più breve da $s$ a $t$; se $t$ non è raggiungibile da $s$, quel
termine vale $0$ anziché $1/d(s,t)$.

$$
C(G) = \frac{1}{n(n-1)} \sum_{s \ne t} \frac{1}{d(s,t)}
$$

Nella catena A → B → C le coppie sono $6$: A→B vale 1, B→C vale 1, A→C vale ½,
le altre tre sono irraggiungibili. La coesione è quindi (1 + 1 + ½)/6 = 5/12.

**Passo 2: la perdita per ogni freccia.** Per ogni freccia del membro si
confronta la coesione della rete originale con quella della rete senza quella
freccia. Nella catena, togliendo una qualsiasi delle due frecce resta una sola
coppia raggiungibile: la coesione scende a 1/6, con una perdita di 5/12 − 1/6 =
1/4.

**Passo 3: la media.** **BC** è la media delle perdite sulle frecce del membro.
$E(i)$ è l'insieme delle frecce date o ricevute da $i$, e $d(i)$ ne è il numero:
due scelte reciproche si valutano separatamente e le autoscelte sono ignorate.
$G - e$ è la rete senza la freccia $e$.

$$
BC(i) = \frac{1}{d(i)} \sum_{e \in E(i)} \bigl(C(G) - C(G - e)\bigr)
$$

Chi ha meno di due vicini distinti ha BC pari a zero. Nella catena, $B$ ha due
frecce con perdita 1/4 ciascuna, quindi BC = 1/4; $A$ e $C$ hanno un solo
vicino, quindi BC = 0. Il report mostra il **punteggio grezzo**: è utile per
confrontare i membri dello stesso gruppo, non come valore normalizzato tra reti
di dimensione o densità diversa.

### 2.8 LC (clustering locale)

<table class="[&_th]:w-px [&_th]:whitespace-nowrap [&_th]:font-semibold [&_th]:pe-3 [&_th]:align-baseline">
  <tbody>
    <tr><th scope="row">Grafo</th><td>Non orientato</td></tr>
    <tr><th scope="row">Frecce</th><td>Non seguite</td></tr>
    <tr><th scope="row">Intervallo numerico</th><td>$0$ … $1$</td></tr>
  </tbody>
</table>

Il **clustering locale** indica quanto sono collegati tra loro i vicini di un
membro nella rete delle scelte: vale $1$ se i suoi vicini si conoscono tutti tra
loro, $0$ se nessuno è collegato a un altro. Sono vicini sia i membri che lo
scelgono sia quelli che lui sceglie. Sia $k_i$ il numero di vicini distinti di
$i$ e $T_i$ il numero di coppie non ordinate di quei vicini unite da almeno una
scelta, in qualunque direzione. Una scelta reciproca conta una sola volta.

$$
LC(i) = \frac{T_i}{\binom{k_i}{2}} = \frac{2 T_i}{k_i(k_i - 1)}
$$

Per esempio, con tre vicini e una sola coppia collegata, LC vale $1/3$. Se
nessuna coppia è collegata, vale $0$. Con meno di due vicini non ci sono coppie
da confrontare: il report mostra **—** per il valore e per il rango, non uno
zero.

### 2.9 CT (vincolo di Burt)

<table class="[&_th]:w-px [&_th]:whitespace-nowrap [&_th]:font-semibold [&_th]:pe-3 [&_th]:align-baseline">
  <tbody>
    <tr><th scope="row">Grafo</th><td>Orientato, senza seguire la direzione</td></tr>
    <tr><th scope="row">Frecce</th><td>Non seguite</td></tr>
    <tr><th scope="row">Intervallo numerico</th><td>più di $0$ … può superare $1$</td></tr>
  </tbody>
</table>

Il **vincolo di Burt** (Burt, 1992) misura quanto gli investimenti di un membro
restano chiusi tra persone già collegate tra loro. Non dice quanto il membro è
importante: dice quanto le sue relazioni sono ridondanti. Un valore basso segnala
contatti che non si conoscono, un _buco strutturale_; un valore alto segnala
relazioni che tornano sulle stesse persone.

Si considerano i contatti in entrambe le direzioni: chi sceglie il membro e chi
il membro sceglie. La forza di un contatto è la somma dei pesi di nomina sulle
frecce nei due versi. Come per PageRank, la prima nomina in lista pesa di più
della successiva. Una scelta reciproca somma i due pesi. Un peso assente vale
$1$. Un'autoscelta non conta.

Sia $p_{ij}$ la quota dell'investimento di $i$ che va al contatto $j$: la forza
di quel contatto divisa per la somma delle forze di tutti i contatti di $i$. Per
ogni contatto $j$, il contributo locale è la quota diretta più le quote che
passano dagli altri contatti di $i$, ciascuna moltiplicata per la quota che quel
contatto investe a sua volta in $j$. **CT** è la somma dei quadrati di questi
contributi. $N(i)$ è l'insieme dei contatti distinti di $i$.

$$
CT(i) = \sum_{j \in N(i)} \left( p_{ij} + \sum_{q \in N(i),\, q \ne j} p_{iq}\, p_{qj} \right)^2
$$

La somma su $q$ comprende solo gli altri contatti di $i$. $p_{qj}$, invece, si
calcola su tutti i contatti di $q$, anche quelli che $i$ non tocca: se $q$ non è
collegato a $j$, quel termine vale $0$.

Con un solo contatto il vincolo vale $1$: tutto l'investimento va a lui e non ci
sono altri contatti da cui possa arrivare ridondanza. Con due contatti di forza
uguale e nessun legame tra loro, CT vale $1/2$. Se quei due contatti sono a loro
volta collegati con la stessa forza, ogni quota indiretta vale $1/4$ e CT sale a
$1{,}125$. Senza contatti il report mostra **—**, non zero. **Un vincolo minore
precede uno maggiore**: il rango 1 spetta a chi ha i contatti meno ridondanti.

### 2.10 CN (coreness)

<table class="[&_th]:w-px [&_th]:whitespace-nowrap [&_th]:font-semibold [&_th]:pe-3 [&_th]:align-baseline">
  <tbody>
    <tr><th scope="row">Grafo</th><td>Orientato</td></tr>
    <tr><th scope="row">Frecce</th><td>Non seguite</td></tr>
    <tr><th scope="row">Intervallo numerico</th><td>$0$ … $2(n - 1)$</td></tr>
  </tbody>
</table>

La **CN** misura quanto un membro è dentro il **nucleo** del gruppo, cioè in una
zona dove tutti sono legati a molti altri. Si calcola sulla rete delle scelte,
non su quella dei rifiuti.

Si procede per "sbucciatura": per un dato $k$, si tolgono uno alla volta i
membri con meno di $k$ legami, ricalcolando i legami dei rimanenti dopo ogni
rimozione, finché restano solo membri con almeno $k$ legami. Ciò che resta è
l'insieme $H_k$, cioè il più grande insieme di membri in cui ciascuno ha almeno
$k$ legami con gli altri membri dell'insieme. Si contano solo le scelte date e
ricevute **all'interno** di $H_k$: una scelta reciproca vale due legami per
ciascuno dei due membri.

$$
CN(i) = \max\{ k : i \in H_k \}
$$

La coreness di un membro è il massimo $k$ per cui resta nel nucleo. Un membro
isolato ha CN pari a $0$: non entra in alcun insieme con $k \ge 1$.

### 2.11 PC (distanza dai nodi centrali)

<table class="[&_th]:w-px [&_th]:whitespace-nowrap [&_th]:font-semibold [&_th]:pe-3 [&_th]:align-baseline">
  <tbody>
    <tr><th scope="row">Grafo</th><td>Orientato</td></tr>
    <tr><th scope="row">Frecce</th><td>Seguite, in uscita</td></tr>
    <tr><th scope="row">Intervallo numerico</th><td>$0$ … $n - 1$</td></tr>
  </tbody>
</table>

**PC** indica il numero minimo di passi necessari per raggiungere un nodo
centrale seguendo le frecce delle scelte.

Per individuare i nodi centrali, l'app prende fino a tre membri per ciascuna di
tre misure: centralità di grado entrante (la stessa misura di DG, cioè le scelte
ricevute), PageRank e autorità HITS. Per ogni misura considera i punteggi finiti
più alti; a parità di punteggio mantiene l'ordine dei membri. Chi compare in più
elenchi conta una sola volta. Sia $C$ l'insieme di questi nodi e $d(i, c)$ la
lunghezza del percorso più breve da $i$ a $c$ seguendo le frecce. Se $i$
appartiene a $C$, si pone $d(i, i) = 0$.

$$
PC(i) = \min_{c \in C} d(i, c)
$$

Se Ada sceglie Bruno e Bruno sceglie Carla, che è un nodo centrale, Ada può
raggiungere Carla in due passi. Se inoltre Ada non è centrale e non sceglie
direttamente alcun nodo centrale, il suo PC è 2. **Una distanza minore precede una
maggiore**: i nodi centrali hanno PC 0 e rango 1. Se da un membro non parte
alcun percorso verso un nodo centrale, PC e rango non sono disponibili.

## 3 Un esempio svolto

Un gruppo di quattro membri, con le matrici delle scelte ($A$) e dei rifiuti
($B$). Le frecce delle scelte sono $1 \to 2$, $1 \to 3$, $2 \to 1$, $2 \to 4$,
$3 \to 2$, $3 \to 4$ e $4 \to 1$, e l'ordine di scrittura è l'ordine della
lista: la prima freccia di un membro pesa $35$, la seconda $34$. Gli indici di
Moreno usano entrambe le matrici; le metriche SNA usano solo $A$. Per
semplicità si calcolano solo i membri $1$ e $4$; gli altri due restano nel
gruppo e contano per le metriche che dipendono dall'insieme. Per PK, HA e HU i
valori sono quelli dopo la convergenza, arrotondati a tre decimali.

$$
A =
\begin{pmatrix}
0 & 1 & 1 & 0 \\\\
1 & 0 & 0 & 1 \\\\
0 & 1 & 0 & 1 \\\\
1 & 0 & 0 & 0
\end{pmatrix}
\qquad
B =
\begin{pmatrix}
0 & 0 & 1 & 0 \\\\
1 & 0 & 0 & 0 \\\\
0 & 0 & 0 & 1 \\\\
0 & 1 & 0 & 0
\end{pmatrix}
$$

| Metrica                         |       Membro 1       |        Membro 4         |
| ------------------------------- | :------------------: | :---------------------: |
| GP — Scelte date                |          2           |            1            |
| GR — Rifiuti dati               |          1           |            1            |
| RP — Scelte ricevute            |          2           |            2            |
| RR — Rifiuti ricevuti           |          1           |            1            |
| MP — Scelte reciproche          |          1           |            0            |
| MR — Rifiuti reciproci          |          0           |            0            |
| IM — Impatto                    |          3           |            3            |
| BL — Bilancio                   |          1           |            1            |
| EI — Espressività               |          3           |            2            |
| OR — Orientamento               |          1           |            0            |
| AI — Affiliazione               |          2           |            1            |
| II — Influenza                  |          3           |            2            |
| SS — Status sociometrico        |          7           |            7            |
| DG — Grado entrante             | $2/3 \approx 0{,}67$ |  $2/3 \approx 0{,}67$   |
| PK — PageRank                   |        0,338         |          0,222          |
| HA — Autorità HITS              |        0,229         |          0,339          |
| HU — Hub HITS                   |        0,231         |          0,123          |
| BT — Intermediazione            |    $3/6 = 0{,}50$    |  $1/12 \approx 0{,}08$  |
| CL — Vicinanza in entrata       |    $3/4 = 0{,}75$    |     $3/4 = 0{,}75$      |
| BD — Vicinanza in uscita        |    $3/4 = 0{,}75$    |     $3/5 = 0{,}60$      |
| BC — Centralità di ponte        | $1/9 \approx 0{,}11$ | $19/216 \approx 0{,}09$ |
| LC — Clustering locale          |          1           |            1            |
| CT — Vincolo di Burt            |        0,863         |          1,001          |
| CN — Coreness                   |          3           |            3            |
| PC — Distanza dai nodi centrali |          0           |            0            |

Sulla prima riga di $A$ il membro $1$ sceglie $2$ e $3$: GP vale $2$. Sulla
prima colonna riceve le scelte di $2$ e $4$: anche RP vale $2$. Solo il membro
$2$ compare in entrambi i conteggi, quindi MP vale $1$. Il membro $4$ sceglie
soltanto il $1$, quindi GP vale $1$, e riceve le scelte di $2$ e $3$, quindi RP
vale $2$. Nessuna di quelle scelte è ricambiata, quindi MP vale $0$. Gli altri
indici di Moreno si ottengono da questi conteggi con le formule della sezione 1.

I due membri ricevono lo stesso numero di opinioni: impatto $3$ e bilancio $1$.
Si distinguono per le scelte date. Lo status si assegna sull'intero gruppo. Con
gli impatti ordinati $[2, 3, 3, 3]$, il metodo del «salto maggiore» (_largest
gap_, descritto nella pagina successiva) lascia entrambi nella fascia media:
hanno status ambivalente (codice $7$).

Qualche esempio di come si arriva ai numeri:

- **PageRank.** Il membro $1$ ha il PageRank più alto: lo scelgono il $2$ e il
  $4$, e il $4$ ha _come unica scelta_ proprio il $1$, quindi gli cede tutta la
  propria importanza. Come verifica, per il membro $1$ si ha
  $PR(1) = \frac{0{,}15}{4} + 0{,}85\left(PR(2)\frac{35}{69} + PR(4)\right) \approx 0{,}0375 + 0{,}85\,(0{,}132221 + 0{,}221742) \approx 0{,}338$,
  dove il $2$ divide la propria importanza tra due scelte: la prima (il $1$)
  pesa $35$ e la seconda (il $4$) pesa $34$, per una somma in uscita di $69$. Il
  membro $4$ riceve anch'esso due scelte, ma entrambe sono seconde in lista:
  sia il $2$ sia il $3$ gli cedono solo $34/69$ della propria importanza. Il
  suo PageRank ($0{,}222$) resta quindi sotto quello del $1$.

- **HITS.** Il membro $4$ ha il **punteggio di autorità più alto** del gruppo
  ($0{,}339$): è scelto da $2$ e $3$. Il suo punteggio hub è invece il più basso
  ($0{,}123$), perché la sua unica scelta va al $1$. Il membro $1$ sta in
  posizione intermedia in entrambi i ruoli ($0{,}229$ e $0{,}231$).
- **Intermediazione.** Il membro $1$ sta sull'unico percorso più breve tra $2$ e
  $3$, tra $4$ e $2$ e tra $4$ e $3$: contribuisce con $3$ al numeratore, che
  diviso per $(n-1)(n-2) = 6$ dà $0{,}50$. Il membro $4$ sta su uno solo dei due
  percorsi più brevi da $3$ a $1$ ($3 \to 4 \to 1$; l'altro è $3 \to 2 \to 1$).
  Il numeratore vale $1/2$, e diviso per $6$ dà $1/12$. L'ordine in lista non
  entra nel conto: i due percorsi hanno entrambi due frecce.
- **Vicinanza del membro 4.** Il $2$ e il $3$ lo raggiungono in un passo; il $1$
  lo raggiunge in due, passando dal $2$ o dal $3$. Quindi $|R_4| = 3$ e la somma
  delle distanze entranti è $1 + 1 + 2 = 4$, da cui CL $= 3/4$. In uscita il $4$
  raggiunge il $1$ in un passo e gli altri due in due: la somma è $5$ e BD vale
  $3/5$.
- **Vincolo di Burt.** Il membro $1$ ha tre contatti ($2$, $3$ e $4$): la scelta
  reciproca con il $2$ vale $35 + 35 = 70$, le altre due forze valgono $34$. Il
  membro $4$ ha anch'esso tre contatti, con forze $35$, $34$ e $34$. I contatti
  del $4$ reinvestono di più l'uno nell'altro, quindi il vincolo sale.
  Arrotondato a tre decimali, come nel report, CT vale $0{,}863$ per il $1$ e
  $1{,}001$ per il $4$. **Un vincolo minore precede**: i membri $1$ e $2$
  condividono il rango $1$, i membri $3$ e $4$ il rango $2$.
- **CN.** Sommando scelte date e ricevute, i quattro membri hanno
  rispettivamente $4, 4, 3, 3$ legami: per $k = 3$ nessuno viene eliminato,
  quindi l'intero gruppo è un nucleo di ordine $3$. Per $k = 4$ bisogna
  eliminare i membri $3$ e $4$; restano $1$ e $2$, con la sola scelta reciproca:
  due legami ciascuno, non quattro, e la sbucciatura prosegue fino a svuotare
  l'insieme. La CN è dunque $3$ per tutti e quattro. A parità di punteggio
  condividono il rango $1$, che è anche il rango massimo.
- **PC.** Per la centralità di grado entrante i primi tre sono $1$, $2$ e $4$:
  hanno tutti $2/3$. Sia per PageRank sia per autorità HITS i primi tre sono gli
  stessi, in ordine diverso. I membri $1$ e $4$ sono quindi nodi centrali: hanno
  PC $= 0$ e, poiché una distanza minore precede, rango $1$.
