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

Sotto ogni titolo una tabella riassume il grafo usato, se le frecce vengono
seguite e l'intervallo dei valori.

### 1 Numero di nodi

<table class="[&_th]:w-px [&_th]:whitespace-nowrap [&_th]:font-semibold [&_th]:pe-3 [&_th]:align-baseline">
  <tbody>
    <tr><th scope="row">Grafo</th><td>Orientato</td></tr>
    <tr><th scope="row">Frecce</th><td>Non usate</td></tr>
    <tr><th scope="row">Intervallo numerico</th><td>intero $\ge 0$</td></tr>
  </tbody>
</table>

Il numero di membri del gruppo. Nella formula, $V$ è l'insieme dei nodi e le
barre verticali $|\cdot|$ significano "quanti elementi contiene".

$$
n = |V|
$$

### 2 Numero di legami

<table class="[&_th]:w-px [&_th]:whitespace-nowrap [&_th]:font-semibold [&_th]:pe-3 [&_th]:align-baseline">
  <tbody>
    <tr><th scope="row">Grafo</th><td>Orientato</td></tr>
    <tr><th scope="row">Frecce</th><td>Non seguite</td></tr>
    <tr><th scope="row">Intervallo numerico</th><td>$0$ … $n(n-1)$</td></tr>
  </tbody>
</table>

Il numero di frecce presenti nel grafico, cioè il numero di scelte espresse
(oppure di rifiuti). Qui $\mathcal{E}$ è l'insieme dei legami.

$$
E = |\mathcal{E}|
$$

### 3 Legami reciproci

<table class="[&_th]:w-px [&_th]:whitespace-nowrap [&_th]:font-semibold [&_th]:pe-3 [&_th]:align-baseline">
  <tbody>
    <tr><th scope="row">Grafo</th><td>Orientato</td></tr>
    <tr><th scope="row">Frecce</th><td>Seguite, nei due versi</td></tr>
    <tr><th scope="row">Intervallo numerico</th><td>$0$ … $n(n-1)$, sempre pari</td></tr>
  </tbody>
</table>

Un legame è **reciproco** quando esiste anche la freccia nella direzione opposta
(se $i$ sceglie $j$, anche $j$ sceglie $i$). La formula passa in rassegna ogni
legame $(i,j)$ e aggiunge $1$ se il legame di ritorno $(j,i)$ esiste, $0$ in
caso contrario. Il simbolo $\mathbf{1}[\dots]$ (detto _indicatore_) vale infatti
$1$ quando la condizione tra parentesi è vera e $0$ quando è falsa.

$$
E_{\leftrightarrow} = \sum_{(i,j)\in \mathcal{E}} \mathbf{1}[(j,i)\in \mathcal{E}]
$$

Attenzione: ogni coppia reciproca è formata da due legami.

### 4 Legami uscenti ed entranti

<table class="[&_th]:w-px [&_th]:whitespace-nowrap [&_th]:font-semibold [&_th]:pe-3 [&_th]:align-baseline">
  <tbody>
    <tr><th scope="row">Grafo</th><td>Orientato</td></tr>
    <tr><th scope="row">Frecce</th><td>Seguite, in uscita e in entrata</td></tr>
    <tr><th scope="row">Intervallo numerico</th><td>$0$ … $n - 1$</td></tr>
  </tbody>
</table>

Ogni membro esprime dei legami verso gli altri (le sue scelte o i suoi rifiuti)
e ne riceve dagli altri. Il numero di frecce che **partono** da un membro è il
suo _grado in uscita_ (o **legami uscenti**), mentre il numero di frecce che
**arrivano** a lui è il suo _grado in ingresso_ (o **legami entranti**). Se
$a_{ij}$ vale $1$ quando $i$ sceglie $j$ e $0$ altrimenti:

$$
d_{\text{out}}(i) = \sum_j a_{ij},
\qquad
d_{\text{in}}(i) = \sum_j a_{ji}
$$

Sulla rete delle scelte questi gradi coincidono con gli indici individuali
$gp_i$ e $rp_i$; sulla rete dei rifiuti, con $gr_i$ e $rr_i$ (documento
successivo).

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
frazionari anche se i gradi sono interi. Nella tabella del report, però, Q1, mediana e Q3
sono arrotondati all'intero più vicino.

### 5 Densità

<table class="[&_th]:w-px [&_th]:whitespace-nowrap [&_th]:font-semibold [&_th]:pe-3 [&_th]:align-baseline">
  <tbody>
    <tr><th scope="row">Grafo</th><td>Orientato</td></tr>
    <tr><th scope="row">Frecce</th><td>Non seguite</td></tr>
    <tr><th scope="row">Intervallo numerico</th><td>$0$ … $1$; $0$ con meno di due nodi</td></tr>
  </tbody>
</table>

Indica **quanto la rete è "fitta"**: è il rapporto tra i legami che ci sono e
quelli che potrebbero esserci. Vale $1$ in un grafico completo (tutti hanno
scelto tutti) e $0$ in un grafico senza legami.

$$
\Delta = \frac{E}{n(n-1)}
$$

### 6 Frammentazione

<table class="[&_th]:w-px [&_th]:whitespace-nowrap [&_th]:font-semibold [&_th]:pe-3 [&_th]:align-baseline">
  <tbody>
    <tr><th scope="row">Grafo</th><td>Non orientato</td></tr>
    <tr><th scope="row">Frecce</th><td>Non seguite</td></tr>
    <tr><th scope="row">Intervallo numerico</th><td>$0$ … $1$; $0$ con meno di due nodi</td></tr>
  </tbody>
</table>

È la quota di coppie di membri tra cui non esiste alcun percorso, neppure
indiretto, ignorando la direzione delle frecce. Se le componenti connesse
hanno dimensioni $s_i$ e il gruppo ha $n \ge 2$ membri:

$$
F = 1 - \frac{\sum_i s_i(s_i-1)}{n(n-1)}
$$

Vale $0$ se tutti i membri sono collegati da percorsi, anche quando la densità
è bassa; vale $1$ se tutti sono isolati.

### 7 Centralizzazione

<table class="[&_th]:w-px [&_th]:whitespace-nowrap [&_th]:font-semibold [&_th]:pe-3 [&_th]:align-baseline">
  <tbody>
    <tr><th scope="row">Grafo</th><td>Orientato</td></tr>
    <tr><th scope="row">Frecce</th><td>Seguite, in entrata</td></tr>
    <tr><th scope="row">Intervallo numerico</th><td>$0$ … $1$; $0$ con meno di due nodi</td></tr>
  </tbody>
</table>

Indica **quanto i legami ricevuti si concentrano su un membro**. La centralità
di ciascun nodo è il suo grado in ingresso $d_{\text{in}}(i)$ (sezione 4);
$d_{\text{in}}^{\max}$ è il grado in ingresso più alto del gruppo. Con questa
scelta il denominatore $(n-1)^2$ è il valore massimo possibile, raggiunto nella
stella (una persona riceve $n-1$ legami, tutte le altre nessuno). La formula
misura quanto gli altri nodi restano distanti dal più centrale. Vale $0$ se tutti
i nodi sono ugualmente centrali, $1$ se tutto è concentrato in un unico nodo
(come in una "stella", con una persona al centro e tutte le altre collegate solo
a lei).

$$
C = \frac{\sum_{i=1}^{n} (d_{\text{in}}^{\max} - d_{\text{in}}(i))}{(n - 1)^2}
$$

### 8 Reciprocità

<table class="[&_th]:w-px [&_th]:whitespace-nowrap [&_th]:font-semibold [&_th]:pe-3 [&_th]:align-baseline">
  <tbody>
    <tr><th scope="row">Grafo</th><td>Orientato</td></tr>
    <tr><th scope="row">Frecce</th><td>Seguite, nei due versi</td></tr>
    <tr><th scope="row">Intervallo numerico</th><td>$0$ … $1$; $0$ se non ci sono legami</td></tr>
  </tbody>
</table>

Indica **quanta parte dei legami viene ricambiata**: è il rapporto tra i legami
ricambiati e tutti i legami presenti. Non misura l'intensità o la stabilità
dei legami sociometrici. Se non ci sono legami, il programma restituisce $0$ per
convenzione, non perché siano state osservate scelte non ricambiate.

$$
R = \frac{\sum_{i,j} a_{ij} a_{ji}}{\sum_{i,j} a_{ij}}
$$

### 9 Transitività

<table class="[&_th]:w-px [&_th]:whitespace-nowrap [&_th]:font-semibold [&_th]:pe-3 [&_th]:align-baseline">
  <tbody>
    <tr><th scope="row">Grafo</th><td>Non orientato</td></tr>
    <tr><th scope="row">Frecce</th><td>Non seguite</td></tr>
    <tr><th scope="row">Intervallo numerico</th><td>$0$ … $1$; $0$ se non ci sono terne connesse</td></tr>
  </tbody>
</table>

Misura la tendenza dei "vicini" di un nodo a essere collegati anche tra loro:
in altre parole, se $A$ è collegato a $B$ e a $C$, quanto è probabile che anche
$B$ e $C$ siano collegati? È il _coefficiente di clustering globale_: descrive
la chiusura dei collegamenti, non dimostra l'esistenza di amicizie. Nella formula, $t_{\triangle}$ è il numero di **triangoli** presenti
nella rete (tre membri tutti collegati tra loro) e $d(v)$ è il **numero di
legami** del nodo $v$ (grado, calcolato sul grafico non orientato: due membri
sono collegati se almeno uno dei due sceglie l'altro); il termine $\binom{d(v)}{2}$ conta in quanti modi si
possono scegliere due dei suoi vicini. Il risultato vale $1$ quando ogni terna
di nodi collegati forma un triangolo.

$$
T = \frac{3 t_{\triangle}}{\sum_{v \in V} \binom{d(v)}{2}}
$$

### 10 Indice di coesione

<table class="[&_th]:w-px [&_th]:whitespace-nowrap [&_th]:font-semibold [&_th]:pe-3 [&_th]:align-baseline">
  <tbody>
    <tr><th scope="row">Grafo</th><td>Orientato</td></tr>
    <tr><th scope="row">Frecce</th><td>Seguite, nei due versi</td></tr>
    <tr><th scope="row">Intervallo numerico</th><td>$0$ … $1$. Il tipo I vale $0$ con meno di due nodi; il tipo II vale $0$ se non ci sono scelte</td></tr>
  </tbody>
</table>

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
ricambiata. Il denominatore $n(n-1)$ è il numero di scelte possibili (ogni
membro può scegliere ogni altro).

$$
Coh_I = \frac{\sum_{i,j} a_{ij} a_{ji}}{n(n-1)}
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

<table class="[&_th]:w-px [&_th]:whitespace-nowrap [&_th]:font-semibold [&_th]:pe-3 [&_th]:align-baseline">
  <tbody>
    <tr><th scope="row">Grafo</th><td>Orientato</td></tr>
    <tr><th scope="row">Frecce</th><td>Seguite, nei due versi</td></tr>
    <tr><th scope="row">Intervallo numerico</th><td>$0$ … $1$. Il tipo I vale $0$ con meno di due nodi; il tipo II vale $0$ se non ci sono rifiuti</td></tr>
  </tbody>
</table>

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
Con_I = \frac{\sum_{i,j} b_{ij} b_{ji}}{n(n-1)}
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

Immaginiamo un gruppo di quattro membri e la matrice delle scelte $A$:

$$
A =
\begin{pmatrix}
0 & 1 & 1 & 0 \\\\
1 & 0 & 0 & 1 \\\\
0 & 1 & 0 & 1 \\\\
1 & 0 & 0 & 0
\end{pmatrix}
$$

Ogni $1$ è una scelta ($1 \to 2$, $1 \to 3$, $2 \to 1$, $2 \to 4$, $3 \to 2$,
$3 \to 4$, $4 \to 1$). Le formule delle sezioni 1–10 si applicano a questa rete.

Nel report i rapporti compaiono come percentuali con una cifra decimale; Q1,
mediana e Q3 sono arrotondati all'intero più vicino. La prima riga mostra le
coppie reciproche, cioè la metà di $E_{\leftrightarrow}$.

**Numero di nodi e di legami.** Il gruppo ha $n = 4$ nodi. Le frecce sono
sette, quindi $E = 7$.

**Legami reciproci.** L'unica coppia in cui la scelta esiste in entrambe le
direzioni è quella dei membri $1$ e $2$. I due legami vengono contati entrambi,
perciò $E_{\leftrightarrow} = 2$. Nel report compare $1$ coppia con scelta
reciproca.

**Legami uscenti ed entranti.** I gradi in uscita sono $2$, $2$, $2$, $1$ (il
membro $4$ sceglie solo il membro $1$); i gradi in ingresso sono $2$, $2$, $1$,
$2$ (il membro $3$ è scelto solo dal membro $1$). Ordinati, entrambi gli elenchi
sono $1, 2, 2, 2$. L'indice del quartile è $q(n-1)/100$: per il primo quartile
vale $0{,}25 \cdot 3 = 0{,}75$, quindi l'interpolazione tra $1$ e $2$ dà
$1 + 0{,}75 \cdot (2-1) = 1{,}75$. La mediana (indice $1{,}5$) e il terzo
quartile (indice $2{,}25$) cadono su valori già uguali a $2$. Minimo e massimo
sono $1$ e $2$. Nella tabella del report Q1, mediana e Q3 diventano $2$, $2$ e
$2$.

**Densità.** I legami possibili sono $n(n-1) = 12$:

$$
\Delta = \frac{7}{12} \approx 0{,}583
$$

Nel report compare come $58{,}3\%$. È più della metà delle scelte teoricamente
possibili; non è una soglia generale per definire una rete «fitta».

**Frammentazione.** Ignorando la direzione, le sette frecce coprono tutte le
sei coppie ($\{1,2\}$, $\{1,3\}$, $\{1,4\}$, $\{2,3\}$, $\{2,4\}$,
$\{3,4\}$). C'è una sola componente connessa, di dimensione $4$:

$$
F = 1 - \frac{4 \cdot 3}{4 \cdot 3} = 0
$$

Nel report compare come $0{,}0\%$. Il valore nullo dice che ogni coppia è
collegata da un percorso, non che la rete sia completa in senso orientato.

**Centralizzazione.** Le scelte ricevute sono $2$, $2$, $1$, $2$, quindi
$d_{\text{in}}^{\max} = 2$ e $\sum_i (d_{\text{in}}^{\max} - d_{\text{in}}(i)) = 1$. Il denominatore è
$(n-1)^2 = 9$:

$$
C = \frac{1}{9} \approx 0{,}111
$$

Nel report compare come $11{,}1\%$. Tre membri ne ricevono due e uno ne riceve
una.

**Reciprocità.** Il numeratore è $E_{\leftrightarrow} = 2$, il denominatore
$E = 7$:

$$
R = \frac{2}{7} \approx 0{,}286
$$

Nel report compare come $28{,}6\%$: meno di un terzo delle scelte è ricambiato.

**Transitività.** Sulla stessa proiezione non orientata, completa, ogni terna è
un triangolo: $t_{\triangle} = \binom{4}{3} = 4$. Ogni nodo ha grado $3$, quindi
$\sum_v \binom{d(v)}{2} = 4 \cdot \binom{3}{2} = 12$:

$$
T = \frac{3 \cdot 4}{12} = 1
$$

Nel report compare come $100{,}0\%$. La chiusura non implica che le scelte siano
tutte reciproche: dei sette legami solo due lo sono.

**Coesione.** Il numeratore è di nuovo $2$. Il tipo I lo rapporta alle $12$
scelte possibili, il tipo II alle $7$ scelte espresse:

$$
Coh_I = \frac{2}{12} = \frac{1}{6} \approx 0{,}167,
\qquad
Coh_{II} = \frac{2}{7} \approx 0{,}286
$$

Il report mostra il tipo I, come $16{,}7\%$. Il tipo II non ha una riga propria:
coincide con la reciprocità.

Riassumendo, per la rete delle scelte:

| Metrica                                  |                          Valore                          |
| ---------------------------------------- | :------------------------------------------------------: |
| Numero di nodi ($n$)                     |                           $4$                            |
| Numero di legami ($E$)                   |                           $7$                            |
| Legami reciproci ($E_{\leftrightarrow}$) |                     $2$ ($1$ coppia)                     |
| Legami uscenti ed entranti               | min $1$ · $Q_1\, 1{,}75$ · med $2$ · $Q_3\, 2$ · max $2$ |
| Densità ($\Delta$)                       |                   $7/12$ ($58{,}3\%$)                    |
| Frammentazione ($F$)                     |                     $0$ ($0{,}0\%$)                      |
| Centralizzazione ($C$)                   |                    $1/9$ ($11{,}1\%$)                    |
| Reciprocità ($R$)                        |                    $2/7$ ($28{,}6\%$)                    |
| Transitività ($T$)                       |                    $1$ ($100{,}0\%$)                     |
| Coesione di tipo I ($Coh_I$)             |                    $1/6$ ($16{,}7\%$)                    |
| Coesione di tipo II ($Coh_{II}$)         |              $2/7$, uguale alla reciprocità              |

Gli indici di conflitto non sono in tabella: l'esempio riporta solo le scelte,
quindi mancano le informazioni sui rifiuti. Senza quella matrice non si possono
calcolare né $Con_I$ né $Con_{II}$.
