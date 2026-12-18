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

Le formule descrivono le matrici calcolate dal programma, non una direzione
scritta a mano. $A$ è la matrice delle scelte, $B$ quella dei rifiuti. Ogni cella
vale $1$ (vero) o $0$ (falso). Le operazioni sono cella per cella.

| Simbolo                  | Significato                                                                   |
| ------------------------ | ----------------------------------------------------------------------------- |
| $X \odot Y$              | « e »: la cella vale $1$ solo se vale $1$ in entrambe le matrici              |
| $X \lor Y$               | « o »: la cella vale $1$ se vale $1$ in almeno una delle due                  |
| $\neg X$                 | « non »: $1$ diventa $0$ e $0$ diventa $1$                                    |
| $X^{\mathsf T}$          | trasposta: la cella $(i,j)$ diventa la risposta di $j$ verso $i$              |
| $\operatorname{triu}(X)$ | solo le celle sopra la diagonale: ogni coppia una volta, in ordine di matrice |

Prima dei tipi si isolano le nomine di un solo segno e l'assenza di risposta
inversa:

$$
L = A \odot \neg B, \qquad
D = B \odot \neg A, \qquad
C = \neg A^{\mathsf T} \odot \neg B^{\mathsf T}
$$

$L$ è una scelta senza rifiuto, $D$ un rifiuto senza scelta, $C$ una risposta
inversa che non è né scelta né rifiuto. Una nomina ambivalente resta in $A$ e in
$B$, quindi non entra in $L$ né in $D$. Quando $j$ esprime sia una scelta sia un
rifiuto verso $i$, la stessa coppia può comparire in più tipi.

## 3 I sei tipi di legami sociometrici del report

### 3.1 T1 — Scelte reciproche

$i$ sceglie $j$ senza rifiutarlo, e $j$ sceglie $i$. La risposta inversa può
essere anche un rifiuto: conta la scelta, non l'assenza del rifiuto.

$$
\operatorname{triu}\big( (L \odot A^{\mathsf T}) \lor (L \odot A^{\mathsf T})^{\mathsf T} \big)
$$

Il report elenca la coppia una sola volta. Se $j$ rifiuta anche $i$, la coppia
appartiene anche a T5, elencata da chi sceglie verso chi rifiuta.

### 3.2 T2 — Scelte non reciproche

$i$ sceglie $j$ senza rifiutarlo; $j$ non esprime né scelta né rifiuto verso
$i$.

$$
L \odot C
$$

### 3.3 T3 — Rifiuti non reciproci

$i$ rifiuta $j$ senza sceglierlo; $j$ non esprime né scelta né rifiuto verso
$i$.

$$
D \odot C
$$

### 3.4 T4 — Rifiuti reciproci

$i$ rifiuta $j$ senza sceglierlo, e $j$ rifiuta $i$. La risposta inversa può
essere anche una scelta: conta il rifiuto.

$$
\operatorname{triu}\big( (D \odot B^{\mathsf T}) \lor (D \odot B^{\mathsf T})^{\mathsf T} \big)
$$

Il report elenca la coppia una sola volta. Se $j$ sceglie anche $i$, la coppia
appartiene anche a T5, elencata `j → i`.

### 3.5 T5 — Scelte ricambiate da rifiuti

$i$ sceglie $j$ senza rifiutarlo, e $j$ rifiuta $i$. Il report elenca lo
scambio una sola volta, sempre da chi sceglie verso chi rifiuta.

$$
P = L \odot B^{\mathsf T}, \qquad
Q = D \odot A^{\mathsf T}, \qquad
P \lor (Q^{\mathsf T} \odot \neg P)
$$

$P$ è la scelta ricambiata da un rifiuto. $Q^{\mathsf T}$ è lo stesso scambio letto
dal membro che rifiuta, tenuto solo dove $P$ non è già vero: se è $j$ a scegliere
e $i$ a rifiutare, la voce è `j → i` e non `i → j`. Nelle pagine individuali
lo scambio è attribuito a entrambi i membri.

### 3.6 T6 — Preferenze intrapsichiche ambivalenti

$i$ esprime sia una scelta sia un rifiuto verso $j$, indipendentemente da ciò
che esprime $j$.

$$
A \odot B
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
