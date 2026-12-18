---
title: Tipi di legami
order: 3
---

AB-Gram classifica i legami sociometrici a partire dalle **scelte e dai rifiuti
registrati** per ciascuna coppia di membri. Queste risposte si riferiscono alla
domanda e al momento della rilevazione: non descrivono necessariamente
un'amicizia, un conflitto stabile o tutti i sentimenti delle persone coinvolte.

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
«e» e $\lor$ significa «oppure».

Una **scelta senza rifiuto** è $a = 1 \land b = 0$; un **rifiuto senza scelta**
è $b = 1 \land a = 0$. Se entrambe le celle valgono $1$, la nomina è ambivalente
e non rientra in nessuno dei due casi. $a = 0 \land b = 0$ è solo l'assenza di
una nomina, non un'indifferenza dimostrata.

T1, T4 e T5 elencano la coppia una sola volta. T2, T3 e T6 elencano la direzione
`i → j`. Quando $j$ esprime sia una scelta sia un rifiuto verso $i$, la stessa
coppia può comparire in più tipi.

## 3 I sei tipi di legami sociometrici del report

### 3.1 T1 — Scelte reciproche

$i$ sceglie $j$ senza rifiutarlo, e $j$ sceglie $i$. La risposta inversa può
essere anche un rifiuto: conta la scelta, non l'assenza del rifiuto.

$$
a_{ij} = 1 \land b_{ij} = 0 \land a_{ji} = 1,
\quad\text{oppure}\quad
a_{ji} = 1 \land b_{ji} = 0 \land a_{ij} = 1
$$

Il report elenca la coppia una sola volta. Se $j$ rifiuta anche $i$, la coppia
appartiene anche a T5, elencata da chi sceglie verso chi rifiuta.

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

$i$ rifiuta $j$ senza sceglierlo, e $j$ rifiuta $i$. La risposta inversa può
essere anche una scelta: conta il rifiuto.

$$
b_{ij} = 1 \land a_{ij} = 0 \land b_{ji} = 1,
\quad\text{oppure}\quad
b_{ji} = 1 \land a_{ji} = 0 \land b_{ij} = 1
$$

Il report elenca la coppia una sola volta. Se $j$ sceglie anche $i$, la coppia
appartiene anche a T5, elencata `j → i`.

### 3.5 T5 — Scelte ricambiate da rifiuti

$i$ sceglie $j$ e $j$ rifiuta $i$. Il report elenca lo scambio una sola volta,
sempre da chi sceglie verso chi rifiuta.

$$
a_{ij} = 1 \land b_{ji} = 1 \land (b_{ij} = 0 \lor a_{ji} = 0)
$$

L'ultima condizione evita di elencare anche il verso opposto: se è $j$ a
scegliere e $i$ a rifiutare, la voce è `j → i`. Se chi sceglie rifiuta anche,
la voce resta in questa direzione solo quando l'altro non ricambia la scelta.
Nelle pagine individuali lo scambio è attribuito a entrambi i membri.

### 3.6 T6 — Preferenze intrapsichiche ambivalenti

$i$ esprime sia una scelta sia un rifiuto verso $j$, indipendentemente da ciò
che esprime $j$.

$$
a_{ij} = 1 \land b_{ij} = 1
$$

È una compresenza di risposte da contestualizzare, non una diagnosi di
«ambivalenza» della persona. Se $j$ esprime una sola risposta, la stessa coppia
compare anche in T1 (solo scelta) o in T4 (solo rifiuto), e in T5 orientata
verso chi rifiuta.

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
