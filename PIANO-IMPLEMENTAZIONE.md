# AWS GenAI Study Coach · Piano di implementazione

**Obiettivo** · Preparare la certificazione AWS Certified Generative AI Developer – Professional (AIP-C01) con sessioni di studio che partono dalle note Obsidian e terminano con un esercizio, una spiegazione e un ripasso programmato.

**Stato** · M0–M4 e [sette lotti di guide e quiz](docs/PIANO-GUIDE-QUIZ-AIP-C01.md) implementati nella versione locale. Le 58 guide e i 115 quiz con altrettante carte coprono tutte le 98 competenze. Il dominio 2 comprende 39 quiz per 25 competenze, inclusi i 14 della [seconda serie L4](http://127.0.0.1:8765/#guides/phase/4/2). [Avvio e test](README.md) · [Bacheca](ROADMAP.md)

**Prima consegna** · Aprire una nota su RAG, rispondere a cinque domande, ritrovare un errore dopo il riavvio e tornare al paragrafo che lo spiega. Questo percorso permette di provare l’app mentre si completa la libreria.

[Apri la matrice dei 20 obiettivi, con note ed esercizi](MATRICE-AIP-C01.md)

## 1. Stime iniziali e priorità

Stima per una persona che dedica **10 ore alla settimana** al progetto, incluse la scrittura e la verifica dei contenuti. Le ore di studio personale sono escluse. Le fasi sono sequenziali fino a M4. Ricalibrare le stime dopo aver misurato il tempo necessario per le prime cinque domande.

| Fase | Risultato utilizzabile | Sviluppo e test | Contenuti | Totale cumulativo |
|---|---|---:|---:|---:|
| M0 | Avvio locale e lettura delle prime note | 3–4 h | — | 3–4 h |
| M1 | Sessione RAG con 5 domande e storico | 7–9 h | 2–3 h | **12–16 h** |
| M2 | Libreria, ricerca e percorso sui 5 domini | 8–11 h | 2–3 h | 22–30 h |
| M3 | 25 domande verificate e 25 flashcard | 6–9 h | 8–11 h | 36–50 h |
| M4 | Ripasso, statistiche, backup e collaudo | 10–16 h | — | **46–66 h** |

Il primo percorso è previsto nella **seconda settimana**. La versione locale completa richiede circa **5–7 settimane**. Se il tempo disponibile si riduce, fermarsi a M3 con un elenco manuale degli errori da ripassare. Conservare la verifica delle fonti anche nella versione ridotta.

## 2. Scelte di progetto

- **Esperienza personale e locale.** Interfaccia, domande, spiegazioni e flashcard in inglese. Dopo l’installazione, lettura, quiz e ripassi funzionano senza rete e senza credenziali AWS. I collegamenti esterni alle fonti richiedono rete.
- **Interfaccia.** Next.js con TypeScript e Tailwind. Oggi, Percorso, Libreria, Quiz, Flashcard, Cronologia, Statistiche e Impostazioni.
- **Logica e dati.** FastAPI in Python gestisce importazione, correzione, pianificazione e statistiche. SQLite conserva indice di ricerca, contenuti versionati e attività in tabelle separate. Il browser accede ai dati tramite API locali.
- **Sorgente in sola lettura.** Configurare `VAULT_PATH` con il percorso assoluto della cartella `obsidian-vault` sul proprio computer. Limitare la scansione ai Markdown interni a questa cartella. Escludere directory nascoste e collegamenti simbolici esterni. Le correzioni dei riferimenti restano nel progetto.
- **Organizzazione prevista.** `frontend/` per la UI, `backend/` per API e test, `content/` per alias, mappature, quiz e carte, `data/` per database e backup locali. Escludere da Git dati personali, segreti e copie del vault. Conservare attribuzione e provenienza secondo il [README del repository](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/README.md).

## 3. Attività del primo rilascio

### M0 · Avviare il progetto

- [x] **M0.0** Inizializzare il repository con piano, matrice e README.
- [x] **M0.1** Preparare dipendenze bloccate, `.env.example` e istruzioni di avvio per macOS.
- [x] **M0.2** Creare l’interfaccia minima, l’API di stato e la prima migrazione SQLite. Rendere disponibili i servizi solo sul computer locale.
- [x] **M0.3** Implementare la lettura di tre note pilota. Usare un piccolo vault di prova per i test automatici e quello reale per il collaudo in sola lettura.

**Collaudo** · Un comando documentato avvia l’interfaccia e le API su un unico server locale. L’interfaccia elenca le tre note. Un percorso errato produce un messaggio utile e lascia intatto l’indice precedente.

### M1 · Completare la prima sessione di studio

Dipende da M0. Usare [Bedrock Knowledge Bases](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault/topics/services/Bedrock%20Knowledge%20Bases.md), [Hybrid Search](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault/topics/ai-practices/Hybrid%20Search.md) e [RAG Troubleshooting](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault/topics/ai-practices/RAG%20Troubleshooting.md).

- [x] **M1.1** Mostrare titoli, paragrafi, tabelle, avvisi e codice. Disattivare HTML non sicuro e caricamenti remoti automatici. Consentire il ritorno alla sezione di origine.
- [x] **M1.2** Scrivere e verificare tre scenari sulla scelta del metodo di ricerca e due sulla diagnosi del recupero. Usare le competenze [1.5.4](https://docs.aws.amazon.com/aws-certification/latest/ai-professional-01/ai-professional-01-domain1.html) e [5.2.4](https://docs.aws.amazon.com/aws-certification/latest/ai-professional-01/ai-professional-01-domain5.html).
- [x] **M1.3** Implementare domande a risposta singola, correzione dopo l’invio, spiegazione delle alternative e collegamento alla nota. Salvare ogni risposta una sola volta, anche con doppio clic.
- [x] **M1.4** Aggiungere lo storico e l’azione «Ripassa gli errori». Conservare il tentativo originale quando si risponde di nuovo.

**Collaudo** · Sbagliare intenzionalmente la domanda sui codici prodotto, completare le altre quattro correttamente e riavviare. Lo storico mostra 4/5. Dal solo errore si apre la sezione pertinente di Hybrid Search. Un nuovo tentativo corretto lascia visibile il primo risultato.

### M2 · Importare tutto il vault e collegarlo all’esame

Dipende da M1. La revisione locale `6faa482` contiene 10 note principali e 87 approfondimenti. Importare dal filesystem perché le note prive di collegamenti in ingresso devono rimanere accessibili.

- [x] **M2.1** Aggiungere «Aggiorna libreria». Identificare le note con ID stabili, percorso relativo e impronta del contenuto. Gestire in transazione modifiche, rimozioni e rinomine. Per rinomine ambigue offrire una riconciliazione manuale. Conservare lo storico delle note archiviate.
- [x] **M2.2** Risolvere nomi, alias, ancore e separatori nelle tabelle. Ignorare le sequenze simili a link nei blocchi di codice. Registrare destinazioni mancanti e ambigue in un rapporto. Provare gli alias `CloudWatch → Amazon CloudWatch` e `IAM → IAM for ML Workloads`.
- [x] **M2.3** Indicizzare titoli, sezioni e testo con SQLite FTS5. Mostrare ricerca, filtri per categoria e dominio, preferiti, stato di lettura e ultima nota visitata.
- [x] **M2.4** Creare un percorso per dominio a partire dalla matrice. Consentire più obiettivi per nota e una sezione «Da classificare». Mostrare esplicitamente le competenze ancora prive di esercizi.

**Collaudo** · Sul vault di riferimento compaiono 97 note anche dopo due importazioni. La ricerca trova «Amazon Q Developer» e «Hybrid Search». Una modifica nel vault di prova aggiorna il testo senza perdere preferiti o tentativi. I file sorgente rimangono invariati.

**Dato utile per i test** · La scansione grezza rileva 1.231 sequenze tra doppie parentesi quadre. Escludendo i blocchi di codice ne restano 1.184. Trattando le ancore locali separatamente, 147 occorrenze puntano a 33 nomi senza corrispondenza esatta prima degli alias. Questi numeri servono a diagnosticare l’importazione di questa revisione e possono cambiare con il vault.

### M3 · Estendere esercizi e flashcard ai cinque domini

Dipende da M2 per i collegamenti alle fonti. La scrittura può iniziare dopo M1.

- [x] **M3.1** Aggiungere 20 domande alle 5 del prototipo seguendo la [matrice](MATRICE-AIP-C01.md). Distribuzione D1–D5 prevista di **8, 6, 5, 3, 3**. Creare 25 flashcard sulle decisioni e sugli errori ricorrenti.
- [x] **M3.2** Supportare risposta multipla con confronto dell’intero insieme selezionato. Aggiungere filtri per dominio, obiettivo ed errori precedenti. Mescolare le opzioni preservandone gli ID.
- [x] **M3.3** Introdurre gli stati «bozza», «verificata», «da rivedere». Per ogni domanda richiedere competenza, risposta, motivazione per ogni alternativa, nota e sezione, URL tecnico AWS, data di verifica e versione. Segnalare le modifiche alla fonte e sospendere i quesiti da ricontrollare.
- [x] **M3.4** Verificare anche le carte e distinguere i suggerimenti mnemonici dalle regole tecniche. Scrivere casi originali. Escludere le banche dati proprietarie.

**Collaudo** · I 20 obiettivi hanno almeno un quesito verificato ciascuno. Nessuna bozza appare in sessione. Una risposta multipla parziale è errata. La revisione di una domanda conserva testo e risultato dei tentativi precedenti.

### M4 · Organizzare il ripasso e rilasciare la versione locale

Dipende da M3.

- [x] **M4.1** Integrare una libreria FSRS per le flashcard. Salvare valutazione, stato e prossima scadenza. Provare il calcolo con orologio simulato, inclusi i cambi di giorno.
- [x] **M4.2** Comporre «Oggi» entro un limite di tempo configurabile. Dare precedenza alle carte scadute, poi agli errori e agli obiettivi mai esercitati. Usare i pesi di dominio per ordinare attività di pari priorità. Consentire di rinviare una proposta.
- [x] **M4.3** Separare note lette, obiettivi esercitati, accuratezza al primo tentativo e ripassi. Mostrare numeratore e denominatore. Con zero risposte visualizzare «Da esercitare». Con pochi dati evitare classifiche di preparazione.
- [x] **M4.4** Aggiungere esportazione e ripristino versionati dei dati personali. Documentare avvio, aggiornamento del vault, recupero dei dati e limiti della versione.

**Collaudo di rilascio** · A rete disattivata completare una sessione da 20 minuti, chiudere l’app e riaprirla il giorno successivo simulato. Controllare scadenze e statistiche. Ripristinare il backup in un database vuoto, reimportare le note e confrontare tentativi, preferiti e scadenze. Prima del rilascio devono passare i test automatici M0–M4.

## 4. Dopo la versione locale

Il [pilota del tutor e del ripasso guidato](docs/PIANO-IMPLEMENTAZIONE-TUTOR.md) include due casi RAG con indizi, due confronti, quattro verifiche a sette giorni e la consultazione delle fonti. [Istruzioni per provarlo](README.md#tutor-e-verifica-a-sette-giorni)

Le estensioni M5, M6 e M7 sono indipendenti tra loro. Per allenare il ritmo d’esame partire dalla simulazione. Per esercitarsi su AWS iniziare dal laboratorio Bedrock. Le stime aggiuntive sono indicative e non rientrano nelle 46–66 ore.

### M5 · Prima simulazione completa

Il [piano operativo per lo studio e le simulazioni](docs/PIANO-IMPLEMENTAZIONE-STUDIO.md) suddivide M5 in una prova breve da 5 domande (fase A, 15–24 ore) e una simulazione con banca riservata (fase D, 85–168 ore aggiuntive). La stima aggiornata di **100–192 ore** comprende la scrittura e la verifica dei 75 nuovi quesiti. Il piano dettaglia anche il ripasso mirato, il calendario d’esame e la prima verifica delle fonti di M6.

- [ ] Preparare 75 nuovi quesiti verificati e tenerli fuori da allenamento e flashcard fino alla prima simulazione. Con i primi 25 si raggiungono 100 quesiti totali.
- [ ] Implementare timer da 180 minuti, salvataggio, segnalibri e correzione finale. Modellare 65 quesiti valutati e 10 esclusi dal calcolo, indistinguibili durante la prova. [Formato AWS](https://aws.amazon.com/certification/certified-generative-ai-developer-professional/) · [Guida e criteri di valutazione](https://docs.aws.amazon.com/pdfs/aws-certification/latest/ai-professional-01/ai-professional-01.pdf#page=8)
- [ ] Usare per i 65 valutati una ripartizione proposta di 20, 17, 13, 8, 7 e per gli altri 10 di 3, 3, 2, 1, 1. Mostrare il risultato grezzo su 65. AWS usa una scala propria, quindi evitare conversioni in punteggio ufficiale. [Guida AWS](https://docs.aws.amazon.com/pdfs/aws-certification/latest/ai-professional-01/ai-professional-01.pdf#page=8)

**Collaudo** · Nessun duplicato fra allenamento e prima simulazione. Un riavvio conserva la scadenza. Il tempo esaurito chiude la prova e le risposte mancanti contano come errori tra i 65 quesiti valutati. Le simulazioni successive segnalano eventuali quesiti già visti.

### M6 · Tutor con fonti

La [fase G4](docs/PIANO-IMPLEMENTAZIONE-TUTOR.md#g4--chat-con-citazioni-delle-note-e-delle-guide) include la ricerca per sezione e l'integrazione opzionale di Bedrock. Il test di integrazione usa risposte simulate. Rimane da valutare la qualità delle risposte di un modello reale.

- [x] Confrontare sulle 20 richieste di prova la ricerca ordinaria e quella per sezione. Valutare gli embeddings solo se emergono lacune su un insieme più ampio.
- [x] Aggiungere Amazon Bedrock come opzione disattivata all’avvio. Configurare regione, modello e limiti di spesa. Richiedere la conferma degli estratti e mantenere lo storico personale in locale.
- [ ] Richiedere collegamenti alle sezioni usate, segnalare prove insufficienti e salvare eventuali quiz generati come bozze. Mantenere disponibile la ricerca locale se il servizio è assente.

**Collaudo proposto** · Per almeno 12 richieste su 15 la sezione attesa compare fra i primi tre risultati. Controllare manualmente che le citazioni sostengano le risposte. Per i cinque casi scoperti il tutor dichiara il limite. Con il tutor spento l’app non invia richieste ad AWS.

### M7 · Laboratori pratici · 4–8 ore per laboratorio

Realizzare per primi tre laboratori indipendenti, uno per volta.

1. **Bedrock e Converse** · Confrontare due configurazioni misurando qualità, token e latenza.
2. **Knowledge Bases e RAG** · Usare documenti di prova per riprodurre lo scenario dei codici prodotto di M1 e confrontare i risultati del recupero.
3. **Agenti e Step Functions** · Progettare un flusso con scelta dello strumento, approvazione umana e gestione di un errore.

**Collaudo per laboratorio** · Includere obiettivo d’esame, dati sintetici, costo stimato prima dell’avvio, istruzioni riproducibili, evidenze raccolte e verifica finale dell’eliminazione delle risorse. Rimandare il deployment permanente, il grafo interattivo e le funzioni multiutente finché non emerge un’esigenza concreta.
