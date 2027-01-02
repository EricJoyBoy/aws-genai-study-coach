# Da NotebookLM a Study Coach · Come verificare se una decisione è stata capita

**Ricerca del 1° gennaio 2027** · AWS GenAI Study Coach · Preparazione AIP-C01

**La funzione che proverei per prima è «Cambia un vincolo».** Dopo un tentativo, Study Coach chiede quale dettaglio ha guidato la scelta. Mostra il passaggio che la giustifica, poi cambia un requisito e chiede se la soluzione regge ancora. Qualche giorno dopo, propone un caso mai visto senza suggerimenti. Il risultato utile è saper decidere in autonomia anche quando cambia lo scenario.

| Decisione | Motivo |
|---|---|
| **Ora** · Percorso guidato offline con spiegazione e nuovo caso | Le prove più solide sostengono i quiz, la spiegazione personale e il ripasso a distanza. Study Coach collega già errore, spiegazione dell’alternativa, sezione della nota e fonte AWS. |
| **Poi** · Domande libere sulle fonti | Nella prova locale i 25 collegamenti diretti portano tutti a una sezione esistente. Nessuna delle 50 domande ricavate dalle flashcard restituisce la sezione prevista tra i primi tre risultati del motore attuale. |
| **Più avanti** · Podcast e video | Nei confronti diretti su NotebookLM, coinvolgimento e risultati delle prove non vanno sempre di pari passo. Per l’esame misurerei prima l’autonomia su casi nuovi. |

[Confronto generale fra piattaforme](RICERCA-PIATTAFORME-STUDIO.md) · [Piano di studio e simulazioni](PIANO-IMPLEMENTAZIONE-STUDIO.md) · [Progetto locale](../README.md)

## 1. Cosa suggeriscono gli studi

Ho cercato studi comparativi con prove di apprendimento, distinguendo risultati immediati, ricordo a distanza e applicazione a casi diversi. Ho affiancato le ricerche sul prodotto alle meta-analisi sui metodi didattici. È una rassegna mirata. Nelle fonti consultate non ho trovato una sperimentazione controllata su NotebookLM per AIP-C01. Non è possibile stimare quanto aumenti la probabilità di superare l’esame.

Google ha rinominato NotebookLM **Gemini Notebook** il 16 luglio 2026. Mantengo il nome NotebookLM per gli studi che lo usano. I risultati si riferiscono alle funzioni esaminate in ciascun lavoro, anche quando il prodotto è cambiato in seguito. [Annuncio di Google](https://blog.google/innovation-and-ai/products/gemini-notebook/notebooklm-gemini-notebook/)

### Studi su NotebookLM

| Domanda | Risultato osservato | Quanto pesa nella scelta |
|---|---|---|
| Serve una guida? | In un corso universitario di metodologia della ricerca, 118 studenti in tre gruppi per sei settimane. Al test finale il gruppo con NotebookLM e docente ha superato quello con uso autonomo (*p* = 0,036). Anche l’uso autonomo ha superato il controllo (*p* = 0,002). [Tezci, 2026](https://link.springer.com/article/10.1007/s10639-026-14146-2) | È un singolo studio quasi sperimentale. Suggerisce di dare una struttura alla sessione. Non dimostra che una guida software replichi l’aiuto di un docente o che il vantaggio duri nel tempo. |
| Rimane qualcosa dopo una settimana? | Su 70 studenti di inglese in Oman, il gruppo con NotebookLM ha ottenuto risultati migliori sul lessico anche la settimana seguente. Il percorso combinava video, infografiche, quiz, carte, lavoro in gruppo e supervisione. [Al Ghaithi e Behforouz, 2026](https://sisaljournal.org/archives/volume-17/sep26/alghaithi_behforouz/) | Il confronto riguarda l’intero percorso. Imparare vocaboli è diverso dal diagnosticare un errore RAG. Il dato più utile per il progetto è la presenza di una seconda verifica. |
| Conviene sostituire la lettura con un podcast? | In una valutazione con specializzandi in radiologia, la lettura ha dato miglioramenti più costanti. I podcast sono stati percepiti come più comodi e coinvolgenti, ma con meno dettagli tecnici e senza figure. [Sander e colleghi, online nel 2026](https://pubmed.ncbi.nlm.nih.gov/42963222/) | Utile per riprendere un tema già studiato. Per una configurazione AWS, lasciare visibili parametri e diagrammi e verificare la comprensione con una domanda. |
| I video sono più efficaci? | In uno studio con assegnazione casuale su tre argomenti di endodonzia, due test immediati non mostravano differenze significative. Nel terzo il gruppo video ha ottenuto 87,8% contro 83,0%. La distrazione dichiarata era maggiore con i video. [BMC Medical Education, 2026](https://link.springer.com/article/10.1186/s12909-026-10738-1) | Il risultato varia per argomento. Due confronti senza significatività non dimostrano equivalenza. Manca una prova a distanza. |

### Cosa si può trasferire con più fiducia

| Metodo | Evidenza | Scelta per Study Coach |
|---|---|---|
| **Richiamare la risposta dalla memoria** | 222 studi in classe, 48.478 studenti. Beneficio medio dei quiz sul rendimento, *g* = 0,499. [Yang e colleghi, 2021](https://pubmed.ncbi.nlm.nih.gov/33683913/) | In allenamento lasciare qualche secondo per formulare la risposta prima di vedere le alternative. |
| **Spiegare il proprio ragionamento** | 69 stime da 64 lavori sugli inviti a spiegare ciò che si sta studiando, effetto medio *g* = 0,55. [Bisra e colleghi, 2018](https://link.springer.com/article/10.1007/s10648-018-9434-x) | Chiedere «Quale requisito esclude l’alternativa più plausibile?» e offrire una risposta modello per il confronto. |
| **Distribuire i richiami** | La sintesi di 29 studi trova un vantaggio dei richiami distanziati rispetto a quelli concentrati, *g* = 0,74. Nessuna superiorità generale degli intervalli crescenti su quelli uniformi. [Latimier e colleghi, 2021](https://link.springer.com/article/10.1007/s10648-020-09572-8) | Conservare FSRS per le carte. Valutare separatamente il risultato su un caso nuovo a distanza. Lo studio non valida uno specifico algoritmo o intervallo. |
| **Applicare la conoscenza in un caso diverso** | 122 esperimenti, 10.382 partecipanti. Il vantaggio medio rispetto alla riesposizione è *d* = 0,40, con forte variabilità secondo compito e qualità del richiamo. [Pan e Rickard, 2018](https://pubmed.ncbi.nlm.nih.gov/29733621/) | Collegare i casi per decisione richiesta. Una nuova formulazione o un altro quesito con lo stesso codice di competenza, da soli, danno poche informazioni sul trasferimento. |

*g* e *d* sono differenze standardizzate fra gruppi. Non sono percentuali di miglioramento e non vanno sommate o usate per classificare i prodotti.

### Cosa succede quando si toglie l’aiuto

- **Matematica.** In un esperimento randomizzato con quasi mille studenti, l’accesso a una chat generica migliorava gli esercizi assistiti. Nella prova successiva senza aiuto il punteggio era inferiore al controllo di 5,4 punti percentuali, circa il 17% in termini relativi. Il tutor con vincoli pedagogici ha quasi annullato lo svantaggio, senza un vantaggio significativo sul controllo. [Bastani e colleghi, PNAS, 2025](https://pmc.ncbi.nlm.nih.gov/articles/PMC12232635/)
- **Programmazione.** In un esperimento su 52 sviluppatori che imparavano una libreria Python, il gruppo assistito ha ottenuto in media il 50% al quiz successivo, contro il 67% del gruppo senza AI. La differenza maggiore riguardava il debugging. L’esperimento riguarda un assistente di programmazione e una verifica immediata. [Studio degli autori](https://arxiv.org/abs/2601.20245) · [Risultati dettagliati di Anthropic](https://www.anthropic.com/research/AI-assistance-coding-skills)

Per un esame tecnico, la distinzione più utile è fra **«riesco a seguire la soluzione»** e **«riesco a scegliere la soluzione da solo»**. Registrerei sempre se la risposta è arrivata prima o dopo l’indizio.

## 2. Sette progetti da cui prendere spunto

Le funzioni provengono da manuali, repository e annunci dei produttori. Ho esaminato la documentazione pubblica senza provare i servizi con un account. Le proposte nella terza colonna sono adattamenti per Study Coach. L’esistenza di una funzione non ne dimostra l’efficacia.

| Progetto | Funzione documentata | Cosa integrerei |
|---|---|---|
| **NotebookLM / Gemini Notebook** | Scelta delle fonti, citazioni navigabili, risposte salvate con riferimenti, guida allo studio, indizi, ripresa delle carte sbagliate e percorsi che combinano sintesi, quiz e carte. [Chat e fonti](https://support.google.com/gemininotebook/answer/16179559?hl=en) · [Quiz e carte](https://support.google.com/gemininotebook/answer/16958963?hl=en) · [Percorsi interattivi](https://blog.google/innovation-and-ai/products/gemini-notebook/three-tips-study-gemini-notebook/) | **«Studia queste sezioni»** nella Libreria. Seleziona due passaggi, confronta i criteri di scelta, esercitati e salva una regola con la citazione. |
| **RemNote / Remy** | Esercizi per sezione, modalità con feedback immediato o alla consegna, domanda aggiuntiva sul punto sbagliato, ripasso mirato. [Manuale dei quiz](https://help.remnote.com/en/articles/18945464-mock-exams-and-quizzes-with-remy) | **«Cambia un vincolo»** dopo la correzione. Conserva il primo tentativo. Escludi gli indizi dalle prove a tempo. |
| **ChatGPT · Modalità studio** | Domande una alla volta, aiuti progressivi, controllo della comprensione, uso di documenti caricati. Può talvolta anticipare la risposta. [Guida ufficiale](https://help.openai.com/en/articles/11780217-using-study-mode-in-chatgpt) | **«Dammi un indizio»** che evidenzia il dato da osservare. La soluzione rimane nascosta fino all’invio. |
| **StudyFetch / Spark.E** | La chat guidata prepara un piano modificabile e apre le attività conservando il contesto. [Guided Chatting](https://www.studyfetch.com/blog/meet-guided-chatting-on-studyfetch) | Trasforma «Oggi» in un percorso che riprende dalla domanda lasciata a metà. Mostra perché propone quella nota o carta. |
| **Learn Your Way** · ricerca Google | Lettura a blocchi con domande inserite nel testo, formati alternativi e rimandi ai punti da rivedere. [Progetto e studio](https://www.research.google/blog/learn-your-way-reimagining-textbooks-with-generative-ai/) | Alla fine di una sezione proponi **«Chiudi la nota e spiegalo»**, poi riapri la frase utile al confronto. |
| **Open Notebook** · open source | Trasformazioni riutilizzabili su una fonte, risultati salvati a fianco del documento e scelta di modelli anche locali. [Trasformazioni](https://github.com/lfnovo/open-notebook/blob/main/docs/3-USER-GUIDE/transformations.md) · [Configurazioni locali](https://github.com/lfnovo/open-notebook/blob/main/docs/6-TROUBLESHOOTING/faq.md) | Riusa un modello di scheda con requisito, scelta, eccezione e fonte. Salva le bozze separatamente dal vault Obsidian e dal catalogo verificato. |
| **Open DeepTutor** · open source | Percorso per obiettivo, spiegazione nelle proprie parole, evidenze di apprendimento, autovalutazione separata e ripasso programmato. [Mastery Path](https://deeptutor.info/docs/learning-workspace/mastery/) · [Question Bank](https://deeptutor.info/docs/learning-workspace/questions/) | Nelle statistiche separa **letto**, **ricordato su carta**, **risolto con aiuto** e **risolto su caso nuovo senza aiuto**. |

**Due risultati specifici da leggere con cautela.** Nel progetto Learn Your Way, 60 adolescenti sono stati assegnati casualmente a due condizioni. Alla prova a distanza, completata da 58, il punteggio medio è stato 78% contro 67% con il lettore digitale. È un esperimento dei produttori su un capitolo e su un insieme di funzioni. Il risultato non è attribuibile a NotebookLM o al solo formato multimediale. [Rapporto tecnico, sez. 5](https://arxiv.org/html/2509.13348v4) · [Risultati numerici](https://www.research.google/blog/learn-your-way-reimagining-textbooks-with-generative-ai/)

OpenAI riporta risultati preliminari di uno studio randomizzato con oltre 300 universitari. In microeconomia il punteggio con accesso alla modalità studio era più alto di circa il 15% relativo. In neuroscienze il vantaggio non era distinguibile dal controllo. Anche qui i risultati provengono dal produttore. [OpenAI, 2026](https://openai.com/index/understanding-ai-and-learning-outcomes/)

## 3. Cosa ho verificato in Study Coach

La versione locale ha già [quiz con spiegazioni per opzione e ripasso degli errori](../frontend/app/practice.tsx), [carte programmate con FSRS](../backend/study.py), [piano giornaliero](../frontend/app/overview.tsx) e [fonti per sezione con avvio dell’esercizio](../frontend/app/SourcesPanel.tsx). Aggiungere un secondo generatore di flashcard avrebbe un’utilità limitata finché rimangono i due problemi seguenti.

### La prima sessione esaurisce le alternative per i cinque quesiti RAG

Il [catalogo](../content/questions.json) comprende 25 domande verificate e 25 carte, su 20 obiettivi e 22 competenze. Venti competenze hanno un solo quesito. Le altre due hanno rispettivamente tre quesiti (1.5.4) e due (5.2.4), tutti nel [gruppo iniziale RAG](../frontend/app/model.ts). Il [piano da 20 minuti](../frontend/app/overview.tsx) su un profilo nuovo con il catalogo integro li propone tutti e cinque.

**Dopo avere completato quel blocco, per ciascuno dei cinque errori possibili rimangono zero quesiti inediti sulla stessa competenza.** La funzione «Ripassa gli errori» può riproporre la domanda. Una risposta corretta alla ripetizione può dipendere dal ricordo delle alternative.

| Obiettivo della verifica | Esempio | Come registrarlo |
|---|---|---|
| Ricordare una risposta | Ripetere `rag-01` con opzioni mescolate | Ripetizione dello stesso quesito |
| Distinguere due problemi vicini | Passare da `rag-01` sulla ricerca ibrida a `rag-02` sull’ordine dei risultati | Confronto fra decisioni della competenza 1.5.4 |
| Applicare la stessa regola altrove | Passare dai codici prodotto alla ricerca di clausole per sigla esatta e descrizione libera su un archivio compatibile | Caso nuovo sulla stessa decisione, se mai esposto prima |

Per provare il confronto subito, in una sessione guidata separata proporrei prima `rag-01` e `rag-04`, lasciando gli altri tre al seguito del percorso. Per misurare il trasferimento servono invece varianti dedicate. Anche le anteprime, le carte che rivelano il caso e le spiegazioni già viste possono influenzare il risultato. Tenere le varianti di verifica fuori dal piano ordinario fino al test e separate dai 75 quesiti riservati alla simulazione.

### Cercare una domanda intera è diverso da aprire il riferimento del quiz

Ho interrogato l’API locale con il [vault di riferimento](https://github.com/agentslx/AWS-Generative-AI-Resources/tree/6faa4822a16d4faaeeaf01642973af459afb98e0) alla revisione `6faa482`, in sola lettura e con un database temporaneo. Le query sono i fronti integrali delle 25 carte italiane della revisione `1b0d920` e delle 25 carte [inglesi](../content/questions.json). Il riferimento atteso è la coppia nota e sezione associata al quesito. Le due lingue riguardano gli stessi 25 concetti.

| Metodo e lingua | Almeno un risultato | Nota attesa nei primi 3 | Nota e sezione attese nei primi 3 |
|---|---:|---:|---:|
| Ricerca attuale · IT | 0/25 | 0/25 | **0/25** |
| Ricerca attuale · EN | 1/25 | 0/25 | **0/25** |
| Prova per sezione · IT | 23/25 | 8/25 | **1/25** |
| Prova per sezione · EN | 25/25 | 12/25 | **4/25** |

La [ricerca attuale](../backend/vault.py) richiede che tutti i termini siano presenti come prefissi nella nota. Poi [seleziona una riga rappresentativa](../backend/links.py). Funziona meglio con parole chiave mirate. Per esempio, `hybrid search` restituisce 16 note e mette *Hybrid Search* al primo posto. La frase italiana `ricerca ibrida` non restituisce risultati.

Nella variante sperimentale ho indicizzato in memoria 1.293 sezioni, cercato almeno un termine lungo tre o più caratteri e ordinato con BM25. Ho cambiato insieme unità di indicizzazione, filtro sui termini e operatore logico. Il confronto non isola l’effetto dei singoli cambiamenti. Più risultati possono essere irrilevanti. Una sezione diversa da quella attesa può comunque contenere la risposta. Questo test diagnostico non misura né la qualità generale della Libreria né quanto si impara.

**I collegamenti diretti superano un controllo diverso.** Per tutti i 25 quesiti l’API restituisce un riferimento alla sezione esistente nella nota associata. È una verifica strutturale, senza collaudo visivo. Delle 25 affermazioni locali, 2 hanno un riscontro puntuale, 22 sono da verificare e 1 è in conflitto. Lo stato del testo è distinto dalla verifica editoriale del quesito. [Registro](../content/sources.json) · [Logica dei controlli](../backend/sources.py)

Il conflitto è un buon test per il tutor. In `audit-01` gli appunti classificano `InvokeModel` di Bedrock Runtime come evento dati. AWS lo elenca tra gli eventi di gestione. Il tutor dovrebbe affiancare i due passaggi, segnalare il disaccordo e usare la fonte ufficiale per la regola tecnica. [Documentazione AWS su CloudTrail](https://docs.aws.amazon.com/bedrock/latest/userguide/logging-using-cloudtrail.html)

**Conseguenza pratica.** Dentro un quiz, usare i riferimenti già associati. Per le domande libere, provare un glossario italiano–inglese e una ricerca per sezione su domande indipendenti. La [fase E](PIANO-IMPLEMENTAZIONE-STUDIO.md) prevede già 15 richieste con risposta e 5 senza dati sufficienti. Mantenere la soglia proposta di 12/15 sezioni nei primi tre risultati e controllare i 5 casi insufficienti. Per il tutor verificare anche che ogni citazione sostenga davvero la frase e che il sistema dichiari quando manca la prova. Le 50 query di questa analisi non sostituiscono quel collaudo.

## 4. Esempio da provare in dieci minuti

**Caso RAG · Quale parte della ricerca devo cambiare?** La sequenza conserva gli scenari in inglese e le spiegazioni in italiano. Funziona anche senza generazione automatica.

> **Scenario comune** — A support assistant uses Amazon Bedrock Knowledge Bases with OpenSearch Serverless and a filterable text field. It handles part numbers and free-text requests. Semantic search retrieves 20 candidates, but only three reach the model. What would you test first?
>
> **A** — For exact part numbers, the matching manual is missing from all 20 candidates even though the code appears in its indexed text.
>
> **B** — For the same requests, the matching manual is consistently among the 20 candidates, usually at rank 12.

In A proverei la ricerca ibrida per sfruttare anche il testo. Riordinare quei 20 candidati non può far comparire il manuale assente. In B proverei il reranking perché il documento è già disponibile. **È cambiata una sola osservazione, la presenza del manuale fra i candidati.** Questa coppia originale serve per allenarsi. Dopo averla letta, considerala già vista. [Ricerca ibrida](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-test-config.html) · [Reranking](https://docs.aws.amazon.com/bedrock/latest/userguide/rerank.html)

1. **0–2 min · Tenta.** Mostra `rag-01` con le alternative inizialmente nascoste. Chiedi «Quali due tipi di ricerca deve soddisfare il sistema?». Consenti di scrivere una frase o di passare alle alternative. Registra se è stato richiesto aiuto.
2. **2–4 min · Correggi.** Se la scelta è abbassare la temperatura, chiedi «Il manuale compare fra i risultati prima che inizi la generazione?». Dopo l’invio mostra la spiegazione dell’opzione, *Hybrid Search → When to Use* e la fonte AWS. Se la risposta è giusta, chiedi quale limite avrebbe una ricerca per sola frase esatta.
3. **4–7 min · Cambia un vincolo.** Presenta il caso B o usa `rag-02` per un confronto simile nel catalogo. La distinzione è fra trovare materiale assente e riordinare materiale già trovato. Se il quesito è già noto, etichettalo come ripetizione.
4. **7–9 min · Spiega.** Nascondi gli appunti e fai completare «Sceglierei il reranking quando …, ma prima controllerei …». Mostra i due criteri attesi dopo il tentativo. Il passaggio utile è già tra i candidati e resta escluso dal numero di risultati utilizzabili. La persona confronta la propria frase con la regola.
5. **9–10 min · Programma.** Proponi la carta già collegata. Solo una valutazione esplicita aggiorna FSRS. Metti in «Oggi» una verifica separata fra sette giorni su uno scenario inedito, se disponibile.

| Osservazione | Decisione da provare | Cosa controllare |
|---|---|---|
| Identificatori esatti e descrizioni libere, archivio compatibile | Ricerca ibrida | Misurare separatamente il recupero dei codici e delle parafrasi. [Configurazione AWS](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-test-config.html) |
| Passaggio presente nei candidati, ma troppo in basso | Reranking | Controllare se entra nei primi risultati dopo il riordino. [Reranking su Bedrock](https://docs.aws.amazon.com/bedrock/latest/userguide/rerank.html) |
| Tra i candidati può entrare una sola edizione del manuale | Filtro sui metadati | Verificare che siano indicizzati il campo e il valore dell’edizione. [Filtri AWS](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-test-config.html) |

Questa tabella è una possibile versione iniziale delle [mappe di NotebookLM](https://support.google.com/gemininotebook/answer/16212283) per l’esame. Si può nascondere la colonna centrale e chiedere allo studente di ricostruirla. In un sistema reale le tre tecniche possono coesistere.

## 5. Ordine di integrazione consigliato

La prova breve a tempo della fase A resta utile per allenare il ritmo d’esame. Per migliorare l’apprendimento inizierei dalla **fase B**, con un percorso facoltativo di allenamento. Il tutor Bedrock rimane nella [milestone M6](../ROADMAP.md#m6--tutor-con-fonti).

| Priorità | Intervento | Lavoro e dipendenze | Quando considerarlo pronto |
|---|---|---|---|
| **1** | **Cambia un vincolo** con tentativo personale, indizio facoltativo e confronto fra due casi | Estensione di B in [Quiz](../frontend/app/practice.tsx) e [Statistiche](../frontend/app/model.ts). Il piano stima 10–18 ore per la sola B di base. Per due coppie di casi, stimerei altre 5–9 ore di sviluppo e 3–6 di revisione editoriale. | Dal primo errore si arriva alla sua spiegazione e a un caso scelto per decisione. Un esempio già visto è dichiarato. Una prova a tempo non mostra suggerimenti. |
| **2** | **Verifica a distanza senza aiuti** | Collegare domanda iniziale e variante con tipo di decisione, relazione fra casi, data di esposizione e aiuto usato. Integrare [Oggi](../frontend/app/overview.tsx), storico e [backup](../backend/backup.py). Stima di 6–10 ore di sviluppo e 4–8 per quattro varianti da verificare. | La verifica si distingue da una ripetizione e dall’autovalutazione FSRS. Senza casi inediti appare «Verifica non disponibile». Il ripristino conserva esiti e scadenze. |
| **3** | **Studia queste sezioni** e salva la regola con le fonti | Riutilizzare [Libreria](../frontend/app/SourcesPanel.tsx), titoli, riferimenti e quiz esistenti. Selezione limitata a 2–3 sezioni per il prototipo. Stima di 6–10 ore e 2–4 di contenuti. | Si può confrontare una decisione, aprire la riga citata e tornare al punto lasciato. La regola personale resta in SQLite. Dopo una modifica, il riferimento viene ricontrollato. |
| **4** | **Chiedi al tutor** con fonti selezionate e possibilità di dichiarare informazioni insufficienti | La fase E stima 12–22 ore per valutare la ricerca. Separare il costo successivo del tutor. Bedrock facoltativo e spento all’avvio, con anteprima degli estratti da inviare e limite di spesa. | Con il servizio spento, tutto il percorso base resta disponibile. Il tutor cita le sezioni, espone i conflitti e non usa cronologia personale o quesiti riservati come contesto. |

Le ore sono stime di pianificazione per una persona che conosce il codice. I valori ripresi dal piano e gli incrementi proposti hanno ambiti diversi e parti comuni. Non costituiscono un preventivo complessivo.

**Generazione di quiz.** La userei come aiuto editoriale per preparare varianti. Richiedere vincolo modificato, decisione attesa, spiegazioni per opzione, sezione e fonte AWS. Salvare ogni proposta come bozza separata fino alla revisione umana. Una revisione sistematica su 71 lavori in educazione medica rileva verifiche spesso affidate agli esperti e dati più scarsi sul comportamento delle domande con studenti reali. È un motivo per controllare anche ambiguità e distrattori, senza trasferire alla certificazione AWS i tassi di errore di altri settori. [Revisione del 2026](https://pubmed.ncbi.nlm.nih.gov/42160214/)

**Audio, video e mappe estese.** Li rimanderei finché il progetto non dispone di esempi nuovi per gli errori più frequenti. Se l’obiettivo è ripassare in viaggio, il primo esperimento può essere un audio breve su un errore, con una pausa per rispondere, trascrizione e link alle fonti. Misurerei il ricordo il giorno dopo e il tempo aggiuntivo di studio.

## 6. Come capire se funziona per te

Il primo test con due coppie serve a verificare che il percorso sia comprensibile e stia in dieci minuti. Per confrontare i metodi, dopo aver ampliato la banca, propongo una prova personale su due settimane.

1. Scegli otto decisioni con difficoltà e familiarità simili, raggruppate in quattro coppie. Prepara per ciascuna un esercizio iniziale e una variante mai mostrata per il test finale. Riserva anche un esempio di confronto per la modalità guidata.
2. Assegna a sorte una decisione di ogni coppia al metodo attuale e l’altra a quello guidato. Usa dieci minuti per ciascuna. Alterna l’ordine. A parità di tempo, il controllo usa nota, quiz e correzione ordinari. Il percorso guidato aggiunge la spiegazione personale e il vincolo modificato.
3. Sette giorni dopo ogni sessione presenta la variante senza note, indizi o correzione anticipata. Registra eventuali ripassi intermedi e risposte mancanti. Se un caso è già stato visto, segnala la contaminazione e non classificarlo come inedito.
4. Confronta **risposte corrette al primo tentativo su varianti inedite senza aiuti / varianti inedite presentate** per ciascun metodo. Accanto mostra quanti casi sono mancati, quanti hanno richiesto aiuti durante lo studio e il tempo reale. Per il ragionamento annota separatamente se hai identificato il vincolo decisivo e scartato l’alternativa plausibile.

Il ritardo di sette giorni è una scelta pratica per il test. Quattro casi per metodo consentono di osservare dove il flusso aiuta o rallenta. Una risposta sposta il risultato di 25 punti percentuali, quindi conviene riportare conteggi come 3/4 e replicare su altri argomenti prima di trarre conclusioni. L’esito serve a scegliere come studiare e non produce un punteggio AWS.

---

<details>
<summary>Appendice tecnica · Riprodurre il controllo locale della ricerca</summary>

Esegui il controllo dalla radice del progetto con la revisione Git `1b0d920` disponibile, le dipendenze installate e il vault di riferimento nella posizione predefinita. Il controllo usa il client di test di FastAPI, un database temporaneo e un indice SQLite in memoria. Non interroga servizi esterni e non usa lo storico personale. I numeri possono cambiare con la versione del vault, delle carte o del motore di ricerca.

```bash
.venv/bin/python - <<'PY'
from collections import Counter
from pathlib import Path
from tempfile import TemporaryDirectory
import json
import re
import sqlite3
import subprocess

from fastapi.testclient import TestClient
from backend.main import DEFAULT_VAULT, create_app

with TemporaryDirectory() as tmp, sqlite3.connect(":memory:") as db:
    db.execute("CREATE VIRTUAL TABLE sec USING fts5(note, anchor UNINDEXED, heading, body)")
    with TestClient(create_app(data_dir=Path(tmp), vault_path=DEFAULT_VAULT),
                    base_url="http://127.0.0.1") as c:
        def get(url, **params):
            r = c.get(url, params=params)
            r.raise_for_status()
            return r.json()

        state = get("/api/state")
        assert not state["error"] and not state["suspended"]
        titles = {n["id"]: n["title"] for n in state["notes"]}
        qs = state["questions"]
        refs = {}
        for key, title in titles.items():
            doc = get("/api/notes/" + key)
            lines = doc["body"].split("\n")
            heads = doc["headings"]
            for i, h in enumerate(heads):
                stop = heads[i+1]["line"] - 1 if i+1 < len(heads) else len(lines)
                body = "\n".join(lines[h["line"]:stop])
                db.execute("INSERT INTO sec VALUES(?,?,?,?)", (title, h["id"], h["title"], body))
            for r in doc["references"]:
                if r["question"]:
                    assert any(h["id"] == r["anchor"] and h["title"] == r["section"] for h in heads)
                    assert not r["suspended"] and r["question"] not in refs
                    refs[r["question"]] = (title, r["anchor"], r["status"])

        print("Note, sezioni, quiz, collegamenti", len(titles),
              db.execute("SELECT COUNT(*) FROM sec").fetchone()[0], len(qs), len(refs))
        print(Counter(r[2] for r in refs.values()))
        skills = Counter(q["skill"] for q in qs)
        print("Con alternative", [q["id"] for q in qs if skills[q["skill"]] > 1])
        original = json.loads(subprocess.check_output(
            ["git", "show", "1b0d920:content/questions.json"]
        ))
        for language, bank in (("IT", original), ("EN", qs)):
            count = Counter()
            for q in bank:
                text = q["card"]["front"]
                goal = refs[q["id"]][:2]
                assert goal[0] == q["note"]
                result = get("/api/search", q=text)
                first = result["ids"][:3]
                hits = [(titles[k], (result["hits"][k] or {}).get("section")) for k in first]
                count["API_con_risultati"] += bool(hits)
                count["API_nota"] += goal[0] in [t for t, _ in hits]
                count["API_sezione"] += goal in hits
                terms = sorted(set(re.findall(r"[^\W_]{3,}", text.lower())))
                match = " OR ".join(f'"{term}"*' for term in terms)
                top = db.execute("""SELECT note, anchor FROM sec WHERE sec MATCH ?
                    ORDER BY bm25(sec), note, anchor LIMIT 3""", (match,)).fetchall() if match else []
                count["OR_con_risultati"] += bool(top)
                count["OR_nota"] += goal[0] in [t for t, _ in top]
                count["OR_sezione"] += goal in top
            print(language, count)
PY
```

</details>
