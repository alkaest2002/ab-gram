---
title: Strutture interne
order: 4
---

Ogni gruppo, anche piccolo, tende a organizzarsi al proprio interno: alcuni
membri si cercano più spesso di altri, si formano coppie e piccoli gruppi, e
alcune persone fanno da ponte tra parti diverse della rete. Queste **strutture
interne** sono un tratto normale della vita di un gruppo. Non sono di per sé né
buone né cattive.

Spesso sono una **risorsa**. Offrono appartenenza e sostegno reciproco,
facilitano la collaborazione e danno ai membri dei punti di riferimento
stabili. Un gruppo con legami interni solidi affronta più facilmente compiti
comuni e momenti di difficoltà.

Possono anche diventare un **problema** quando si chiudono verso il resto del
gruppo. Un sottogruppo che sceglie soltanto al proprio interno può lasciare ai
margini altri membri, dividere il gruppo in blocchi che comunicano poco,
alimentare rivalità o esercitare pressione verso il conformismo. Può anche
rendere più difficile l'inserimento di nuovi membri. La stessa struttura può
quindi sostenere il gruppo in un contesto e ostacolarlo in un altro.

Per questo AB-Gram non usa un solo criterio, ma diverse **strategie di
rilevamento**. Ognuna risponde a una domanda diversa sulla stessa rete di
scelte:

- **legami diretti**: quali membri si scelgono tutti tra loro?
- **percorsi**: quali membri sono collegati, anche tramite altri?
- **concentrazione dei legami**: dove le scelte si addensano più del previsto?
- **chiusura verso l'esterno**: quali gruppi scelgono poco o nulla fuori da sé?

Le sezioni seguenti presentano le strutture individuate da ciascuna strategia.

Come nella pagina precedente, $a_{ij} = 1$ significa che il membro $i$
**sceglie** il membro $j$, e $a_{ij} = 0$ che non lo sceglie.

## 1 Che cos'è una struttura interna

Con **struttura interna** indichiamo un insieme di membri individuato nella rete
secondo un criterio preciso. Clique e componenti connesse hanno definizioni
matematiche esatte. Louvain e Leiden sono invece algoritmi euristici: cercano
una suddivisione con modularità elevata, senza garantire di trovare la migliore
possibile.

| Strategia                 | Strutture                                    |
| ------------------------- | -------------------------------------------- |
| Legami diretti            | Clique                                       |
| Percorsi                  | Componenti deboli, forti e reciproche        |
| Concentrazione dei legami | Comunità di Louvain e di Leiden              |
| Chiusura verso l'esterno  | Strutture quasi chiuse, chiuse, diadi chiuse |

La soglia di **almeno tre membri** vale per clique, componenti e strutture
chiuse o quasi chiuse. Non vale per le comunità, e le diadi chiuse sono per
definizione coppie.

Occorre distinguere due piani: **la struttura presente nei dati** e **il suo
significato nel gruppo reale**. Il secondo richiede un confronto con le
osservazioni e con il contesto della rilevazione. Ogni risultato dipende dalla
domanda posta, dalle risposte raccolte e dal momento in cui sono state espresse.

## 2 Quali nomine consideriamo

Le strutture si basano sulle **scelte**, cioè sui legami positivi della matrice
$A$. L'obiettivo è descrivere le connessioni espresse rispetto al criterio del
questionario. Fanno eccezione le diadi chiuse, per le quali conta ogni nomina in
uscita (vedi la sezione 10).

Anche una rete di rifiuti può essere analizzata matematicamente, ma richiede
un'interpretazione diversa: una catena di rifiuti non equivale a un percorso di
affinità. Inoltre un rifiuto riferito a un'attività specifica non dimostra, da
solo, ostilità o conflitto tra le persone.

## 3 Clique

Una **clique** è un insieme in cui ogni coppia di membri è collegata da almeno
una scelta, non necessariamente reciproca:

$$
\forall\, i, j \in C,\ i \neq j : \quad a_{ij} = 1 \ \lor\ a_{ji} = 1
$$

Per leggere la formula:

- $C$ è l'insieme di membri esaminato;
- $\forall$ significa "per ogni" e $\lor$ significa "oppure";
- per **ogni** coppia di membri diversi di $C$, almeno uno sceglie l'altro.

Una clique è **massimale** quando non è possibile aggiungere un altro membro
mantenendo questa proprietà. "Massimale" non significa necessariamente "la più
grande della rete".

Una coppia collegata è tecnicamente una clique di due membri, ma il report la
esclude perché non raggiunge la soglia di tre. Le clique descrivono una trama
fitta di scelte dirette, non necessariamente una cerchia di amici o un gruppo
affiatato.

## 4 Componenti connesse

Una **componente connessa** è un insieme massimale di membri collegati da
percorsi secondo un dato criterio. Un percorso può passare attraverso più membri
intermedi: non serve una scelta diretta tra ogni coppia.

Si distinguono tre varianti:

- **Componenti deboli**: tutti i membri sono raggiungibili tra loro **ignorando
  la direzione** delle scelte.
- **Componenti forti**: da ogni membro si può raggiungere ogni altro membro
  **seguendo le frecce**. Il percorso di ritorno può passare per membri diversi.
- **Componenti forti con soli legami reciproci**: si usano soltanto i legami per
  cui $a_{ij} = a_{ji} = 1$. Poiché ogni collegamento vale nei due versi, queste
  componenti sono gli insiemi connessi della rete che conserva soltanto le
  scelte reciproche.

### 4.1 Una rete, tre modi di leggerla

Immagina cinque membri. A e B si scelgono a vicenda, così come B e C. C sceglie
D, D sceglie A ed E sceglie D. Non ci sono altre scelte.

$$
A \leftrightarrow B \leftrightarrow C, \qquad C \rightarrow D \rightarrow A, \qquad E \rightarrow D
$$

1. **Ignora la direzione delle frecce.** Anche E è collegato agli altri tramite
   D: la componente debole comprende tutti e cinque i membri.
2. **Segui le frecce e cerca una via di ritorno.** Il ciclo
   $A \rightarrow B \rightarrow C \rightarrow D \rightarrow A$ permette a
   ciascuno dei primi quattro membri di raggiungere gli altri e tornare al punto
   di partenza. E può entrare nel ciclo, ma dal ciclo non si può raggiungere E.
   Per questo E non fa parte della componente forte $\\{A,B,C,D\\}$.
3. **Conserva solo le scelte reciproche.** Rimane la catena
   $A \leftrightarrow B \leftrightarrow C$: A e C sono collegati tramite B,
   anche se non si scelgono direttamente. Né D né E hanno legami reciproci.

Con la soglia di **almeno tre membri**, il report mostra $\\{A,B,C,D,E\\}$ come
componente debole, $\\{A,B,C,D\\}$ come componente forte e $\\{A,B,C\\}$ come
componente forte con soli legami reciproci.

### 4.2 Come si confrontano i criteri

Le componenti sono annidate:

$$
\text{comp. forte reciproca} \ \subseteq\ \text{comp. forte} \ \subseteq\ \text{comp. debole}
$$

Ogni componente forte con soli legami reciproci è contenuta in una componente
forte, a sua volta contenuta in una componente debole. Un criterio più
restrittivo può dividere la rete in insiemi più piccoli, ma non misura una
maggiore "solidità" affettiva dei rapporti.

Solo tra **componenti deboli distinte** non esistono scelte, in nessuna
direzione, nei dati raccolti. Tra componenti forti distinte possono invece
esserci scelte a senso unico. In entrambi i casi non si può concludere che nella
realtà manchino contatti o comunicazioni.

## 5 Clique o componenti: che differenza c'è?

- **La clique richiede una scelta diretta tra ogni coppia**, in almeno una
  direzione.
- **La componente richiede soltanto un percorso**, secondo il criterio adottato.
  Può quindi contenere lunghe catene di intermediari e poche scelte dirette.

Ogni clique è contenuta in una componente debole, ma una componente può essere
molto più ampia e meno fitta di qualsiasi clique al suo interno.

## 6 Comunità di Louvain

L'algoritmo di **Louvain** cerca una suddivisione della rete con **modularità**
elevata: privilegia comunità in cui le scelte interne sono più numerose di
quanto previsto da un modello di riferimento che tiene conto dei gradi dei nodi.

Non cerca gruppi necessariamente separati: tra comunità diverse possono esistere
scelte. Nella suddivisione ottenuta ogni membro appartiene a una sola comunità.

### 6.1 La modularità Q

La **modularità** ($Q$) è un indice senza unità di misura che valuta una
suddivisione rispetto al modello di riferimento:

- $Q$ vicino a $0$: nel complesso, i legami interni sono circa quelli attesi;
- $Q$ positivo: i legami interni sono più numerosi del previsto;
- $Q$ negativo: i legami interni sono meno numerosi del previsto.

Louvain lavora sulla rete orientata e tiene conto del **peso** di ogni scelta:
come per PageRank, la prima scelta di un elenco pesa $35$, la seconda $34$, e
così via (pagina _Metriche individuali_, sezione 2.2). Sia $c$ una comunità
della suddivisione, $W$ la somma dei pesi di tutte le scelte, $W_c$ la somma dei
pesi delle scelte che restano dentro $c$ e $s_{\text{in}}(c)$,
$s_{\text{out}}(c)$ la somma dei pesi delle scelte ricevute ed espresse dai suoi
membri. Il secondo termine è la quota di peso interno attesa se ogni freccia
dipendesse solo da questi totali:

$$
Q = \sum_c \left( \frac{W_c}{W} - \frac{s_{\text{in}}(c)\, s_{\text{out}}(c)}{W^2} \right)
$$

Una scelta indicata ai primi posti contribuisce quindi più di una indicata agli
ultimi a tenere due membri nella stessa comunità.

$Q$ non misura il benessere del gruppo e non dimostra, da solo, che esistano
sottogruppi socialmente significativi. Un valore vicino a zero non prova che i
legami siano casuali, e un valore elevato non equivale a un test di
significatività. I confronti tra reti diverse richiedono cautela.

### 6.2 Cosa cambia rispetto alle altre strutture

Clique e componenti seguono definizioni esatte, ma le clique possono
sovrapporsi e quindi non formano necessariamente una partizione. Le comunità di
Louvain sono invece una partizione, ottenuta tramite ottimizzazione euristica.

La suddivisione può variare tra esecuzioni e al cambiare dei dati. È utile per
formulare ipotesi sull'organizzazione della rete, non per attribuire ai membri
appartenenze rigide o identità stabili.

## 7 Comunità di Leiden

Come Louvain, **Leiden** cerca una suddivisione con modularità elevata, ma
aggiunge un passaggio di affinamento che evita comunità con parti scollegate. I
membri di una stessa comunità sono collegati da percorsi interni alla comunità,
anche se non ogni coppia ha un legame diretto.

Nel report le comunità di Leiden vengono calcolate sulla **proiezione non
orientata** della rete delle scelte: due membri sono collegati quando almeno uno
dei due sceglie l'altro. Il peso del collegamento è la somma dei pesi delle
scelte tra i due: una scelta reciproca pesa quindi più di una scelta a senso
unico, e una coppia che si indica ai primi posti pesa più di una che si indica
agli ultimi. La direzione, invece, va persa. Louvain lavora sulla rete
orientata, in cui le due frecce di una scelta reciproca restano distinte. Poiché
i due algoritmi partono da rappresentazioni diverse, un $Q$ più alto non basta
per dire quale suddivisione sia più informativa.

Sulla proiezione non orientata Leiden usa la formula di Newman, con i pesi. Qui
$m$ è la somma dei pesi dei collegamenti della proiezione, $L_c$ la somma dei
pesi di quelli interni alla comunità $c$ e $d(c)$ la somma dei pesi dei
collegamenti dei suoi membri:

$$
Q = \sum_c \left( \frac{L_c}{m} - \left( \frac{d(c)}{2m} \right)^2 \right)
$$

Come per Louvain, ogni membro appartiene a una sola comunità e tra comunità
diverse possono esistere scelte.

## 8 Strutture quasi chiuse

Una struttura è **quasi chiusa** se dai suoi membri parte una sola scelta verso
l'esterno. Se due membri scelgono la stessa persona esterna, le scelte in uscita
sono due e la struttura non è quasi chiusa. Le scelte in entrata possono essere
in qualunque numero.

Questa voce e la successiva considerano clique, componenti e comunità di almeno
tre membri, con due esclusioni:

- se la struttura comprende tutti i membri che hanno almeno un legame, viene
  esclusa: i soli nodi isolati rimasti fuori non bastano a farne un
  sottogruppo;
- se più strutture individuano lo stesso insieme di membri, il report lo elenca
  una sola volta.

## 9 Strutture chiuse

Una struttura è **chiusa** se nessun suo membro sceglie qualcuno all'esterno.
Le scelte in entrata sono ammesse. Valgono la soglia e le esclusioni della
sezione precedente.

## 10 Diadi chiuse

Una **diade chiusa** è una coppia di membri che si scelgono a vicenda e non
nominano nessun altro. La chiusura riguarda solo le nomine in uscita, non quelle
ricevute.

Per esempio, se A e B si scelgono soltanto a vicenda, C può scegliere A senza
che la diade smetta di essere chiusa. Se invece A nomina anche C, la coppia non
è più una diade chiusa.

## 11 In sintesi

Per leggere il report, parti dalla domanda che ti interessa: cerca le clique per
i legami diretti, le componenti per i percorsi, le comunità per la
concentrazione delle scelte e le strutture chiuse per la chiusura verso
l'esterno. Poi confronta ciò che emerge con la domanda del questionario e con le
osservazioni sul gruppo.

| Sigla | Struttura                                  | Criterio                                                  |
| :---: | ------------------------------------------ | --------------------------------------------------------- |
|  CLQ  | Clique                                     | Almeno una scelta diretta tra ogni coppia                 |
|  SCM  | Componente forte con soli legami reciproci | Percorsi formati soltanto da scelte reciproche            |
|  SCC  | Componente forte                           | Percorsi in entrambi i versi seguendo le frecce           |
|  WCC  | Componente debole                          | Percorsi ignorando la direzione delle scelte              |
|  LVN  | Comunità di Louvain                        | Partizione con modularità elevata                         |
|  LDN  | Comunità di Leiden                         | Partizione con modularità elevata e comunità ben connesse |
|  QCS  | Strutture quasi chiuse                     | Una sola scelta verso l'esterno della struttura           |
|  CS   | Strutture chiuse                           | Nessuna scelta verso l'esterno della struttura            |
|  CD   | Diadi chiuse                               | Scelta reciproca, senza altre nomine in uscita            |

Le pagine individuali usano le stesse sigle e aggiungono DYA (diadi
asimmetriche) e DYS (diadi simmetriche), che in questa pagina non hanno una voce
propria.
