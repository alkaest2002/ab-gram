---
title: Generare il report
order: 5
---

Il quarto passaggio è il **riepilogo**: qui controlli i dati raccolti prima di
generare il report. È il controllo finale prima dell’elaborazione:
il report si basa esclusivamente su ciò che vedi in questa schermata, quindi
dedicare qualche minuto a un controllo attento ti evita di dover ripetere
l'operazione.

## 1 Il riepilogo

Per ogni membro viene mostrata una scheda con:

- L'identificativo del membro.
- Il nome.
- Le scelte espresse.
- I rifiuti espressi.

L'identificativo è assegnato automaticamente e non ha alcun significato
particolare: serve solo a rappresentare ciascun membro in modo compatto.

### 1.1 Cosa controllare

Scorri le schede una per una e verifica in particolare che:

- i nomi siano scritti correttamente e non manchi nessuno;
- le scelte e i rifiuti corrispondano a quanto indicato da ciascun membro;
- gli elenchi rispettino l’ordine delle risposte raccolte;
- gli elenchi vuoti corrispondano a un’assenza dichiarata di preferenze,
  non a dati dimenticati.

### 1.2 Correggere un membro

Se noti un errore, clicca sulla scheda del membro: l'applicazione ti riporta al
passaggio delle preferenze, già posizionato su quella persona, così puoi
correggere subito i dati senza ripartire dall'inizio. Dopo la modifica, torna al
riepilogo per verificare il risultato.

## 2 Generare il report

Quando sei pronto, premi **Avanti**. L'applicazione verifica che i dati siano
completi e, se tutto è in ordine, genera il report.

### 2.1 Requisiti per la generazione

- Il gruppo deve contenere **almeno 8 membri**.
- Ogni membro deve avere scelte e rifiuti completi (o aver esplicitamente
  dichiarato di non averne).

Se una di queste condizioni non è soddisfatta, l'applicazione segnala il
problema invece di produrre un report incompleto. In tal caso, correggi o
completa i dati indicati e premi di nuovo **Avanti**.

## 3 Prima di proseguire: archivia il progetto

Arrivato a questo punto, hai completato la parte più impegnativa del lavoro.
Ti consigliamo di **scaricare l'archivio del progetto** prima di generare il
report: l'applicazione non conserva i dati tra una sessione e l'altra, quindi
l'archivio è l'unico modo per ritrovare il lavoro svolto, ad esempio se vuoi
correggere qualcosa o rigenerare il report in un secondo momento. Per i dettagli,
consulta "Archiviare e riprendere un progetto".

## 4 Dopo la generazione

Una volta generato, puoi passare alla sezione "Interpretare il report".
Nella barra dei comandi del report trovi anche i pulsanti **PDF** e **JSON**.

### 4.1 Scaricare il JSON per l'analisi

Il pulsante **JSON** scarica i dati del report in un formato pensato per
ulteriori analisi con strumenti esterni. I nomi nell'esportazione sono **oscurati**:
i nomi sono sostituiti con `[REDACTED]`, sia nell'elenco dei membri sia negli
attributi dei nodi delle reti esportate. Gli identificativi dei membri,
i legami sociometrici e i risultati dell'analisi vengono mantenuti.

L'oscuramento riguarda solo il JSON scaricato: il report visualizzato e
il PDF continuano a contenere i nomi. Il JSON non è un archivio per riprendere
il progetto e non va usato con **Importa progetto**; per questo serve il file
`.txt` ottenuto con **Scarica progetto**.

**L'oscuramento dei nomi non rende i dati anonimi né cifrati.** I legami sociometrici e gli altri dati
possono comunque consentire di riconoscere le persone, anche incrociandoli
con informazioni esterne. Conserva il JSON in un luogo protetto e condividilo
solo con persone autorizzate.

Anche l'archivio del progetto richiede attenzione: contiene i nomi originali
ed è **offuscato, non cifrato**. Per le precauzioni di conservazione e
condivisione, consulta "Archiviare e riprendere un progetto".
