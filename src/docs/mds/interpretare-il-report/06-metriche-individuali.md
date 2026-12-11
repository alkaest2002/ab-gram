---
title: Metriche individuali
order: 6
---

Le metriche individuali descrivono **la posizione di ciascun membro nel
gruppo**: chi è al centro dell'attenzione, chi è isolato, chi fa da ponte tra
gli altri. Si dividono in due famiglie:

- gli **indici di Moreno**, che contano in modo semplice le scelte e i rifiuti
  dati e ricevuti da ogni persona;
- le **metriche della social network analysis (SNA)** (limitatamente alla rete delle scelte),
  cioè dell'"analisi delle reti sociali", che descrivono diverse forme di posizione strutturale.

Le misure riguardano le nomine raccolte, nel gruppo e nel momento considerati:
non sono valutazioni della persona, diagnosi o prove di ruoli sociali stabili.

In tutte le formule, $n$ è il **numero di membri** del gruppo e $i$ indica il
membro di cui stiamo calcolando la metrica.

## 1 Indici di Moreno

Gli indici di Moreno si ricavano da semplici somme sulle righe e sulle colonne delle
tabelle che registrano scelte e rifiuti, dette _matrici di adiacenza_:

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

| Grafo     | Frecce             | Intervallo    |
| --------- | ------------------ | ------------- |
| Orientato | Seguite, in uscita | $0$ … $n - 1$ |

**Scelte date positive** ($gp_i$): quante scelte ha espresso.

$$
gp_i = \sum_{j} a_{ij}
$$

### 1.2 RP (scelte ricevute)

| Grafo     | Frecce              | Intervallo    |
| --------- | ------------------- | ------------- |
| Orientato | Seguite, in entrata | $0$ … $n - 1$ |

**Scelte ricevute positive** ($rp_i$): quante scelte ha ricevuto il membro $i$.
Più è alto, più il membro è scelto dai compagni.

$$
rp_i = \sum_{j} a_{ji}
$$

### 1.3 MP (scelte reciproche)

| Grafo     | Frecce                 | Intervallo    |
| --------- | ---------------------- | ------------- |
| Orientato | Seguite, nei due versi | $0$ … $n - 1$ |

**Reciprocità positiva** ($mp_i$): quante scelte del membro sono ricambiate,
cioè con quante persone c'è una scelta a vicenda.

$$
mp_i = \sum_{j} a_{ij} a_{ji}
$$

### 1.4 GR (rifiuti dati)

| Grafo     | Frecce             | Intervallo    |
| --------- | ------------------ | ------------- |
| Orientato | Seguite, in uscita | $0$ … $n - 1$ |

**Scelte date negative** ($gr_i$): quanti rifiuti ha espresso.

$$
gr_i = \sum_{j} b_{ij}
$$

### 1.5 RR (rifiuti ricevuti)

| Grafo     | Frecce              | Intervallo    |
| --------- | ------------------- | ------------- |
| Orientato | Seguite, in entrata | $0$ … $n - 1$ |

**Scelte ricevute negative** ($rr_i$): quanti rifiuti ha ricevuto.

$$
rr_i = \sum_{j} b_{ji}
$$

### 1.6 MR (rifiuti reciproci)

| Grafo     | Frecce                 | Intervallo    |
| --------- | ---------------------- | ------------- |
| Orientato | Seguite, nei due versi | $0$ … $n - 1$ |

**Reciprocità negativa** ($mr_i$): quanti rifiuti del membro sono ricambiati,
cioè con quante persone c'è un rifiuto a vicenda.

$$
mr_i = \sum_{j} b_{ij} b_{ji}
$$

Gli indici che seguono combinano questi conteggi con somme e differenze, per
rispondere a domande più specifiche.

### 1.7 IM (impatto)

| Grafo     | Frecce              | Intervallo       |
| --------- | ------------------- | ---------------- |
| Orientato | Seguite, in entrata | $0$ … $2(n - 1)$ |

**Impatto** ($im_i$): quante opinioni ha ricevuto in totale, positive e negative.
Dice **quanto il membro è "visibile"** agli occhi degli altri, indipendentemente
dal fatto che l'opinione sia buona o cattiva.

$$
im_i = rp_i + rr_i
$$

### 1.8 BL (bilancio)

| Grafo     | Frecce              | Intervallo           |
| --------- | ------------------- | -------------------- |
| Orientato | Seguite, in entrata | $-(n - 1)$ … $n - 1$ |

**Bilancio** ($bl_i$): la differenza tra scelte e rifiuti ricevuti. È positivo se
riceve più scelte che rifiuti, negativo nel caso opposto.

$$
bl_i = rp_i - rr_i
$$

### 1.9 EI (espressività)

| Grafo     | Frecce             | Intervallo       |
| --------- | ------------------ | ---------------- |
| Orientato | Seguite, in uscita | $0$ … $2(n - 1)$ |

**Espressività** ($ei_i$): **numero totale di opinioni espresse** dal membro
nella rilevazione.

$$
ei_i = gp_i + gr_i
$$

### 1.10 OR (orientamento)

| Grafo     | Frecce             | Intervallo           |
| --------- | ------------------ | -------------------- |
| Orientato | Seguite, in uscita | $-(n - 1)$ … $n - 1$ |

**Orientamento** ($or_i$): la differenza tra scelte e rifiuti espressi. È
positivo se il membro tende a scegliere più che a rifiutare, negativo se accade
il contrario.

$$
or_i = gp_i - gr_i
$$

### 1.11 AI (affiliazione)

| Grafo     | Frecce  | Intervallo               |
| --------- | ------- | ------------------------ |
| Orientato | Seguite | $-2(n - 1)$ … $2(n - 1)$ |

**Affiliazione** ($ai_i$): somma di bilancio e orientamento. Unisce in un solo
numero lo squilibrio tra nomine positive e negative, ricevute ed espresse.
Non misura direttamente la disponibilità personale ad accogliere gli altri.

$$
ai_i = bl_i + or_i
$$

### 1.12 II (influenza)

| Grafo     | Frecce  | Intervallo       |
| --------- | ------- | ---------------- |
| Orientato | Seguite | $0$ … $2(n - 1)$ |

**Influenza** ($ii_i$): scelte ricevute più scelte reciproche. Le scelte
ricambiate "pesano" quindi il doppio: è una scelta di costruzione dell'indice,
non una prova di solidità del legame o di influenza effettiva.

$$
ii_i = rp_i + mp_i
$$

### 1.13 Status sociometrico

| Grafo     | Frecce  | Intervallo       |
| --------- | ------- | ---------------- |
| Orientato | Seguite | Codici $0$ … $8$ |

Lo **status sociometrico** ($ss_i$) classifica
ogni membro in una di **nove categorie**, combinando due informazioni già viste,
l'impatto ricevuto (quanto il membro è visibile) e il bilancio tra scelte e
rifiuti (se prevalgono gli uni o le altre). Le categorie, con il relativo
codice e la dizione mostrata nel report, sono:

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

Le due colonne (categoria, etichetta nel report) esprimono lo **stesso risultato** con un intento diverso. La
**categoria** è la classificazione sociometrica in senso stretto, cioè
un'etichetta analitica riferita ai dati raccolti (ad esempio "rifiutato"). L'**etichetta nel
report** ne attenua la formulazione trasformandola in un _segnale_
o in un _indicatore_ (ad esempio "segnali di rifiuto"). Il report usa infatti
questa seconda forma per descrivere la posizione di un membro senza
attribuirgli un giudizio sociale definitivo e potenzialmente stigmatizzante.

Le categorie non formano una graduatoria. «Isolato» indica assenza di nomine
sia ricevute sia espresse; «ignorato» indica assenza di nomine ricevute, ma
presenza di nomine espresse. Per gli altri membri contano il livello relativo
dell'impatto e una regola di prevalenza tra scelte e rifiuti. Il bilancio
«neutro» usato per lo status non coincide necessariamente con $bl_i = 0$.

La regola che assegna il codice è più complessa delle formule viste finora,
perché procede in più passaggi successivi: ogni passaggio è matematicamente
semplice, ma nel loro insieme sono troppi per essere riassunti in una formula
leggibile. L'algoritmo è descritto nel documento successivo.

### 1.14 Un esempio svolto

Immaginiamo un gruppo di quattro membri, con le seguenti matrici delle scelte
($A$) e dei rifiuti ($B$):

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

Prendiamo il membro $1$. Sulla prima riga di $A$ leggiamo le sue due scelte date ($2$ e $3$): GP vale $2$. Sulla prima colonna leggiamo le due scelte ricevute ($2$ e $4$): anche RP vale $2$. Solo il membro $2$ compare in entrambi i conteggi, quindi MP vale $1$.

| Metrica                         | Membro 1 | Membro 2 | Membro 3 | Membro 4 |
| ------------------------------- | :------: | :------: | :------: | :------: |
| Scelte date positive ($gp$)     |    2     |    2     |    2     |    1     |
| Scelte date negative ($gr$)     |    1     |    1     |    1     |    1     |
| Scelte ricevute positive ($rp$) |    2     |    2     |    1     |    2     |
| Scelte ricevute negative ($rr$) |    1     |    1     |    1     |    1     |
| Reciprocità positiva ($mp$)     |    1     |    1     |    0     |    0     |
| Reciprocità negativa ($mr$)     |    0     |    0     |    0     |    0     |
| Impatto ($im$)                  |    3     |    3     |    2     |    3     |
| Bilancio ($bl$)                 |    1     |    1     |    0     |    1     |
| Espressività ($ei$)             |    3     |    3     |    3     |    2     |
| Orientamento ($or$)             |    1     |    1     |    1     |    0     |
| Affiliazione ($ai$)             |    2     |    2     |    1     |    1     |
| Influenza ($ii$)                |    3     |    3     |    1     |    2     |

I membri $1$ e $2$ si distinguono per questi indici: sono gli unici ad avere una scelta
reciproca (si scelgono tra loro) e hanno i valori più alti di affiliazione e
influenza. Il membro $3$ è invece il meno scelto e con il bilancio più basso.
Con gli impatti ordinati $[2, 3, 3, 3]$, largest gap individua una sola coda bassa:
il membro $3$ è marginale (codice $2$). Gli altri tre restano nella fascia media
e hanno status ambivalente (codice $7$).

## 2 Metriche SNA

Le centralità misurano **quanto un nodo è importante nella rete del gruppo**.
In questo contesto la rete è un **grafo orientato**: ogni membro è un _nodo_ (un
punto) e ogni scelta è una _freccia_ che va da chi sceglie a chi è scelto.
Esistono molti modi di definire l'"importanza", e ogni centralità ne misura uno
diverso: chi ha più legami, chi è più vicino a tutti, chi fa da ponte, chi è
scelto da persone a loro volta importanti.

Sotto ogni titolo una tabella riassume il grafo usato, se le frecce vengono
seguite e l'intervallo dei valori.

Un'avvertenza sulla notazione: in questa sezione $d(i)$ e $d(i,j)$ (con le
parentesi) indicano rispettivamente il **numero di legami** di un nodo e la
**distanza** tra due nodi, e non vanno confusi con $b_{ij}$ (senza parentesi),
che nella sezione precedente indicava il rifiuto.

Con meno di due membri, le metriche SNA individuali non vengono calcolate:
valore e rango non sono disponibili. L'intermediazione vale
$0$ anche con due membri, perché non esistono coppie di altri nodi tra cui
fare da intermediario; la sua formula normalizzata si applica per $n \ge 3$.

### 2.1 DG (grado entrante)

| Grafo     | Frecce              | Intervallo |
| --------- | ------------------- | ---------- |
| Orientato | Seguite, in entrata | $0$ … $1$  |

La **centralità di grado entrante** conta le scelte ricevute dal membro,
rapportate al numero di altri membri ($n-1$). Vale $1$ quando il membro è
scelto da tutti gli altri.

$$
C_D^{\text{in}}(i) = \frac{d_{\text{in}}(i)}{n - 1} = \frac{rp_i}{n - 1}
$$

$d_{\text{in}}(i)$ è il numero di frecce che arrivano al membro. Il riquadro
**DG** non riporta il conteggio grezzo delle scelte ricevute, né il grado
uscente o totale.

### 2.2 PK (PageRank)

| Grafo     | Frecce  | Intervallo                                                                              |
| --------- | ------- | --------------------------------------------------------------------------------------- |
| Orientato | Seguite | Almeno $\dfrac{1 - \alpha}{n}$, e minore di $1$. La somma dei PageRank del gruppo è $1$ |

Il **PageRank** (l'algoritmo ideato per ordinare le pagine web) dà importanza ai
legami ricevuti **in base all'importanza di chi li esprime**: essere scelti da
una persona molto scelta vale più che essere scelti da una persona che nessuno
sceglie. Nella formula, $\text{In}(i)$ è l'insieme dei membri che scelgono $i$ e
$d_{\text{out}}(j)$ è il numero di persone scelte da $j$: l'importanza di $j$
viene quindi **divisa** tra tutti coloro che $j$ sceglie.

Il parametro $\alpha = 0.85$ si può immaginare così: una persona che passa da un
membro all'altro seguendo le frecce lo fa nell'$85\\%$ dei casi, mentre nel
restante $15\\%$ salta a un membro a caso (da qui il termine $\frac{1 - \alpha}{n}$).

Poiché l'importanza di ciascun membro dipende da quella degli altri, il calcolo
procede per approssimazioni successive, fino a quando i valori si stabilizzano.

$$
PR(i) = \frac{1 - \alpha}{n} + \alpha \sum_{j \in \text{In}(i)} \frac{PR(j)}{d_{\text{out}}(j)}, \qquad \alpha = 0.85
$$

Questa forma vale quando ogni nodo ha almeno un legame uscente. Se ci sono
nodi senza uscite, l'implementazione redistribuisce uniformemente la loro massa:
al secondo membro si aggiunge $\frac{\alpha}{n}\sum_{j:\,d_{\text{out}}(j)=0} PR(j)$.

I valori sono quote di una stessa massa: sommati su tutti i membri danno $1$.
Nessuno scende sotto $\dfrac{1 - \alpha}{n}$, la quota del salto a caso, e
nessuno arriva a $1$: quella quota resta distribuita su tutto il gruppo.

### 2.3 HA e HU (autorità e hub HITS)

| Grafo     | Frecce  | Intervallo                                                                                        |
| --------- | ------- | ------------------------------------------------------------------------------------------------- |
| Orientato | Seguite | $0$ … $1$ se converge e c'è almeno un legame; somma $1$. Senza legami, $0$. **—** se non converge |

**HITS** distingue **due ruoli complementari** che un membro può avere
contemporaneamente:

- l'**autorità** ($a$): riceve legami da nodi con punteggio _hub_ elevato;
- l'**hub** ($h$): esprime legami verso nodi con punteggio di autorità elevato.

Sono ruoli matematici complementari: non indicano che qualcuno sappia scegliere
«bene», scelga le persone «giuste» o possieda autorità effettiva nel gruppo.

Le due definizioni si richiamano a vicenda ($\text{Out}(i)$ è l'insieme dei
membri scelti da $i$) e, come per il PageRank, i valori si calcolano per
approssimazioni successive, con normalizzazione dei punteggi. Le relazioni
seguenti indicano **proporzionalità**, non uguaglianza tra i punteggi finali:
le somme vengono normalizzate e, al termine, autorità e hub hanno ciascuno
somma $1$ sull'insieme dei membri.

$$
a(i) \propto \sum_{j \in \text{In}(i)} h(j), \qquad h(i) \propto \sum_{j \in \text{Out}(i)} a(j)
$$

Se la rete non ha legami, entrambi i punteggi valgono zero. Se HITS non converge, il report mostra **—** per valore e rango.

### 2.4 BT (intermediazione)

| Grafo     | Frecce  | Intervallo |
| --------- | ------- | ---------- |
| Orientato | Seguite | $0$ … $1$  |

La **centralità di intermediazione** misura quanto il membro **fa da ponte**:
quante volte si trova sulla strada più breve tra due altri membri. Chi ha
un valore alto occupa una posizione di potenziale raccordo nella rete rilevata:
non significa necessariamente che controlli le informazioni o che queste
circolino seguendo le nomine. Nella formula, $\sigma_{st}$ è il numero di percorsi più brevi da $s$ a
$t$, e $\sigma_{st}(i)$ è il numero di quelli che passano per $i$; il rapporto
tra i due dice quale "quota" dei percorsi passa dal membro $i$. La somma considera solo coppie ordinate di membri distinti, entrambi diversi da $i$,
per cui esiste un percorso da $s$ a $t$ ($\sigma_{st}>0$).
Il denominatore $(n-1)(n-2)$ è il numero di coppie ordinate possibili e serve a
riportare il risultato tra $0$ e $1$. Con meno di tre membri nessuno può fare da ponte e il valore è $0$.

$$
C_B(i) = \frac{\sum_{s,t \ne i,\;s \ne t,\;\sigma_{st}>0} \frac{\sigma_{st}(i)}{\sigma_{st}}}{(n-1)(n-2)}
$$

### 2.5 Vicinanza in entrata (CL) e in uscita (BD)

| Formula | Grafo     | Frecce              | Intervallo |
| ------- | --------- | ------------------- | ---------- |
| CL      | Orientato | Seguite, in entrata | $0$ … $1$  |
| BD      | Orientato | Seguite, in uscita  | $0$ … $1$  |

La **centralità di vicinanza in entrata (CL)** misura quanto il membro è **vicino** agli altri,
nella direzione dei legami **entranti**: l'implementazione considera quanti
pochi passaggi servono agli altri per raggiungere $i$ seguendo le frecce.
Nella formula, $R_i$ è l'insieme degli altri membri che possono raggiungere $i$,
$|R_i|$ ne è il numero e $d(j,i)$ è la lunghezza del percorso più breve da $j$
a $i$. La correzione di **Wasserman–Faust** moltiplica l'inverso della distanza
media per la quota di altri membri che possono raggiungere $i$, anche indirettamente.
Se tutti possono raggiungerlo, il valore non cambia; se nessuno può raggiungerlo, vale $0$.

$$
C_C(i) = \frac{|R_i|}{n-1} \cdot \frac{|R_i|}{\sum_{j \in R_i} d(j,i)}
$$

Per esempio, nella catena $A \to B \to C$, sia $B$ sia $C$ ricevono una scelta diretta (RP = 1).
Solo $A$ può raggiungere $B$, in un passo: la vicinanza di $B$ è $1/2$.
Entrambi gli altri membri raggiungono $C$, in due passi da $A$ e in uno da $B$: la vicinanza di $C$ è $2/3$.

Per la **vicinanza in uscita (BD, broadcast)** la domanda si inverte: quali altri membri può raggiungere $i$ seguendo le frecce, e in quanti passi? AB-Gram calcola la stessa CL sul grafo a frecce invertite. Sul grafo originale contano quindi le distanze da $i$ agli altri e la correzione di Wasserman–Faust usa la quota di altri membri raggiungibili da $i$.

Nella stessa catena, $A$ raggiunge $B$ in un passo e $C$ in due, ma nessuno raggiunge $A$: per $A$ si ha **BD = $2/3$ e CL = $0$**. All'estremo opposto, $C$ non raggiunge nessuno: per $C$ si ha **BD = $0$ e CL = $2/3$**.

### 2.6 BC (centralità di ponte)

| Grafo     | Frecce  | Intervallo                          |
| --------- | ------- | ----------------------------------- |
| Orientato | Seguite | $0$ … meno di $1$, punteggio grezzo |

Quanto dipende la coesione del gruppo da una singola scelta data o ricevuta dal membro? La **centralità di ponte** di Valente e Fujimoto (2010) misura la perdita media di coesione quando si toglie una di queste frecce alla volta. A differenza di BT, non conta i percorsi più brevi che attraversano il membro: conta quanto si allungano o si interrompono i percorsi nella rete delle scelte.

Per calcolare la coesione si considerano tutte le coppie ordinate di membri distinti: un percorso minimo di un passo contribuisce con 1, uno di due passi con ½, una destinazione irraggiungibile con 0. La coesione è la media di questi contributi. Per ogni freccia del membro si confronta la coesione della rete originale con quella della rete senza quella freccia; **BC** è la media delle differenze. Due scelte reciproche si valutano separatamente. Le autoscelte sono ignorate e chi ha meno di due vicini distinti ha BC pari a zero.

Nella catena A → B → C, la coesione è (1 + 1 + ½)/6 = 5/12. Togliendo una qualsiasi delle due frecce resta una sola coppia raggiungibile: la coesione scende a 1/6. Per B entrambe le perdite valgono 1/4, quindi anche BC vale 1/4; per A e C vale zero. Il report mostra il **punteggio grezzo**: è utile per confrontare i membri dello stesso gruppo, non come valore normalizzato tra reti di dimensione o densità diversa.

### 2.7 CN (coreness)

| Grafo     | Frecce      | Intervallo       |
| --------- | ----------- | ---------------- |
| Orientato | Non seguite | $0$ … $2(n - 1)$ |

La **CN** si calcola considerando la rete delle scelte, non quella dei rifiuti. La coreness è il più alto valore di $k$ per cui il membro appartiene a un nucleo dove ciascuno ha almeno $k$ legami con gli altri membri del nucleo. Si contano solo le scelte date e ricevute **all’interno del nucleo**: una scelta reciproca vale due legami per ciascuno dei due membri. Un membro isolato ha CN pari a $0$.

### 2.8 LC (clustering locale)

| Grafo         | Frecce      | Intervallo |
| ------------- | ----------- | ---------- |
| Non orientato | Non seguite | $0$ … $1$; |

Il **clustering locale** indica quanto sono collegati tra loro i vicini di un membro nella rete delle scelte. Sono vicini sia i membri che lo scelgono sia quelli che lui sceglie. Con $k$ vicini distinti ci sono $k(k-1)/2$ coppie possibili: **LC** è la frazione di queste coppie unite da almeno una scelta, in qualunque direzione. Una scelta reciproca conta una sola volta.

Per esempio, con tre vicini e una sola coppia collegata, LC vale $1/3$. Se nessuna coppia è collegata, vale $0$. Con meno di due vicini non ci sono coppie da confrontare: il report mostra **—** per il valore e per il rango, non uno zero.

### 2.9 PC (distanza dai nodi centrali)

| Grafo     | Frecce             | Intervallo    |
| --------- | ------------------ | ------------- |
| Orientato | Seguite, in uscita | $0$ … $n - 1$ |

**PC** indica il numero minimo di passi necessari per raggiungere un nodo centrale seguendo le frecce delle scelte.

Per individuare i nodi centrali, l'app prende fino a tre membri per ciascuna di tre misure: centralità di grado entrante (la stessa misura del riquadro DG, cioè le scelte ricevute), PageRank e autorità HITS. Per ogni misura considera i punteggi finiti più alti; a parità di punteggio mantiene l'ordine dei membri. Chi compare in più elenchi conta una sola volta.

Se Ada sceglie Bruno e Bruno sceglie Carla, che è un nodo centrale, Ada può raggiungere Carla in due passi. Se Ada non è centrale e non sceglie direttamente alcun nodo centrale, il suo PC è quindi 2. **Una distanza minore precede una maggiore**: i nodi centrali hanno PC 0 e rango 1. Se da un membro non parte alcun percorso verso un nodo centrale, PC e rango non sono disponibili.

### 2.10 Un esempio svolto

Riprendiamo il gruppo di quattro membri di prima, usando solo la matrice delle
scelte $A$ (le frecce sono: $1 \to 2$, $1 \to 3$, $2 \to 1$, $2 \to 4$,
$3 \to 2$, $3 \to 4$, $4 \to 1$). La tabella segue l’ordine del report. Per PK, HA e HU sono riportati i valori dopo la convergenza, arrotondati a tre decimali.

| Metrica                         |       Membro 1       |       Membro 2       |         Membro 3         |         Membro 4         |
| ------------------------------- | :------------------: | :------------------: | :----------------------: | :----------------------: |
| DG — Grado entrante             | $2/3 \approx 0{,}67$ | $2/3 \approx 0{,}67$ |   $1/3 \approx 0{,}33$   |   $2/3 \approx 0{,}67$   |
| PK — PageRank                   |        0,337         |        0,258         |          0,181           |          0,224           |
| HA — Autorità HITS              |        0,227         |        0,305         |          0,121           |          0,347           |
| HU — Hub HITS                   |        0,227         |        0,305         |          0,347           |          0,121           |
| BT — Intermediazione            |    $3/6 = 0{,}50$    | $1/6 \approx 0{,}17$ | $0{,}5/6 \approx 0{,}08$ | $0{,}5/6 \approx 0{,}08$ |
| CL — Vicinanza in entrata       |    $3/4 = 0{,}75$    |    $3/4 = 0{,}75$    |      $3/5 = 0{,}60$      |      $3/4 = 0{,}75$      |
| BD — Vicinanza in uscita        |        $3/4$         |        $3/4$         |          $3/4$           |          $3/5$           |
| BC — Centralità di ponte        |         1/9          |         1/18         |          19/216          |          19/216          |
| LC                              |          1           |          1           |            1             |            1             |
| CN                              |          3           |          3           |            3             |            3             |
| PC — Distanza dai nodi centrali |          0           |          0           |            1             |            0             |

Qualche esempio di come si arriva ai numeri:

- **PageRank.** Il membro $1$ ha il PageRank più alto: lo scelgono il $2$ e il $4$, e
  il $4$ ha _come unica scelta_ proprio il $1$, quindi gli cede tutta la propria
  importanza. Come verifica, per il membro $1$ si ha
  $PR(1) = \frac{0{,}15}{4} + 0{,}85\left(\frac{PR(2)}{2} + \frac{PR(4)}{1}\right)
  \approx 0{,}0375 + 0{,}85\,(0{,}128887 + 0{,}223934) \approx 0{,}337$,
  dove il $2$ divide la propria importanza tra due scelte (il $1$ e il $4$),
  mentre il $4$ la dà tutta al $1$. Il membro $3$ ha il valore più basso perché
  riceve una sola scelta, e per di più da un membro che ne fa due.
- **HITS.** Il membro $4$ ha il **punteggio di autorità più alto**: è scelto da $2$ e $3$, che
  hanno punteggi hub elevati. Il membro $3$ ha invece il **punteggio hub più alto**: indica proprio il
  $2$ e il $4$, le due autorità più forti. Il membro $2$ ha punteggi elevati
  in entrambi i ruoli. Si noti la simmetria tra il $3$ e il $4$:
  i valori di autorità dell'uno coincidono con quelli di hub dell'altro, perché
  nel grafico i loro ruoli sono speculari.
- **Intermediazione del membro 1.** Il membro $1$ sta sull'unico percorso più
  breve tra $2$ e $3$, tra $4$ e $2$ e tra $4$ e $3$: contribuisce con $3$ al
  numeratore, che diviso per $(n-1)(n-2) = 6$ dà $0{,}50$. Il membro $1$ è
  dunque il nodo con maggiore intermediazione in questa rete: ad esempio, il membro $4$ sceglie soltanto
  lui, e tutte le sue strade verso gli altri passano da lì.
- **Vicinanza del membro 3.** Il membro $1$ lo raggiunge in un passo;
  il $2$ e il $4$ lo raggiungono in due passi, passando dal $1$. Quindi
  $|R_3| = 3$ e la somma delle distanze entranti è $1 + 2 + 2 = 5$, da cui
  $3/5$. È il valore più basso dell'esempio.
- **CN.** Sommando scelte date e ricevute, i quattro membri hanno rispettivamente $4, 4, 3, 3$ legami: l’intero gruppo è quindi un nucleo di ordine $3$. Per ottenere un nucleo di ordine $4$ bisognerebbe escludere i membri $3$ e $4$. Resterebbero $1$ e $2$, con la sola scelta reciproca: due legami ciascuno, non quattro. La CN è dunque $3$ per tutti e quattro. A parità di punteggio condividono il rango $1$, che è anche il rango massimo.

- **PC.** Per la centralità di grado entrante i primi tre sono $1, 2, 4$: hanno tutti $2/3$, e il $3$ resta fuori perché ha $1/3$. Sia per PageRank sia per autorità HITS i primi tre sono anch’essi $1, 2, 4$, in ordine diverso. Il $3$ non è quindi un nodo centrale. Raggiunge il $2$ e il $4$ in un passo, quindi ha PC $= 1$; gli altri tre hanno PC $= 0$. Nella classifica una distanza minore precede: i tre centri condividono il rango $1$ e il membro $3$ ha rango $2$, che è anche il rango massimo.

## 3 In sintesi: quale metrica scegliere?

**Parti dalla domanda, non dalla classifica.** Nell'esempio, i membri $1$ e $4$
ricevono entrambi due scelte: sono alla pari per RP e per grado entrante (DG).
Eppure il $1$ è primo per PageRank e il $4$ per autorità HITS. Non è una
contraddizione: DG conta ogni scelta allo stesso modo; PageRank tiene conto
anche di chi sceglie e di come ripartisce le proprie scelte; HITS distingue
chi viene scelto dagli hub (autorità) da chi sceglie le autorità (hub).

Per distinguere **vicinanza** e **intermediazione**, guarda gli estremi del
percorso. Per CL il membro è la **destinazione**: conta quanti altri possono
raggiungerlo e in quanti passaggi. La vicinanza può essere un buon indicatore del
**potenziale di diffusione** di un messaggio: se ogni passaggio richiede circa lo
stesso tempo, chi ha percorsi brevi verso molti membri può raggiungerli rapidamente.
Conta però il verso: se il messaggio segue le frecce delle nomine, serve la vicinanza
**in uscita (BD)**. Il CL entrante di AB-Gram descrive quel potenziale se il messaggio
viaggia nel verso opposto, da chi è scelto a chi lo sceglie; se tutte le nomine
sono reciproche, le due misure coincidono.

Per BT, invece, il membro è un **passaggio
intermedio** tra due altri. Anche con poche scelte ricevute può fare da ponte
tra due sottogruppi. È un ruolo potenziale: il report registra nomine, non
messaggi, e non dimostra che le informazioni seguano i percorsi più brevi.

| Metrica SNA                     | Domanda a cui risponde                                                                   | Valore alto significa                                                                                                       |
| ------------------------------- | ---------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| DG — Grado entrante             | Quante scelte riceve?                                                                    | È scelto da molti membri                                                                                                    |
| PK — PageRank                   | Chi lo sceglie ha a sua volta un PageRank alto?                                          | Riceve contributi elevati secondo PageRank                                                                                  |
| HA — HITS (autorità)            | Riceve legami da hub con punteggi alti?                                                  | Riceve legami da hub con punteggi alti                                                                                      |
| HU — HITS (hub)                 | Indica autorità con punteggi alti?                                                       | Indica nodi con alta autorità HITS                                                                                          |
| BT — Intermediazione            | Quanto fa da ponte tra gli altri?                                                        | Molti percorsi più brevi passano da lui                                                                                     |
| CL — Vicinanza                  | Quanto è facile raggiungerlo?                                                            | Molti membri lo raggiungono in pochi passaggi                                                                               |
| BD — Vicinanza in uscita        | Quanto facilmente raggiunge gli altri?                                                   | Raggiunge molti membri in pochi passaggi                                                                                    |
| BC — Centralità di ponte        | Quanto pesa una sua scelta sulla coesione?                                               | Togliere una sua scelta data o ricevuta riduce molto la coesione, in media                                                  |
| CN                              | A quale nucleo appartiene?                                                               | Nel nucleo ogni membro ha molti legami interni, dati o ricevuti                                                             |
| LC                              | Quanto sono collegati tra loro i suoi vicini?                                            | Molte coppie di vicini sono unite da almeno una scelta                                                                      |
| PC — Distanza dai nodi centrali | Quanti passi deve fare, seguendo le scelte, per raggiungere il nodo centrale più vicino? | Servono più passi: qui una distanza minore ha un rango migliore. Se nessun centro è raggiungibile, non si assegna un rango. |
