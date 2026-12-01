---
title: Tipi di punteggi
order: 2
---

Il report presenta i risultati con tre tipi di valori:

- **Punteggio grezzo** — il valore della metrica prima della sua presentazione
  come rango o percentuale. Può essere un conteggio (numero di membri, di scelte, di
  rifiuti), un indice intero o un valore decimale.
- **Rango** — la posizione del membro nella classifica del gruppo per una certa
  metrica, scritta nella forma `rango / rango massimo`. Di norma il valore più alto
  riceve il rango 1; per la distanza dai nodi centrali (PC) lo riceve il valore
  più basso. A pari merito i membri condividono lo stesso rango.
- **Percentuale** — una proporzione espressa su 100, usata per gli indici che
  variano tra 0 e 1 (densità, centralizzazione, ecc.) e per le quote di
  legami sociometrici o strutture interne alla rete delle scelte.

Non tutte le pagine contengono tutti e tre i tipi di valori.

## 1 Copertina

Non contiene punteggi. Riporta il titolo e le note di avviso: la nota di
riservatezza e la nota sui limiti interpretativi del report.

## 2 Elenco dei membri

Elenca i membri con il rispettivo identificativo numerico e il nome. Gli
identificativi non sono punteggi: servono soltanto a riconoscere ogni membro
nelle pagine successive.

## 3 Scelte e rifiuti

Per ogni membro mostra gli identificativi delle persone scelte (preceduti da
`+`) e di quelle rifiutate (preceduti da `-`). È l'elenco grezzo delle
preferenze espresse: qui non ci sono punteggi calcolati, ma è da questo elenco
che derivano tutte le metriche.

## 4 Rete delle scelte e rete dei rifiuti

Ogni pagina mostra il grafico di rete e una tabella di **metriche di gruppo**. Le
tre cifre della prima riga sono conteggi, nell'ordine:

- numero di membri nel gruppo;
- totale scelte (o rifiuti) effettuate;
- numero di coppie reciproche: due nomine ricambiate formano una coppia.

Seguono due righe che riassumono i legami uscenti ed entranti (minimo, primo quartile,
mediana, terzo quartile e massimo). Le ultime righe sono **percentuali** (valori tra 0 e 1 moltiplicati per 100,
mostrati con una cifra decimale):

- densità della rete;
- frammentazione della rete (coppie di membri non collegate da alcun percorso, ignorando la direzione);
- centralizzazione della rete;
- transitività della rete;
- reciprocità della rete;
- indice di coesione di tipo I nella rete delle scelte, oppure indice di
  conflitto di tipo I nella rete dei rifiuti. Il tipo II coincide con la
  reciprocità della rispettiva rete e non è mostrato in una riga separata.

## 5 Tipi di legami sociometrici

Classifica i legami sociometrici in sette tipi, raggruppati in tre fasce (legami sociometrici positivi,
potenzialmente problematici e problematici). Per ogni tipo di legame e per ogni fascia
mostra un **conteggio grezzo** delle voci elencate: una per coppia in T1 e T4, una per direzione negli altri tipi; una direzione può comparire in più tipi se sono presenti
sia scelte sia rifiuti. Non si tratta quindi di un conteggio di coppie uniche.
Non ci sono ranghi né percentuali.

## 6 Strutture interne alla rete delle scelte

Per ogni categoria di strutture riportata (clique, componenti,
comunità di Louvain e comunità di Leiden) mostra il **numero di strutture
individuate**: un punteggio grezzo espresso come conteggio.

## 7 Pagine individuali dei membri

È la pagina più ricca di informazioni: combina punteggi grezzi, ranghi e percentuali.
Si divide in cinque blocchi.

### 7.1 Grafico ego

Mostra il grafico dei legami sociometrici del membro, con lui al centro e gli altri membri
disposti intorno. Non contiene punteggi: la sua lettura è spiegata nella pagina della
documentazione dedicata ai grafici.

### 7.2 Metriche

Le prime due righe mostrano i dodici **indici di Moreno** (GP, GR, RP, RR, MP, MR;
IM, BL, EI, OR, AI, II). Seguono le **metriche SNA**: DG, PK, HA, HU, BT e CL
nella terza riga; BD, CN e LC nella quarta. Ogni riquadro contiene:

- il **punteggio grezzo**: intero per gli indici di Moreno e per CN, arrotondato
  a due decimali per le altre metriche SNA;
- il **rango** e il **rango massimo**.

Il trattino **—** al posto del valore e del rango non indica zero: LC non è
definito se il membro ha meno di due vicini; HA e HU non sono disponibili se
l’algoritmo HITS non converge.

Il rango indica la posizione del membro nella classifica del gruppo per quella
metrica. Per PC le distanze si ordinano dalla minore alla maggiore; per le altre
metriche i punteggi si ordinano dal maggiore al minore. A pari merito due membri
condividono lo stesso rango. Il **rango massimo** è il rango più alto assegnato
per quella metrica, cioè il numero di valori distinti presenti nel gruppo (non
necessariamente il numero di membri, proprio perché i pari-merito vengono
contati una sola volta).

Per esempio, un riquadro che mostra `GP 10 (1/10)` significa che il membro ha
espresso 10 scelte (punteggio grezzo) e occupa il 1° posto su 10 posizioni
possibili (rango 1, rango massimo 10).

Attenzione: un rango basso non
significa automaticamente "meglio". Per una metrica come i rifiuti ricevuti
(RR), il rango 1 spetta a chi ne ha ricevuti di più: per capire se quel valore è
positivo o negativo bisogna guardare il significato della metrica.

### 7.3 Legami sociometrici

Mostra i tipi di legame T1–T6 (il tipo 7, "scelte e rifiuti insieme", non
compare in questa sezione). Per ogni tipo ci sono due numeri:

- il **conteggio grezzo**: quanti legami sociometrici di quel tipo coinvolgono il membro;
- la **percentuale**: la quota di quel tipo sul totale dei legami sociometrici del
  membro, arrotondata a numero intero.

### 7.4 Strutture interne

Mostra, per la rete delle scelte, le otto categorie DYA, DYS,
CLQ, WCC, SCC, SCM, LVN (comunità di Louvain) e LDN (comunità di Leiden). Per
ogni categoria ci sono due numeri:

- il **conteggio grezzo**: quante strutture di quel tipo contengono il membro;
- la **percentuale**: la quota sul totale delle strutture di quel tipo,
  arrotondata a numero intero.

### 7.5 Status sociometrico

Traduce l'indice `ss` in un'etichetta (ad esempio "Popolare" o "Rifiutato") con
una breve descrizione. È una categoria, non un punteggio: non ha rango né
percentuale.

Accanto all'etichetta compaiono due **punteggi grezzi**, il **bonus** (`BNS`) e
il **malus** (`MLS`): sono numeri interi che pesano le scelte e i rifiuti
ricevuti in base **all'ordine** con cui il membro è stato indicato nelle
preferenze degli altri (essere indicati per primi "pesa" di più). Non hanno
rango né percentuale.

Il loro scopo è distinguere due membri che ricadono nella **stessa** categoria
di status: a parità di etichetta, un bonus più alto (o un malus più basso)
descrive un diverso peso delle nomine ricevute, non un valore personale né
una misura complessiva del benessere. L'ordine è interpretabile come priorità
solo se previsto dalla consegna. Il calcolo e il significato sono
spiegati nella pagina dedicata allo status sociometrico.

## 8 Sintesi

Riunisce bonus, malus, status sociometrico e segnalazioni relative alle
centralità. Per ogni metrica, il puntino colorato con anello indica il rango 1,
quello colorato senza anello i ranghi 2 e 3. Il puntino grigio indica che il
membro non figura nei primi tre ranghi. Se più membri condividono il rango 1,
l’anello compare per ciascuno di loro. I puntini indicano ranghi, non punteggi
da sommare per costruire una graduatoria complessiva.

## 9 Glossario

Non contiene punteggi. Riporta l'elenco delle sigle usate nelle pagine e il loro
significato esteso.

## 10 In sintesi

| Pagina                          |                                Punteggi grezzi                                |        Ranghi         |                                Percentuali                                |
| ------------------------------- | :---------------------------------------------------------------------------: | :-------------------: | :-----------------------------------------------------------------------: |
| Copertina                       |                                       –                                       |           –           |                                     –                                     |
| Elenco dei membri               |                                       –                                       |           –           |                                     –                                     |
| Scelte e rifiuti                |                     – (solo identificativi, non punteggi)                     |           –           |                                     –                                     |
| Rete delle scelte / dei rifiuti | conteggi<br><span class="text-xs text-muted">membri, legami, reciproci</span> |           –           | sì <br><span class="text-xs text-muted">indici di rete e di gruppo</span> |
| Tipi di relazione               |  conteggi <br><span class="text-xs text-muted">per tipo e per fascia</span>   |           –           |                                     –                                     |
| Strutture interne della rete    | conteggi <br><span class="text-xs text-muted">strutture per categoria</span>  |           –           |                                     –                                     |
| Pagine individuali              |                              conteggi e decimali                              |          sì           |                                    sì                                     |
| Sintesi                         |                                 bonus e malus                                 | segnalazioni di rango |                                     –                                     |
| Glossario                       |                                       –                                       |           –           |                                     –                                     |
