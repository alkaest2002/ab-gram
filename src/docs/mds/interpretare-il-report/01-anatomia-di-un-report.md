---
title: Il report AB-Gram
order: 1
---

<script setup>
    import { useAppStore } from "@/stores/app";
    const store = useAppStore();
</script>

Il report prodotto da AB-Gram è organizzato in pagine da leggere in sequenza,
dalla copertina al glossario. La copertina e l'elenco dei membri inquadrano il
gruppo. Le pagine su scelte e rifiuti espressi e ricevuti, sulle reti, sui tipi
di legami e sulle strutture della rete delle scelte ne analizzano i legami.
Le pagine individuali approfondiscono la posizione di ciascun membro, la sintesi
riepiloga tutti i membri in un colpo d'occhio e la distribuzione dei ranghi
mostra, metrica per metrica, quanti membri condividono lo stesso rango. Il
glossario chiude il documento.

## 1 Le sezioni del report

Le pagine si susseguono in quest'ordine:

- Copertina
- Elenco dei membri
- Scelte e rifiuti espressi
- Scelte e rifiuti ricevuti
- Rete delle scelte
- Rete dei rifiuti _(solo se presenti rifiuti)_
- Tipi di legami
- Strutture interne alla rete delle scelte
- Pagine individuali dei membri
- Sintesi
- Distribuzione dei ranghi
- Glossario

> La rete dei rifiuti compare solo quando almeno un membro ha espresso un
> rifiuto. In sua assenza, la numerazione delle pagine successive scala di
> conseguenza.

### 1.1 Copertina

Riporta il titolo del documento e due note di avviso: la nota di riservatezza e
la nota sull'interpretazione del report, che ne circoscrive l'uso a scopi
descrittivi e non diagnostici.

### 1.2 Elenco dei membri

Elenca tutti i membri del gruppo con il rispettivo identificativo. Gli
identificativi qui assegnati sono quelli usati in tutto il resto del report.

### 1.3 Scelte e rifiuti espressi

Mostra, per ogni membro, le scelte (`+`) e i rifiuti (`-`) espressi, indicati
tramite gli identificativi dei membri a cui si riferiscono. Gli identificativi
seguono l'ordine in cui le preferenze sono state registrate. Il riempimento
colorato indica una preferenza reciproca; il bordo senza riempimento indica una
preferenza a senso unico.

### 1.4 Scelte e rifiuti ricevuti

Mostra, per ogni membro, le scelte (`+`) e i rifiuti (`-`) ricevuti dagli altri
membri, indicati tramite gli identificativi di chi li ha espressi. Gli
identificativi seguono l'ordine dell'elenco dei membri, non l'ordine in cui sono
stati nominati. Il riempimento colorato e il bordo senza riempimento hanno lo
stesso significato della pagina precedente.

### 1.5 Rete delle scelte

Presenta il grafico della rete delle scelte insieme alle metriche di gruppo.

### 1.6 Rete dei rifiuti

Analoga alla rete delle scelte, ma riferita ai rifiuti. Compare solo quando
almeno un membro ha espresso un rifiuto.

### 1.7 Tipi di legami sociometrici

Classifica ogni legame sociometrico in sei tipi, raggruppati in tre fasce:
legami sociometrici positivi, legami sociometrici potenzialmente problematici e
legami sociometrici problematici. Si tratta di etichette operative, non di
giudizi sulle persone.

### 1.8 Strutture interne alla rete delle scelte

Scompone la rete delle scelte in clique, componenti debolmente connesse,
componenti fortemente connesse, componenti fortemente connesse e reciproche,
comunità di Louvain e di Leiden.

Il report distingue poi le **strutture quasi chiuse**, con una sola scelta verso
l'esterno, dalle **strutture chiuse**, senza scelte verso l'esterno. In entrambi
i casi le scelte in entrata non influiscono sulla classificazione.

L'ultima voce, **Diadi chiuse**, elenca le coppie in cui ciascuno sceglie
soltanto l'altro. Le nomine ricevute da altri membri sono ammesse.

### 1.9 Pagine individuali dei membri

Per ogni membro viene generata una pagina dedicata, che contiene:

- il grafico ego;
- le metriche individuali di centralità;
- i tipi di legami sociometrici;
- il grado di partecipazione del membro alle strutture interne alla rete delle
  scelte;
- lo status sociometrico.

### 1.10 Sintesi

Riepiloga tutti i membri in un unico elenco compatto: per ciascuno mostra
l'identificativo, il nome, il bonus e il malus (`BNS/MLS`), lo status
sociometrico e otto indicatori di centralità (`DG`, `PK`, `HA`, `HU`, `BT`,
`CL`, `BD`, `BC`). La legenda sotto il titolo spiega come leggere i puntini: per
ciascuna metrica, un puntino colorato indica uno dei primi tre ranghi; un anello
attorno al puntino distingue il primo rango. Il puntino è grigio se il membro
non figura tra i primi tre ranghi.

### 1.11 Distribuzione dei ranghi

Ogni riga corrisponde a una metrica individuale. I cerchi mostrano i ranghi in
ordine crescente, una sola volta ciascuno. Il numero al centro indica il rango;
le tacche, disposte a intervalli uguali lungo il bordo, indicano **un membro
ciascuna**. Per esempio, se quattro membri sono al rango 2, compare un solo
cerchio con il numero **2** e quattro tacche.

I cerchi diventano più scuri al crescere del conteggio. La scala è comune alle
righe e si basa sul conteggio più alto della pagina: la stessa tonalità indica
lo stesso numero di membri, anche per metriche diverse. Nel report a schermo,
passa il puntatore su un cerchio per leggere il conteggio esatto.

Il trattino (`-`), se presente, compare per ultimo e raggruppa i membri senza un
rango disponibile per quella metrica. Non indica l'ultimo posto.

### 1.12 Glossario

Chiude il report con le sigle utilizzate nelle pagine e il loro significato
esteso.

## 2 Come leggere il report

1. **Inquadra il gruppo.** Parti dalla copertina, leggendo le note di avviso, e
   dall'elenco dei membri.
2. **Osserva i legami.** Prosegui con scelte e rifiuti espressi e ricevuti, le
   reti e i tipi di legami per capire come sono distribuiti i legami nel
   gruppo.
3. **Scendi nel dettaglio.** Consulta le pagine individuali per approfondire la
   posizione di ciascun membro, poi la sintesi per confrontarli in un colpo
   d'occhio e la distribuzione dei ranghi per vedere come quei ranghi si
   concentrano nel gruppo.
4. **Chiarisci i termini.** Ricorri al glossario ogni volta che incontri una
   sigla poco chiara.

Ricorda che il report ha finalità descrittive: i risultati vanno letti come una
fotografia delle risposte raccolte nel gruppo, non come una diagnosi. La domanda
posta, i limiti alle nomine e il momento della rilevazione ne condizionano la
lettura. Anche gli identificativi numerici possono rendere riconoscibili le
persone: condividi il report soltanto con chi è autorizzato.

### 2.1 Verifica la versione dell'app

Prima di interpretare un report, controlla che il progetto sia stato creato con
la versione corrente (attualmente {{ store.version }}). Trovi il numero di
versione in due punti:

- a piè di pagina del report;
- nel campo `appVersion` del file JSON.

Se la versione del progetto è diversa, carica di nuovo il progetto e rigenera il
report.
