# Study Coach · Piano di implementazione del tutor e del ripasso guidato

**Proposta del 1° gennaio 2027** · Verifiche sui cataloghi L1 e L2 · Applicazione e contenuti in inglese

[Analisi di NotebookLM e degli altri strumenti](RICERCA-NOTEBOOKLM-STUDY-COACH.md) · [Piano generale](../PIANO-IMPLEMENTAZIONE.md) · [Studio e simulazioni](PIANO-IMPLEMENTAZIONE-STUDIO.md) · [Guide e quiz](PIANO-GUIDE-QUIZ-AIP-C01.md)

## Fase 1 · Stato del pilota

Sono disponibili **G1–G3 offline** e **G4 con ricerca locale e integrazione Bedrock facoltativa**. [Come provarli](../README.md#tutor-e-verifica-a-sette-giorni). Le stime e la situazione iniziale che seguono descrivono il piano originale. Il collaudo ha incluso il catalogo aggiornato L3 con 61 quiz, 61 carte e 22 guide.

| Controllo sul vault di 97 note | Esito |
|---|---|
| Sezione attesa fra i primi tre risultati, 15 domande | Ricerca ordinaria 1/15, ricerca del tutor 15/15 |
| Apertura della citazione del tutor nel browser | 15/15 con la riga attesa evidenziata e visibile |
| Domande senza riscontro, 5 casi | 5/5 senza estratti né richiesta al modello |
| Conflitti nelle note | CloudTrail e API Gateway segnalati. L'invio è bloccato in presenza di un conflitto. |
| Cinque domande aggiuntive, dopo la messa a punto | 5/5 con la sezione attesa fra i primi tre risultati |

Il primo campione è stato usato per migliorare la ricerca. In particolare, la corrispondenza con il nome del servizio e della sottosezione ha risolto il caso delle metriche CloudWatch. Le cinque domande aggiuntive riguardano temi già presenti. Queste misure descrivono il recupero dei passaggi e la navigazione. Non dimostrano l'efficacia didattica e non misurano la qualità delle risposte generative.

**Riproducibilità** · [Domande e criteri](../backend/coach-eval.json), [confronto locale](../backend/evaluate_tutor.py), [test API](../backend/test_coaching.py) e [percorso nel browser](../frontend/check-coaching.mjs). Eseguire i [comandi di collaudo](../README.md#sviluppo-e-test). Il confronto usa un database temporaneo e stampa gli ID di quella esecuzione. Le righe di una nota modificata possono cambiare.

**Collaudo locale** · 50 test Python superati con l'SDK opzionale installato, controllo TypeScript e build completati. Chrome ha verificato il percorso anche da tastiera e su schermi mobili, con il vault di riferimento, con note sintetiche e senza vault. Il test esteso ha controllato 359 blocchi di codice e 1.184 collegamenti. Per provare la scadenza senza aspettare una settimana il test modifica gli orari in un backup temporaneo.

**Da validare con AWS** · Il test dell'SDK usa risposte simulate e credenziali fittizie. Prima di considerare verificato un modello reale, provare con dati sintetici e attivazione esplicita, confrontare ogni affermazione con le fonti e misurare le astensioni su cinque casi con prove insufficienti. Il rifiuto locale, una risposta malformata o un errore tecnico non costituiscono un'astensione del modello. Verificare anche la differenza tra stima e consumo registrato.

## Cosa consegnare per primo

**Partire da due decisioni RAG.** In **Quiz → Guided practice** lo studente prova a rispondere, può chiedere un indizio, sceglie la soluzione e confronta il proprio ragionamento con il passaggio pertinente. Se sbaglia, **Change one constraint** gli propone un caso diverso a partire dall’errore. Sette giorni dopo, **Today** gli propone una verifica autonoma su un terzo scenario.

La prima versione funziona offline. Il tutor usa domande e indizi preparati per ogni caso. La chat generativa arriva nella quarta fase, con citazioni verificabili e Amazon Bedrock facoltativo. Il percorso ordinario **RAG and hybrid search** resta disponibile con i cinque quesiti attuali.

| Priorità alta | Consegna | Sviluppo e test | Contenuti e revisione | Ore della fase | Ore cumulative |
|---|---|---:|---:|---:|---:|
| G1 | Tutor guidato con indizi su due casi | 10–16 | 2–4 | **12–20** | 12–20 |
| G2 | Ripasso personalizzato dopo l’errore e due nuovi scenari | 7–12 | 4–6 | **11–18** | 23–38 |
| G3 | Verifica a sette giorni con quattro varianti riservate | 9–14 | 4–8 | **13–22** | 36–60 |
| G4a | Valutazione delle fonti e della navigazione | 8–14 | 4–8 | 12–22 | 48–82 |
| G4b | Ricerca per sezione e selezione delle fonti | 6–12 | 1–3 | 7–15 | 55–97 |
| G4c | Chat con citazioni e collaudo del tutor Bedrock | 14–22 | 2–4 | 16–26 | **71–123** |
| **Totale** | **Quattro funzionalità ad alta priorità** | **54–90** | **17–33** | **71–123** | |

Con **10 ore a settimana** per una persona che conosce il progetto, prevedo il primo tutor entro la seconda settimana, il percorso offline completo in **4–6 settimane** e la chat in **8–13 settimane complessive** se la ricerca supera i controlli previsti. Sono stime per il pilota. Sono esclusi tempi di studio, costi delle chiamate, ampliamento a tutte le competenze e ulteriori iterazioni sulla ricerca. Dopo G2 ricalcolare le ore sui tempi reali di scrittura, verifica e collaudo.

### Come si coordina con i lavori già previsti

- **G1 → G2 → G3** riutilizza la correzione attuale e anticipa il [ripasso mirato della fase B](PIANO-IMPLEMENTAZIONE-STUDIO.md#b--ripasso-mirato-a-partire-da-un-errore). Il lavoro comune è incluso nella stima. Si può iniziare senza aspettare la prova a tempo A. Quando A sarà pronta, offrire il ripasso solo dopo la consegna.
- **G4a → G4b → G4c** dettaglia [M6, attività 23–25](../ROADMAP.md#m6--tutor-con-fonti). G4a coincide con la fase E. Le **35–63 ore di G4** sostituiscono, per questo perimetro, la stima iniziale di 16–28 ore. Includono anche il miglioramento della ricerca e la gestione delle fonti selezionate. G4a può partire durante la revisione delle varianti, se c’è disponibilità.
- **L2–L7** aumentano la copertura del programma. Le varianti del tutor approfondiscono decisioni già trattate. Mantenerle separate dai [lotti di pratica](REGISTRO-76-QUIZ-AIP-C01.md) e dai 75 quesiti della futura simulazione M5. Il calendario sopra presuppone che le 10 ore settimanali siano dedicate al tutor.

## Punto di partenza verificato

Ho interrogato FastAPI con database temporanei, con e senza il vault di riferimento. Durante la pianificazione il catalogo locale è passato da L1 a L2. Ho ripetuto i controlli sui dati nuovi. Le misure riguardano il catalogo caricato dall’API. Il collaudo completo del rilascio L2 resta nel piano delle guide.

| Verifica | Risultato | Implicazione |
|---|---|---|
| [Quiz e carte](../content/questions.json) · [Guide](../content/guides.json) | L1 aveva 30 quesiti, 30 carte e 6 guide. L2 ne ha rispettivamente 45, 45 e 20, anche senza vault. La copertura passa da 27 a 42 competenze su 98. | Riutilizzare correzioni, carte e guide. Le due guide sul chunking rimandano allo stesso quesito. Le 20 guide hanno 21 associazioni. |
| Profondità della banca | Le competenze con un solo caso passano da 25 su 27 a 40 su 42. Gli altri cinque quesiti appartengono al blocco RAG iniziale. | Dopo il primo blocco completo, un nuovo caso sulla stessa competenza richiede materiale aggiuntivo. |
| Riferimenti con 97 note | In L2 tutti i 45 riferimenti dei quiz risolvono una sezione. Fra le affermazioni locali, 21 hanno riscontro, 22 sono da verificare e 2 sono in conflitto. | Usare i riferimenti espliciti in G1. Una sezione esistente non basta per attestare la correttezza della risposta. |
| Ricerca testuale | Per ciascuna carta ho inviato il fronte inglese integrale a `/api/search`. In L2 una richiesta su 45 dà risultati. La nota e la sezione previste compaiono fra i primi tre risultati in 0/45 casi, rispetto a 0/30 in L1. | Il campione diagnostico differisce da quello storico bilingue. Le query complete mettono in difficoltà l’attuale [ricerca per parole chiave](../backend/vault.py). G4 usa un campione indipendente. |

## G1 · Tutor guidato offline

**Esito atteso entro 20 ore** · Una sessione da dieci minuti che si può interrompere, riprendere e concludere senza rete, anche su un computer privo di Obsidian.

| Caso iniziale | Domanda prima di vedere le opzioni | Primo indizio facoltativo | Riscontro dopo l’invio |
|---|---|---|---|
| `rag-01` · 1.5.4 | *Which two kinds of query must still work?* | *At what stage does the manual disappear?* | *Hybrid Search → When to Use*, spiegazione dell’alternativa scelta e riferimento AWS |
| `aip-1-5-1-01` · 1.5.1 | *What should match the query, and what should reach the model?* | *How many distinct sections contain the matching passages?* | *Chunking Strategies → 5. Hierarchical Chunking (Parent-Child)* e le due guide L1 collegate |

- [x] **G1.1 · Definire i contenuti.** Creare `content/coaching.json` separato dai [quesiti esistenti](../backend/study.py). Per ogni ID e versione associare una decisione, una domanda iniziale, due indizi graduati, una domanda di recupero per alternativa errata e due criteri per l’autocorrezione. Validare ID, opzioni e versioni. Un errore nel file disabilita solo il percorso interessato.
- [x] **G1.2 · Salvare il tentativo.** In FastAPI aprire un tentativo guidato alla volta per caso. Inviare prima il testo, poi le opzioni su richiesta. Registrare il massimo livello di aiuto effettivamente mostrato. Un indizio non va richiesto per proseguire. Riutilizzare il confronto dell’intero insieme di risposte di [study.py](../backend/study.py).
- [x] **G1.3 · Realizzare il percorso.** In [Quiz](../frontend/app/practice.tsx) aggiungere **Guided practice → Think first → Show choices → Submit → Explain your choice**. **Hint** è disponibile prima dell’invio. Consentire la riflessione a voce o in un campo facoltativo che resta nella pagina. Il testo libero non viene valutato automaticamente, salvato o inviato. Dopo l’invio mostrare la spiegazione, i criteri, la nota, la fonte tecnica e le eventuali guide.
- [x] **G1.4 · Ripresa e compatibilità.** Conservare lato server il passaggio raggiunto, l’ordine delle opzioni, la selezione provvisoria e gli aiuti. Da **History** riaprire lo stesso tentativo. Usare [navigation.ts](../frontend/app/navigation.ts) per il ritorno da nota o guida. Includere il nuovo stato nel backup fin da G1.

**Prova di accettazione.** Su `rag-01` chiedere un indizio, ricaricare la pagina, scegliere l’opzione `d` e inviare due volte. Deve restare un solo esito errato con aiuto. La domanda di recupero richiama la differenza tra ricerca e generazione. Dopo la correzione si apre il passaggio della nota e si ritorna allo stesso tentativo. Senza vault, la spiegazione locale e l’eventuale guida restano accessibili. Nessuna richiesta esterna automatica.

## G2 · Scenari personalizzati dopo un errore

**Esito atteso** · La correzione risponde al motivo dell’errore. Lo studente può scegliere **Change one constraint**, rivedere la nota o ripetere il quesito con un’etichetta esplicita.

- [x] **G2.1 · Preparare due casi originali.** Per `rag-01` usare un archivio di bollettini di manutenzione. Cambiare un dato decisivo, per esempio la presenza del bollettino fra i candidati oltre la soglia di invio. Se lo studente aveva agito sulla temperatura, chiedere prima in quale fase si perde il documento. Tenere il caso del manuale al dodicesimo posto, già mostrato nella ricerca, come dimostrazione. Per il chunking, cambiare la distribuzione dei passaggi fra le sezioni mantenendo fisso il numero di corrispondenze. Verificare su fonti AWS la nuova risposta e tutte le alternative.
- [x] **G2.2 · Collegare l’errore alla proposta.** Dal risultato di pratica o guidato, associare ID, versione e opzioni scelte alla decisione da riesaminare. Se più errori sono possibili, usare una domanda di chiarimento. Evitare di attribuire con certezza una convinzione allo studente sulla base di una sola scelta.
- [x] **G2.3 · Selezionare lato server.** Preferire la variante di confronto curata per quell’errore. In assenza, proporre un caso mai presentato sulla stessa competenza, poi sullo stesso obiettivo con competenza diversa. Etichettare ogni relazione. In mancanza di alternative offrire carta, nota o **Repeat question**. Riesaminare disponibilità e versione all’avvio. Escludere riserve G3 e M5.
- [x] **G2.4 · Collegare gli esiti.** Conservare il tentativo di origine e il risultato del confronto. Un confronto che cambia la decisione corretta esercita la distinzione tra due problemi. Per verificare la stessa regola su un altro contesto usare G3.

**Criterio per «mai visto».** Registrare la prima presentazione anche quando la domanda resta senza risposta. Escludere le varianti anticipate da una guida, carta o anteprima. Per lo storico v1 considerare già esposti gli ID nelle sessioni salvate, anche incomplete. Quando l’esposizione è dubbia, evitare l’etichetta di caso inedito.

**Prova di accettazione.** Completare prima i cinque quiz RAG. Sbagliare `rag-01` e ricevere una variante originale, mai `rag-02` spacciata per inedita. Sospendere la variante e riprovare. Deve comparire una delle alternative disponibili con il motivo. Verificare anche la selezione parziale su `aip-4-3-2-01`, che richiede due risposte, e il ritorno dalle due guide di `aip-1-5-1-01`.

## G3 · Verifica a distanza senza aiuti

**Esito atteso** · Sette giorni dopo l’allenamento compare in **Today** un caso inedito sulla stessa decisione iniziale. Il ritardo è un parametro del pilota. Le flashcard continuano a seguire FSRS.

- [x] **G3.1 · Scrivere quattro varianti.** Due per decisione iniziale, con contesti, dati e alternative nuovi. Pubblicarle solo nel catalogo delle verifiche. La prima serve per la verifica, la seconda per un ciclo successivo o come sostituta se la prima è indisponibile. Il cambio di versione non rende inedito un caso già esposto.
- [x] **G3.2 · Pianificare.** Alla prima conclusione di G1 per una decisione, o al completamento di G2 partendo dalla pratica ordinaria, creare una scadenza anche se la risposta è corretta. Calcolare `dueAt` dall’orario server in UTC più 168 ore. Una sola scadenza attiva per decisione. Un nuovo esercizio prima del termine non la sposta. Conservare il collegamento al tentativo iniziale.
- [x] **G3.3 · Integrare Today.** Aggiungere **Independent check** a [planToday](../frontend/app/overview.tsx), con due minuti per caso. Per il pilota mostrare prima le verifiche dovute, poi carte scadute, errori e nuovi obiettivi. Questo evita di ripassare la stessa regola subito prima della verifica. Mostrare lo scaduto fuori budget. Alla ripresa aggiornare anche i piani già salvati nel browser conservando rinvii e attività completate. Una verifica rinviata resta dovuta.
- [x] **G3.4 · Proteggere l’inedito.** Solo all’apertura scegliere la variante disponibile e registrare la prima esposizione. La prenotazione e l’apertura devono avvenire nella stessa transazione. Due schede ricevono lo stesso tentativo. Una ricarica lo riprende. Prima dell’invio non offrire indizi, guide, chat, fonte o correzione. Permettere di dichiarare l’uso di aiuti esterni e registrare le uscite verso materiali di studio nell’app.
- [x] **G3.5 · Separare i risultati.** In **Statistics** mostrare corrette al primo invio su verifiche inedite concluse senza aiuto, con numeratore e denominatore. Riportare a parte assistite, interrotte, saltate, scadute e senza varianti. Zero verifiche valide dà **No independent checks yet**. Conservare i tentativi originali. Una ripetizione e una valutazione FSRS non aumentano la metrica.

**Prova di accettazione.** Terminare lunedì alle 18:00 UTC. Al lunedì successivo alle 17:59 la verifica non è ancora dovuta. Alle 18:00 compare una sola volta. Aprirla, esportare il backup, ripristinarlo in un database vuoto e riaprire lo stesso caso. Una risposta corretta senza aiuti produce 1/1. Ripetere il caso non produce 2/2. A riserva esaurita mostrare **No new case available**. La modalità autonoma è una misura di studio personale, senza controllo sulle altre applicazioni usate dallo studente.

## G4 · Chat con citazioni delle note e delle guide

**Esito atteso** · Dopo una correzione o da **Library**, scegliere una o più fonti, fare una domanda, leggere una risposta breve e aprire il passaggio che la sostiene. Il tutor può chiedere prima un’ipotesi e poi dare un indizio. Se le prove mancano, mostra quali informazioni servono.

### G4a · Misurare prima la ricerca · 12–22 ore

- [x] Preparare 20 richieste originali in inglese su tutti i domini. Fissare prima del confronto le sezioni accettabili per 15 richieste e il motivo dell’insufficienza per le altre 5. Includere nomi ambigui e i conflitti di CloudTrail (`audit-01`) e API Gateway (`aip-2-5-1-01`). Tenere le domande delle carte come insieme di sviluppo separato.
- [x] Misurare la ricerca esistente salvando ID, posizione e sezione dei primi tre risultati. Controllare nel browser la riga raggiunta. Registrare separatamente errori di recupero, errori di apertura e conflitti editoriali. Usare il vault di riferimento identificato nel [README](../README.md), senza pubblicarne estratti privati.

### G4b · Migliorare i passaggi recuperati · 7–15 ore

- [x] Mantenere `/api/search` per la ricerca ordinaria. Per il tutor indicizzare le sezioni già estratte da [links.py](../backend/links.py), provare termini tecnici, alias e ordinamento BM25. Limitare la ricerca alle fonti selezionate. Per le guide usare solo le sintesi locali. Se manca il vault, esplicitare che la ricerca è limitata alle guide disponibili.
- [x] Confrontare con G4a. Se necessario valutare una variante con embeddings in una stima separata. Dopo modifiche suggerite dai risultati, verificare su domande nuove prima del rilascio.

**Condizione per abilitare la ricerca automatica nella chat** · Almeno **12/15** richieste trovano una sezione attesa fra i primi tre risultati. Tutti i collegamenti conteggiati aprono il punto giusto. I **5/5** casi insufficienti sono identificati in revisione. Se la soglia non è raggiunta, lasciare attivi i collegamenti diretti e la scelta manuale dei passaggi, documentare i casi falliti e stimare la correzione. La capacità del modello di astenersi si prova in G4c.

### G4c · Integrare Bedrock come opzione · 16–26 ore

- [x] In **Settings** prevedere attivazione esplicita, regione, modello, limite per richiesta e budget della sessione. Tenere le credenziali fuori dal frontend e dal backup. Tutte le chiamate partono da FastAPI. Se il servizio è spento, manca una configurazione valida o il costo stimato supera il residuo, usare la modalità locale.
- [x] **Ask about these sources** mostra domanda ed estratti prima dell’invio. Inviare solo il materiale autorizzato. Escludere vault integrale, percorsi locali, storico, risposte personali, bozze e banche riservate. Trattare il testo recuperato come materiale da consultare. Nessuna esecuzione di azioni suggerite dai documenti.
- [x] Separare `POST /api/tutor/preview`, interamente locale, da `POST /api/tutor/ask`, che riceve l’identificativo dell’anteprima confermata. Se cambiano domanda, fonti o revisione, rigenerare l’anteprima. Evitare doppi invii a pagamento. Le domande successive mantengono le fonti scelte e seguono la stessa procedura.
- [x] La risposta restituisce testo e ID dei passaggi utilizzati. Il server risolve le citazioni verso nota, sezione, riga e revisione o verso guida e campo. Rifiutare riferimenti estranei alla selezione. Mostrare gli stati di [sources.py](../backend/sources.py) nel [pannello delle fonti](../frontend/app/SourcesPanel.tsx). Se una nota cambia, segnalare la citazione da rivedere. In caso di conflitto mostrare la divergenza e il riferimento tecnico AWS disponibile.
- [ ] Provare con un servizio simulato prima di usare dati sintetici con Bedrock in una sessione esplicitamente abilitata. Verificare timeout, budget, citazione inventata, fonti discordanti e modalità offline. Controllare manualmente che ogni affermazione tecnica del campione sia sostenuta dal passaggio indicato. Richiedere **5/5 astensioni** nei casi senza risposta. Un errore tecnico o una risposta vuota non valgono come astensione corretta.

## Contratti tecnici comuni

Le voci seguenti sono proposte di implementazione. Il loro lavoro è già ripartito nelle fasi sopra.

| Area | Scelta proposta |
|---|---|
| Cataloghi | `content/coaching.json` contiene le istruzioni legate ai quesiti. `content/coach-cases.json` contiene i due confronti e le quattro verifiche con ID distinti, ruolo, decisione, versione, competenza, risposta, motivazioni per opzione e fonte datata. Validare all’avvio e dopo **Refresh library**. Le bozze restano fuori dai cataloghi pubblicati. Il frontend statico non importa questi file. |
| API | Aggiungere in [main.py](../backend/main.py) `POST /api/coach/attempts`, `GET /api/coach/attempts/{id}` e comandi per opzioni, bozza, indizio e invio. L’avvio di una verifica riceve l’ID della scadenza. Il server sceglie il caso e controlla versione e disponibilità. Il primo invio è definitivo. Ripetere lo stesso invio restituisce lo stesso esito, un invio discordante dà conflitto. |
| Separazione delle modalità | Conservare gli snapshot ordinari in `sessions`. Aggiungere `coach_attempts` per fase, origine, decisione, ID e versione, orari, stato, aiuti, selezione ed esito. Usare `coach_checks` per scadenza e tentativo assegnato. Esporre in `/api/state` solo i riepiloghi necessari. I tentativi guidati compaiono in History con etichetta distinta e non alterano l’accuratezza del quiz ordinario di [metrics](../frontend/app/model.ts). |
| Riserva delle verifiche | Escludere i casi G3 da pratica, carte, guide, ricerca, suggerimenti, chat e simulazioni. Evitare che titolo, ID descrittivi o URL svelino la risposta. Il backup di un tentativo attivo contiene identificativi, ordine e stato, senza chiavi di correzione. L’isolamento vale nell’app. Chi legge i sorgenti locali può vedere i file. |
| Database e backup | In [storage.py](../backend/storage.py) introdurre una migrazione versionata e transazionale su copia di prova. In [backup.py](../backend/backup.py) condividere un solo schema v2 con la futura fase A, a sezioni opzionali, mantenendo l’importazione v1. Ripristinare anche esposizioni, rinvii e scadenze. Prima di sostituire i dati verificare che esistano le versioni necessarie per riprendere i tentativi aperti. In caso di incompatibilità annullare l’intera operazione. |
| Integrazione con l’app | Per i contenuti ordinari consultare `study.available`. Applicare controlli equivalenti alle varianti e sospendere i casi dipendenti da una revisione ritirata. Un vault mai configurato lascia disponibili i contenuti locali verificati. Solo una valutazione esplicita della carta aggiorna FSRS. Concentrarsi su [practice.tsx](../frontend/app/practice.tsx), [overview.tsx](../frontend/app/overview.tsx) e [messages.ts](../frontend/app/messages.ts). |

## Rilascio e misurazione

### Prima sessione di lavoro · 5 ore comprese in G1

| Tempo | Attività | Risultato verificabile |
|---|---|---|
| 1 h | Congelare i casi di regressione su un database temporaneo | Ripristino v1, primo tentativo e scadenza FSRS riproducibili. |
| 1 h | Scrivere domanda, due indizi e criteri di confronto per `rag-01` | La prima richiesta di aiuto non rivela il servizio da scegliere. |
| 1 h | Definire il modello e il validatore in `backend/coaching.py` | ID, versione o opzione inesistenti escludono solo il percorso interessato. |
| 2 h | Realizzare il primo test API di avvio, indizio e invio | Prima dell’invio non compaiono soluzione e spiegazioni. Un doppio invio non duplica il tentativo. |

Chiudere poi G1 completando persistenza, secondo caso, interfaccia e collaudo. Registrare separatamente il tempo dedicato al contenuto. **Prima dimostrazione** · Dal quiz guidato raggiungere la nota, riaprire la sessione dopo il riavvio e mostrare in cronologia l’aiuto richiesto.

### Controlli prima di ogni rilascio

- [x] Eseguire i [comandi del progetto](../README.md#sviluppo-e-test) per Python, TypeScript, build e browser. Integrare `backend/test_coaching.py` e `frontend/check-coaching.mjs` nei controlli ordinari. Usare orologio simulato, dati temporanei e rete esterna bloccata. Tenere separata la verifica reale facoltativa di G4c.
- [ ] Provare tastiera e mobile, senza vault, con note sintetiche e con il vault di riferimento. Verificare sospensioni, ritorno dalla guida, salvataggio interrotto, due schede aperte e ripristino v1/v2. Controllare che la pratica ordinaria conservi gli ID, la copertura e lo storico del lotto installato.
- [ ] In caso di problemi disabilitare la funzione interessata e mantenere accessibile la pratica. Conservare il database aggiornato e le revisioni richieste dai tentativi aperti. Provare la procedura di ritorno su una copia prima di ripristinare software precedente.

### Come decidere se estendere il tutor

Dopo G3, verificare che una sessione guidata entri in dieci minuti, che nessuna variante sia anticipata e che ogni risultato distingua aiuti e ripetizioni. Per il pilota leggere i singoli errori. Con due decisioni sarebbe prematuro attribuire al tutor un aumento dell’apprendimento.

Per estendere il pilota, ordinare le decisioni per errori ricorrenti e assenza di alternative. Preparare poi otto decisioni per il [confronto personale a due settimane](RICERCA-NOTEBOOKLM-STUDY-COACH.md#6-come-capire-se-funziona-per-te). Confrontare a parità di tempo il metodo abituale e quello guidato, osservando quante varianti inedite sono risolte dopo sette giorni senza aiuto. Controllare anche abbandoni e tempo impiegato. Le varianti aggiuntive sono da stimare dopo G2.

## Funzioni successive

| Priorità | Funzione | Intervento e criterio di completamento | Stima aggiuntiva |
|---|---|---|---:|
| Media | Lezione interattiva | **Study these sections** combina due o tre passaggi selezionati, richiamo a nota chiusa, quiz e carta. Salva la regola personale con la citazione. Dopo una modifica, segnala la fonte da rivedere. | 8–14 h |
| Media | Piano adattivo | Estendere **Today** con il motivo della proposta, tempo residuo ed errori per decisione. Integrare la [fase C](PIANO-IMPLEMENTAZIONE-STUDIO.md#c--data-desame-e-previsione-a-sette-giorni) senza duplicare il calendario. Conservare le scadenze FSRS e i rinvii. | 6–10 h oltre alla fase C |
| Media | Schede comparative | Estrarre da due sezioni requisito, scelta, eccezione e fonte. Nascondere la scelta per esercitarsi. Salvare come bozza qualsiasi suggerimento generato, con revisione prima della pubblicazione. | 6–12 h |
| Bassa | Mappe, podcast e video | Iniziare da una mappa delle decisioni RAG. Provare poi un audio su un errore, con pausa e trascrizione. Valutare il video solo se un passaggio visivo aiuta a risolvere il caso. Confrontare il richiamo del giorno successivo con la lettura. | Da stimare dopo il pilota |

Le funzioni successive restano fuori dalle 71–123 ore. L’estensione alla generazione assistita dei quiz può riusare i criteri di G2, mantenendo revisione umana, separazione delle banche e riscontro AWS prima dell’uso in allenamento.
