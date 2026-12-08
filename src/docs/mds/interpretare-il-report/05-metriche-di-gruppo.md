---
title: Metriche di gruppo
order: 5
---

Le metriche di gruppo **riassumono la struttura sociale con pochi numeri**.
Sono utili per confrontare gruppi diversi, oppure lo stesso gruppo in momenti
diversi, purché siano confrontabili le domande, i criteri di raccolta e i limiti
al numero di nomine. Dimensione del gruppo e partecipazione possono incidere
sui risultati: un valore, da solo, non descrive la qualità delle relazioni.

Le formule si riferiscono a reti dirette senza legami verso sé stessi e
considerano separatamente scelte e rifiuti, senza pesarne l'ordine.

### 1 Numero di nodi

Il numero di membri del gruppo. Nella formula, $V$ è l'insieme dei nodi e le
barre verticali $|\cdot|$ significano "quanti elementi contiene".

$$
N = |V|
$$

### 2 Numero di legami

Il numero di frecce presenti nel grafico, cioè il numero di scelte espresse
(oppure di rifiuti). Qui $\mathcal{E}$ è l'insieme dei legami.

$$
E = |\mathcal{E}|
$$

### 3 Legami reciproci

Un legame è **reciproco** quando esiste anche la freccia nella direzione opposta
(se $u$ sceglie $v$, anche $v$ sceglie $u$). La formula passa in rassegna ogni
legame $(u,v)$ e aggiunge $1$ se il legame di ritorno $(v,u)$ esiste, $0$ in
caso contrario. Il simbolo $\mathbf{1}[\dots]$ (detto _indicatore_) vale infatti
$1$ quando la condizione tra parentesi è vera e $0$ quando è falsa.

$$
E_{\leftrightarrow} = \sum_{(u,v)\in \mathcal{E}} \mathbf{1}[(v,u)\in \mathcal{E}]
$$

Attenzione: ogni coppia reciproca è formata da due legami, quindi viene contata
due volte. Il terzo conteggio nella prima riga del report mostra invece il numero di
coppie reciproche: si divide il numero di nomine ricambiate per due.

### 4 Legami uscenti ed entranti

Ogni membro esprime dei legami verso gli altri (le sue scelte o i suoi rifiuti)
e ne riceve dagli altri. Il numero di frecce che **partono** da un membro è il
suo _grado in uscita_ (o **legami uscenti**), mentre il numero di frecce che
**arrivano** a lui è il suo _grado in ingresso_ (o **legami entranti**). Se
$a_{ij}$ vale $1$ quando $i$ sceglie $j$ e $0$ altrimenti:

$$
d_i^{\text{out}} = \sum_j a_{ij},
\qquad
d_i^{\text{in}} = \sum_j a_{ji}
$$

Invece di elencare il grado di ogni membro, il report riassume la distribuzione
di questi valori con una **sintesi a cinque numeri**: minimo, primo quartile,
mediana, terzo quartile e massimo. Il report mostra una riga per i legami uscenti e una per quelli entranti:

- **min** — il grado più piccolo osservato tra i membri;
- **Q1** (primo quartile) — il valore al di sotto del quale si colloca il 25%
  dei gradi;
- **mediana** — il valore centrale: metà dei membri ha un grado minore o uguale
  a questo valore e l'altra metà maggiore o uguale;
- **Q3** (terzo quartile) — il valore al di sotto del quale si colloca il 75%
  dei gradi;
- **max** — il grado più grande osservato tra i membri.

I quartili sono calcolati con interpolazione lineare: possono quindi essere
frazionari anche se i gradi sono interi. Nella tabella del report, però, Q1 e Q3
sono arrotondati all'intero più vicino; la mediana mantiene il valore calcolato.
Con pochi membri o molti valori uguali, le percentuali indicate non
corrispondono necessariamente a quote esatte di persone.

### 5 Densità

Indica **quanto la rete è "fitta"**: è il rapporto tra i legami che ci sono e
quelli che potrebbero esserci. Vale $1$ in un grafico completo (tutti hanno
scelto tutti) e $0$ in un grafico senza legami.

$$
\Delta = \frac{E}{N(N-1)}
$$

### 6 Frammentazione

È la quota di coppie di membri tra cui non esiste alcun percorso, neppure
indiretto, ignorando la direzione delle frecce. Se le componenti connesse
hanno dimensioni $s_i$ e il gruppo ha $N \ge 2$ membri:

$$
F = 1 - \frac{\sum_i s_i(s_i-1)}{N(N-1)}
$$

Vale $0$ se tutti i membri sono collegati da percorsi, anche quando la densità
è bassa; vale $1$ se tutti sono isolati.

### 7 Centralizzazione

Indica **quanto i legami ricevuti si concentrano su un membro**. Ogni nodo ha una
_centralità_ $C_i$, un valore che descrive la sua posizione strutturale (ad
esempio in base a quante scelte riceve); $C_{\max}$ è la centralità più alta
del gruppo. In questa sezione $C_i$ è il numero di scelte ricevute dal nodo $i$
(centralità di grado in ingresso): con questa scelta il denominatore $(N-1)^2$ è
il valore massimo possibile, raggiunto nella stella (una persona riceve $N-1$
scelte, tutte le altre nessuna). La formula misura quanto gli altri nodi restano distanti dal più
centrale. Vale $0$ se tutti i nodi sono ugualmente centrali, $1$ se tutto è
concentrato in un unico nodo (come in una "stella", con una persona al centro e
tutte le altre collegate solo a lei).

$$
C = \frac{\sum_{i=1}^{N} (C_{\max} - C_i)}{(N - 1)^2}
$$

### 8 Reciprocità

Indica **quanta parte dei legami viene ricambiata**: è il rapporto tra i legami
ricambiati e tutti i legami presenti. Non misura l'intensità o la stabilità
dei legami sociometrici. Se non ci sono legami, il programma restituisce $0$ per
convenzione, non perché siano state osservate scelte non ricambiate.

$$
R = \frac{\sum_{i,j} a_{ij} a_{ji}}{\sum_{i,j} a_{ij}}
$$

### 9 Transitività

Misura la tendenza dei "vicini" di un nodo a essere collegati anche tra loro:
in altre parole, se $A$ è collegato a $B$ e a $C$, quanto è probabile che anche
$B$ e $C$ siano collegati? È il _coefficiente di clustering globale_: descrive
la chiusura dei collegamenti, non dimostra l'esistenza di amicizie. Nella formula, $t_{\triangle}$ è il numero di **triangoli** presenti
nella rete (tre membri tutti collegati tra loro) e $d_v$ è il **numero di
legami** del nodo $v$ (grado, calcolato sul grafico non orientato: due membri
sono collegati se almeno uno dei due sceglie l'altro); il termine $\binom{d_v}{2}$ conta in quanti modi si
possono scegliere due dei suoi vicini. Il risultato vale $1$ quando ogni terna
di nodi collegati forma un triangolo.

$$
T = \frac{3 t_{\triangle}}{\sum_{v \in V} \binom{d_v}{2}}
$$

### 10 Indice di coesione

L'indice di coesione descrive **la presenza di scelte reciproche** nel gruppo.
È un indicatore strutturale, non una misura completa dell'unità o del benessere
del gruppo. Qui $a_{ij}$ vale $1$ se $i$ sceglie $j$ e $0$ altrimenti, così il
prodotto $a_{ij}a_{ji}$ vale $1$ solo quando la scelta è ricambiata. Il
numeratore $\sum_{i,j} a_{ij}a_{ji}$ è esattamente il numero di legami
reciproci $E_{\leftrightarrow}$ descritto sopra (ogni coppia ricambiata conta
per due). Si distinguono due versioni, che rispondono a domande diverse.

**Coesione di tipo I.** Rapporto tra le scelte reciproche e tutte le scelte
_possibili_: misura quanto il gruppo è coeso rispetto a quanto potrebbe esserlo.
Vale $1$ quando tutti si scelgono a vicenda e $0$ quando nessuna scelta è
ricambiata. Il denominatore $N(N-1)$ è il numero di scelte possibili (ogni
membro può scegliere ogni altro).

$$
Coh_I = \frac{\sum_{i,j} a_{ij} a_{ji}}{N(N-1)}
$$

**Coesione di tipo II.** Rapporto tra le scelte reciproche e le scelte
effettivamente _espresse_: misura quanta parte delle scelte fatte viene
ricambiata, senza tener conto di quante scelte si sarebbero potute fare.
Coincide con l'_indice di reciprocità_ della rete, ossia con la stessa misura
di reciprocità vista sopra applicata alle scelte.

$$
Coh_{II} = \frac{\sum_{i,j} a_{ij} a_{ji}}{\sum_{i,j} a_{ij}}
$$

### 11 Indice di conflitto

L'indice di conflitto è il "gemello" della coesione applicato ai rifiuti:
descrive **la presenza di rifiuti reciproci rilevati**. Non misura tutte le
forme di conflitto e non consente, da solo, di dedurre tensioni effettive. Qui $b_{ij}$
vale $1$ se $i$ rifiuta $j$ e $0$ altrimenti, quindi $b_{ij}b_{ji}$ vale $1$
solo quando il rifiuto è ricambiato. Anche in questo caso si distinguono due
versioni.

**Conflitto di tipo I.** Rapporto tra i rifiuti reciproci e tutti i rifiuti
_possibili_: vale $1$ quando tutti si rifiutano a vicenda e $0$ quando nessun
rifiuto è ricambiato.

$$
Con_I = \frac{\sum_{i,j} b_{ij} b_{ji}}{N(N-1)}
$$

**Conflitto di tipo II.** Rapporto tra i rifiuti reciproci e i rifiuti
effettivamente _espressi_: misura quanta parte dei rifiuti fatti viene
ricambiata. Coincide con l'_indice di reciprocità_ della rete dei rifiuti,
ossia con la stessa misura di reciprocità vista sopra, applicata però ai
legami negativi.

$$
Con_{II} = \frac{\sum_{i,j} b_{ij} b_{ji}}{\sum_{i,j} b_{ij}}
$$

Per gli indici di tipo II, in assenza di scelte o di rifiuti il programma
restituisce $0$ per convenzione. Anche densità e centralizzazione valgono $0$
con meno di due nodi; la transitività vale $0$ se non ci sono terne connesse.
Questi casi vanno distinti da quelli in cui la struttura è osservabile ma la
misura risulta nulla. Anche gli indici di tipo I valgono $0$ per convenzione
con meno di due nodi.

Nel report, la riga «Indice di coesione» (o «Indice di conflitto») mostra il
**tipo I**. Il tipo II non ha una riga separata, perché coincide con la
«Reciprocità della rete» delle scelte (o dei rifiuti).

## 12 Un esempio svolto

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

Nella matrice $A$ ogni $1$ è una scelta ($1 \to 2$, $1 \to 3$, $2 \to 1$,
$2 \to 4$, $3 \to 2$, $3 \to 4$, $4 \to 1$); nella matrice $B$ ogni $1$ è un
rifiuto ($1 \to 3$, $2 \to 1$, $3 \to 4$, $4 \to 2$).

**Numero di nodi e di legami.** Il gruppo ha $N = 4$ nodi. Le frecce delle
scelte sono $7$, quindi $E = 7$.

**Legami reciproci.** L'unica coppia in cui $u$ sceglie $v$ _e_ $v$ sceglie
$u$ è quella dei membri $1$ e $2$ (ci sono sia $1 \to 2$ sia $2 \to 1$). I due
legami vengono contati entrambi, perciò $E_{\leftrightarrow} = 2$.

**Legami uscenti ed entranti.** I gradi in uscita sono $2$, $2$, $2$, $1$ (il
membro $4$ sceglie solo il membro $1$, tutti gli altri ne scelgono due); i gradi
in ingresso sono $2$, $2$, $1$, $2$ (il membro $3$ è scelto solo dal membro $1$).
In entrambi i casi la sintesi a cinque numeri è: minimo $1$, primo quartile
$1{,}75$, mediana $2$, terzo quartile $2$ e massimo $2$. Questi sono i valori
calcolati; nella tabella del report il primo quartile viene mostrato come $2$.

**Densità.** Il rapporto tra i legami presenti e quelli possibili, con
$N(N-1) = 4 \cdot 3 = 12$ legami possibili:

$$
\Delta = \frac{E}{N(N-1)} = \frac{7}{12} \approx 0{,}58
$$

È espressa più della metà delle scelte teoricamente possibili; non è una soglia
generale per definire una rete «fitta».

**Centralizzazione.** Usiamo come centralità $C_i$ il numero di scelte ricevute:
il membro $1$ ne riceve $2$ (dal $2$ e dal $4$), il $2$ ne riceve $2$ (dal $1$
e dal $3$), il $3$ ne riceve $1$ (dal $1$) e il $4$ ne riceve $2$ (dal $2$ e
dal $3$). Il massimo è $C_{\max} = 2$ e la somma delle distanze dal massimo è
$(2-2) + (2-2) + (2-1) + (2-2) = 1$. Dividendo per $(N-1)^2 = 9$:

$$
C = \frac{1}{9} \approx 0{,}11
$$

Le scelte ricevute sono distribuite in modo relativamente uniforme: tre membri
ne ricevono due e uno ne riceve una.

**Reciprocità.** Il numeratore $\sum_{i,j} a_{ij} a_{ji}$ è proprio
$E_{\leftrightarrow} = 2$, mentre il denominatore è $E = 7$:

$$
R = \frac{2}{7} \approx 0{,}29
$$

Meno di un terzo delle scelte viene ricambiato.

**Transitività.** Per questa misura guardiamo il grafico come _non orientato_,
cioè consideriamo solo se due membri sono collegati (in un senso o nell'altro).
Qui tutti e sei i possibili collegamenti tra coppie esistono (le frecce coprono
le coppie $\\{1,2\\}$, $\\{1,3\\}$, $\\{1,4\\}$, $\\{2,3\\}$, $\\{2,4\\}$, $\\{3,4\\}$),
quindi il grafico è completo: ogni terna di membri forma un triangolo,
$t_{\triangle} = \binom{4}{3} = 4$. Ogni nodo ha grado $d_v = 3$, quindi
$\sum_v \binom{d_v}{2} = 4 \cdot \binom{3}{2} = 12$:

$$
T = \frac{3 \cdot 4}{12} = 1
$$

Tutte le terne connesse sono chiuse nella proiezione non orientata. Questo
risultato non implica che le scelte siano tutte reciproche.

**Coesione.** La somma dei prodotti $a_{ij} a_{ji}$ vale $2$ (i due legami
reciproci tra $1$ e $2$). La coesione di tipo I la rapporta alle $N(N-1) = 12$
scelte possibili, quella di tipo II alle $7$ scelte espresse:

$$
Coh_I = \frac{2}{12} = \frac{1}{6} \approx 0{,}17,
\qquad
Coh_{II} = \frac{2}{7} \approx 0{,}29
$$

La coesione di tipo II coincide con la reciprocità, come previsto.

**Conflitto.** Nei rifiuti non c'è nessuna coppia reciproca
($\sum_{i,j} b_{ij} b_{ji} = 0$), quindi entrambi gli indici di conflitto
valgono $0$: non sono stati rilevati rifiuti reciproci, ma sono presenti
quattro rifiuti unilaterali. Il valore nullo non dimostra l'assenza di conflitti.

Riassumendo:

| Metrica                                  |                            Valore                            |
| ---------------------------------------- | :----------------------------------------------------------: |
| Numero di nodi ($N$)                     |                             $4$                              |
| Numero di legami ($E$)                   |                             $7$                              |
| Legami reciproci ($E_{\leftrightarrow}$) |                             $2$                              |
| Legami uscenti ed entranti               | min $1$ · $Q_1\, 1{,}75$ · mediana $2$ · $Q_3\, 2$ · max $2$ |
| Densità ($\Delta$)                       |                    $7/12 \approx 0{,}58$                     |
| Frammentazione ($F$)                     |              $0$ (tutti i membri sono connessi)              |
| Centralizzazione ($C$)                   |                     $1/9 \approx 0{,}11$                     |
| Reciprocità ($R$)                        |                     $2/7 \approx 0{,}29$                     |
| Transitività ($T$)                       |                             $1$                              |
| Coesione di tipo I ($Coh_I$)             |                     $1/6 \approx 0{,}17$                     |
| Coesione di tipo II ($Coh_{II}$)         |                     $2/7 \approx 0{,}29$                     |
| Conflitto di tipo I ($Con_I$)            |                             $0$                              |
| Conflitto di tipo II ($Con_{II}$)        |                             $0$                              |
