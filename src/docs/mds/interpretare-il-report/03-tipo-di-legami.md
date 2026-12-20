---
title: Tipi di legami
order: 3
---

La rete di un gruppo è fatta, prima di tutto, di **legami tra due persone**.
Ogni coppia di membri forma una diade: è l'unità più piccola della vita di un
gruppo e la base su cui si costruiscono tutte le strutture più ampie.

Un legame a due è spesso una **risorsa**. Quando la scelta è ricambiata offre
fiducia, sostegno e sicurezza, e rende più facile collaborare. Per un membro
poco integrato anche un solo legame reciproco può bastare per sentirsi parte del
gruppo, e può fargli da ponte verso altri compagni.

Un legame a due può anche essere **un problema**. Una scelta non ricambiata può
lasciare delusione o un senso di esclusione. Un rifiuto, soprattutto se
reciproco, può segnalare una tensione che pesa sull'intero gruppo. Anche un
legame positivo può diventare un limite quando è esclusivo: la coppia si chiude,
dipende solo da sé stessa e si allontana dagli altri. Infine, un rapporto può
essere ambiguo: una persona può scegliere e insieme rifiutare lo stesso
compagno, oppure scegliere qualcuno che invece la rifiuta. In questi casi è
difficile capire che cosa leghi davvero i due, sia per chi vive il rapporto sia
per chi lo osserva.

Per distinguere questi casi, AB-Gram legge ogni coppia secondo due aspetti:

- **il segno** di ciò che ciascun membro esprime: scelta, rifiuto, entrambi o
  nessuna nomina;
- **la reciprocità**, cioè il confronto tra ciò che $i$ esprime verso $j$ e ciò
  che $j$ esprime verso $i$.

Dalla combinazione di questi due aspetti nascono sei tipi di legame: scelte
ricambiate o non ricambiate, rifiuti unilaterali o reciproci, scelte ricambiate
da rifiuti, e scelte e rifiuti espressi insieme verso la stessa persona.

Questi tipi si basano sulle **scelte e sui rifiuti registrati** per ciascuna
coppia. Le risposte si riferiscono alla domanda e al momento della rilevazione:
non descrivono necessariamente un'amicizia, un conflitto stabile o tutti i
sentimenti delle persone coinvolte.

La direzione conta: `i → j` indica ciò che il membro $i$ esprime verso il membro
$j$. Per interpretarla, l'app AB-Gram considera anche la risposta nella
direzione opposta, `j → i`.

## 1 Le matrici delle scelte e dei rifiuti

Le risposte sono rappresentate da due **matrici di adiacenza** con gli stessi
membri sulle righe e sulle colonne:

- $a_{ij} = 1$ se $i$ sceglie $j$, altrimenti $0$; la matrice $A$ contiene le
  scelte;
- $b_{ij} = 1$ se $i$ rifiuta $j$, altrimenti $0$; la matrice $B$ contiene i
  rifiuti.

Ogni **riga** rappresenta le risposte espresse da un membro; ogni **colonna**
quelle ricevute. La diagonale è esclusa dall'analisi: non si considerano scelte
o rifiuti verso sé stessi.

Per esempio, $a_{12} = 1$ significa che il membro 1 sceglie il membro 2.
$b_{21} = 0$ significa invece che il membro 2 non ha espresso un rifiuto verso
il membro 1: **non significa che lo abbia scelto**.

> L'assenza di una nomina non dimostra indifferenza. Può dipendere dalla
> consegna, dal numero di risposte consentite o dalla mancata compilazione.

## 2 Come leggere le formule

Ogni formula dice quando una coppia di membri diversi, $i$ e $j$, rientra nel
tipo. Usa solo le quattro celle già definite: $a_{ij}$ e $b_{ij}$ per ciò che $i$
esprime verso $j$, $a_{ji}$ e $b_{ji}$ per la risposta inversa. $\land$ significa
«e».

Una **scelta senza rifiuto** è $a = 1 \land b = 0$; un **rifiuto senza scelta**
è $b = 1 \land a = 0$. $a = 0 \land b = 0$ è solo l'assenza di una nomina, non
un'indifferenza dimostrata. Se entrambe le celle valgono $1$, la stessa persona
ha espresso scelta e rifiuto: questo caso è T6 e va letto a parte.

Le formule di T1–T5 descrivono il caso in cui ogni direzione ha al più un segno.
T1, T4 e T5 elencano la coppia una sola volta; T2 e T3 elencano la direzione
`i → j`.

## 3 I sei tipi di legami sociometrici del report

### 3.1 T1 — Scelte reciproche

$i$ sceglie $j$ senza rifiutarlo, e $j$ sceglie $i$ senza rifiutarlo.

$$
a_{ij} = 1 \land b_{ij} = 0 \land a_{ji} = 1 \land b_{ji} = 0
$$

Il report elenca la coppia una sola volta, non le due direzioni.

### 3.2 T2 — Scelte non reciproche

$i$ sceglie $j$ senza rifiutarlo; $j$ non esprime né scelta né rifiuto verso
$i$.

$$
a_{ij} = 1 \land b_{ij} = 0 \land a_{ji} = 0 \land b_{ji} = 0
$$

### 3.3 T3 — Rifiuti non reciproci

$i$ rifiuta $j$ senza sceglierlo; $j$ non esprime né scelta né rifiuto verso
$i$.

$$
b_{ij} = 1 \land a_{ij} = 0 \land a_{ji} = 0 \land b_{ji} = 0
$$

### 3.4 T4 — Rifiuti reciproci

$i$ rifiuta $j$ senza sceglierlo, e $j$ rifiuta $i$ senza sceglierlo.

$$
b_{ij} = 1 \land a_{ij} = 0 \land b_{ji} = 1 \land a_{ji} = 0
$$

Il report elenca la coppia una sola volta, non le due direzioni.

### 3.5 T5 — Scelte ricambiate da rifiuti

$i$ sceglie $j$ senza rifiutarlo, e $j$ rifiuta $i$ senza sceglierlo. I due
segni sono opposti: non è una scelta reciproca né un rifiuto reciproco.

$$
a_{ij} = 1 \land b_{ij} = 0 \land b_{ji} = 1 \land a_{ji} = 0
$$

Il report elenca lo scambio una sola volta, sempre da chi sceglie verso chi
rifiuta: `i → j`, e non anche `j → i`. Nelle pagine individuali lo scambio è
attribuito a entrambi i membri.

### 3.6 T6 — Preferenze intrapsichiche ambivalenti

$i$ esprime sia una scelta sia un rifiuto verso $j$, indipendentemente da ciò
che esprime $j$. A differenza di T1–T5, qui la direzione ha due segni.

$$
a_{ij} = 1 \land b_{ij} = 1
$$

È una compresenza di risposte da contestualizzare, non una diagnosi di
«ambivalenza» della persona. La direzione ambivalente non è una scelta senza
rifiuto né un rifiuto senza scelta: non rientra da sola in T1–T5. Può però far
rientrare la stessa coppia in uno di quei tipi, se l'altra direzione ha un solo
segno. T1 vale anche se solo uno dei due sceglie senza rifiutare, purché
l'altro scelga comunque; T4 vale allo stesso modo per i rifiuti. T5 resta da
chi sceglie verso chi rifiuta, anche se chi sceglie rifiuta a sua volta, ma solo
quando l'altro non ricambia la scelta.

Prendiamo i membri $A$ e $B$. In tutti i casi $A$ esprime scelta e rifiuto
verso $B$; $B$ non è ambivalente. Le voci non sono coppie uniche: la stessa
coppia può comparire in più tipi.

#### 3.6.1 B sceglie soltanto A

<table class="[&_th]:w-px [&_th]:whitespace-nowrap [&_th]:font-semibold [&_th]:pe-3 [&_th]:align-baseline">
  <tbody>
    <tr><th scope="row">$A$ verso $B$</th><td>scelta e rifiuto</td></tr>
    <tr><th scope="row">$B$ verso $A$</th><td>solo scelta</td></tr>
    <tr><th scope="row">T6</th><td><code>A → B</code></td></tr>
    <tr><th scope="row">Anche</th><td>T1 e T5 <code>B → A</code></td></tr>
    <tr><th scope="row">Pagina generale</th><td>tre voci: T1, T5 e T6</td></tr>
    <tr><th scope="row">Pagine individuali</th><td>$A$ in T1, T5 e T6; $B$ in T1 e T5</td></tr>
  </tbody>
</table>

La scelta di $B$ è ricambiata, quindi la coppia è anche T1. Il rifiuto di $A$ la
mette anche in T5, elencato da chi sceglie verso chi rifiuta. T6 è attribuito
solo ad $A$, perché solo lui ha espresso la doppia nomina.

#### 3.6.2 B rifiuta soltanto A

<table class="[&_th]:w-px [&_th]:whitespace-nowrap [&_th]:font-semibold [&_th]:pe-3 [&_th]:align-baseline">
  <tbody>
    <tr><th scope="row">$A$ verso $B$</th><td>scelta e rifiuto</td></tr>
    <tr><th scope="row">$B$ verso $A$</th><td>solo rifiuto</td></tr>
    <tr><th scope="row">T6</th><td><code>A → B</code></td></tr>
    <tr><th scope="row">Anche</th><td>T4 e T5 <code>A → B</code></td></tr>
    <tr><th scope="row">Pagina generale</th><td>tre voci: T4, T5 e T6</td></tr>
    <tr><th scope="row">Pagine individuali</th><td>$A$ in T4, T5 e T6; $B$ in T4 e T5</td></tr>
  </tbody>
</table>

Il rifiuto di $B$ è ricambiato, quindi la coppia è anche T4. T5 resta `A → B`,
la stessa direzione di T6, perché $B$ non ricambia la scelta.

#### 3.6.3 B non nomina A

<table class="[&_th]:w-px [&_th]:whitespace-nowrap [&_th]:font-semibold [&_th]:pe-3 [&_th]:align-baseline">
  <tbody>
    <tr><th scope="row">$A$ verso $B$</th><td>scelta e rifiuto</td></tr>
    <tr><th scope="row">$B$ verso $A$</th><td>nessuna nomina</td></tr>
    <tr><th scope="row">T6</th><td><code>A → B</code></td></tr>
    <tr><th scope="row">Anche</th><td>nessuno</td></tr>
    <tr><th scope="row">Pagina generale</th><td>una voce: T6</td></tr>
    <tr><th scope="row">Pagine individuali</th><td>solo $A$, in T6</td></tr>
  </tbody>
</table>

Non c'è una direzione di un solo segno con cui combinare T6: la coppia non
compare in T1–T5. In particolare, T6 non diventa T2 o T3 solo perché l'altro
non ha risposto.

## 4 Fasce e conteggi

Il report raggruppa i legami sociometrici in tre fasce:

| Etichetta nel report                            | Tipo di legame |
| ----------------------------------------------- | -------------- |
| Legami sociometrici positivi                    | T1, T2         |
| Legami sociometrici potenzialmente problematici | T3             |
| Legami sociometrici problematici                | T4, T5, T6     |

Queste sono **etichette operative del report**, non giudizi sulle persone né
prove della qualità complessiva di una relazione. Vanno lette insieme alle
risposte di partenza, soprattutto nei casi di scelta e rifiuto compresenti.

Nella pagina generale T1, T4 e T5 contano una coppia una sola volta; T5 è
sempre elencato da chi sceglie verso chi rifiuta. T2, T3 e T6 contano una
direzione. Nelle pagine individuali il conteggio segue l'attribuzione al
membro: T1, T4 e T5 contano la coppia una volta per ciascun membro; T2, T3 e
T6 contano solo chi ha espresso la risposta.
