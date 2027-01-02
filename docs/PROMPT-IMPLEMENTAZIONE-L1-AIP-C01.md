# Prompt migliorato · Study Coach, fase 1

Implementa e collauda il primo lotto del [piano Guide e quiz](PIANO-GUIDE-QUIZ-AIP-C01.md) nel progetto locale. Parti dal codice e dai cataloghi effettivi. Preserva le modifiche in corso, il vault in sola lettura, i 25 quiz storici, le sessioni, i progressi FSRS e il formato di backup v1.

1. Integra in Libreria le sei letture del [lotto L1](REGISTRO-76-QUIZ-AIP-C01.md#l1--cinque-casi-pilota). Offri schede locali in inglese con sintesi originali, provenienza, lingua, accesso, eventuali costi e data di controllo. Apri le fonti esterne solo su richiesta. Distingui sempre le guide dal riscontro tecnico AWS.
2. Crea cinque quiz originali in inglese, uno per ciascuna competenza 1.5.1, 2.4.2, 3.1.2, 4.3.2 e 5.1.4. Usa gli ID del registro. Prevedi quattro scelte singole e una doppia su CloudWatch. Verifica le risposte sulla documentazione AWS, spiega ogni opzione e produci una flashcard trasferibile per caso. Collega ogni domanda alla sezione precisa degli appunti e chiarisci eventuali lacune.
3. Implementa catalogo, validazione, API e interfaccia secondo T1–T5. Collega ricerca, filtri, note, percorso, quiz, correzioni e ripasso. Mantieni il contesto di navigazione. Gestisci assenza di rete o vault, riferimenti modificati, errori di caricamento e quiz sospesi. Evita anticipazioni delle soluzioni.
4. Verifica in dati isolati 30 quiz e 30 carte su 27 competenze distinte, 71 ancora scoperte, 6 guide e 5 nuovi casi su 5 domini. Prova navigazione desktop e mobile, backup, regressioni, tipi e build. Aggiorna la documentazione col risultato effettivo, i controlli eseguiti e i limiti riscontrati.

Fermati alla fase 1. Conserva la separazione fra allenamento e futura simulazione. Escludi modifiche ai dati personali, esecuzione dei notebook e attività su AWS.
