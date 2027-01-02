# Fonti e collegamenti · Registro iniziale

[Analisi della Libreria](ANALISI-LIBRERIA.md) · [Piano operativo](PIANO-LIBRERIA.md)

**31 dicembre 2026** · Ho confrontato i [25 quiz](../content/questions.json) con le intestazioni del vault e consultato i 22 URL tecnici AWS. Tutte le coppie di titolo e sezione risultano presenti. Questa tabella delimita ciò che ciascun riferimento può sostenere. La verifica di un quesito resta separata dalla revisione editoriale dei paragrafi.

## Esempio del pannello per Hybrid Search

**Sezione attiva** · When to Use, intestazione alla riga 15. Il paragrafo riguarda codici e identificativi esatti.

| Campo | Contenuto da mostrare |
|---|---|
| Fonte tecnica | Amazon Web Services · [Configure and customize queries and response generation](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-test-config.html). Apri la sezione sul tipo di ricerca in una nuova scheda. |
| Affermazione supportata | In Bedrock Knowledge Bases, HYBRID combina vettori e testo. Nel caso OpenSearch Serverless serve un campo testuale filtrabile. Il documento non garantisce che ogni codice arrivi al primo posto. [Configurazione AWS](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-test-config.html) |
| Limite della prova | «Migliora sempre i risultati» resta da verificare. Confrontare SEMANTIC e HYBRID a parità di corpus e numero di risultati, separando richieste per codice e richieste discorsive. |
| Stato | Riscontro tecnico trovato per la singola affermazione. Data del quiz `verifiedAt` 2026-12-31. Revisione della sezione ancora da registrare. |
| Programma | [AWS, dominio 1, competenza 1.5.4](https://docs.aws.amazon.com/aws-certification/latest/ai-professional-01/ai-professional-01-domain1.html). Indica perché studiare l’architettura di recupero. Usare la guida tecnica per i prerequisiti del servizio. |
| Uscita dalla sezione | OpenSearch Serverless. Altri cinque titoli distinti sono collegati altrove nella nota. |
| Citazioni in ingresso | 12 note e 20 occorrenze a livello di nota. Espandere RAG Troubleshooting → Symptom → Root Cause → Fix → riga 53. Mostrare un estratto locale della riga sui codici mancanti e il comando «Apri nel contesto». Il rimando dal diagramma non va incluso. |
| Esercizi | `rag-01` · PRD-9821-X. Se la sessione è aperta, mostrare «Torna alla domanda». Se manca una sessione, offrire una nuova prova su richiesta. |

**Offline** · Rimangono disponibili estratto locale, titolo, ente, URL copiabile, affermazione, vincoli, stato, date, rimandi e quiz. Non scaricare documenti esterni. Aprire un URL solo con un gesto esplicito, senza inviare testo della nota, ricerca, percorso locale o identificatore di sessione. Conservare posizione e origine nella scheda dell’app.

## Due casi da trattare prima del rilascio

- **Conflitto su CloudTrail.** La sezione «Event Types» di AWS CloudTrail nel vault classifica `InvokeModel` come evento dati. Per Bedrock Runtime la [documentazione AWS](https://docs.aws.amazon.com/bedrock/latest/userguide/logging-using-cloudtrail.html) lo classifica fra gli eventi di gestione e distingue operazioni come `InvokeModelWithBidirectionalStream`. Mostrare l’avviso sul paragrafo specifico. Il quesito `audit-01` riguarda la modifica di configurazione e va valutato separatamente. Non correggere l’originale automaticamente.
- **Riferimento troppo generico.** Per `rag-02` collegare direttamente il [funzionamento del reranker](https://docs.aws.amazon.com/bedrock/latest/userguide/rerank.html). La [pagina sui parametri della query](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-test-config.html) rimane utile per strategia e filtri. Questo è un caso concreto di più fonti per una sezione.

## Inventario per sezione

Il link nella terza colonna è la pagina tecnica censita nel quiz. Il numero indica la competenza collegata. «Candidata» significa pertinente alla singola affermazione indicata, in attesa di approvazione sul testo della sezione.

| Esercizio | Nota → sezione | Fonte | Stato | Ambito e limiti |
|---|---|---|---|---|
| rag-01 | Hybrid Search → When to Use | [1.5.4 · AWS](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-test-config.html) | Candidata | Ricerca su vettori e testo grezzo con archivio supportato e campo testuale filtrabile. |
| rag-02 | RAG Troubleshooting → Retrieval Quality Deep Dive | [1.5.4 · AWS](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-test-config.html) | Integrare | L’URL generale è insufficiente per giustificare il secondo ordinamento. Aggiungere la [guida al reranking](https://docs.aws.amazon.com/bedrock/latest/userguide/rerank.html). |
| rag-03 | Bedrock Knowledge Bases → Metadata | [1.5.4 · AWS](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-test-config.html) | Candidata | Filtri sui metadati per la versione del documento. |
| rag-04 | Bedrock Knowledge Bases → Data Ingestion | [5.2.4 · AWS](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-data-source-sync-ingest.html) | Candidata | Distinguere identificativo del processo, stato e completamento della sincronizzazione. |
| rag-05 | RAG Troubleshooting → Diagnostic Flowchart | [5.2.4 · AWS](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-test-config.html) | Candidata | Controllare le condizioni di filtro. La sequenza diagnostica è un suggerimento didattico. |
| design-01 | Amazon Bedrock → Key Features | [1.1.2 · AWS](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference.html) | Candidata | Converse come interfaccia comune per modelli compatibili. Il disegno del confronto è una scelta locale. |
| model-01 | Dynamic Model Selection → How It Works | [1.2.2 · AWS](https://docs.aws.amazon.com/appconfig/latest/userguide/what-is-appconfig.html) | Candidata | Configurazione dinamica. Verificare a parte compatibilità dei modelli e rollback. |
| quality-01 | AWS Glue Data Quality → Running Data Quality in a Glue ETL Job | [1.3.1 · AWS](https://docs.aws.amazon.com/glue/latest/dg/tutorial-data-quality.html) | Candidata | Esiti a livello di riga solo per regole compatibili. |
| vector-01 | Aurora pgvector → When to Use | [1.4.1 · AWS](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/AuroraPostgreSQL.VectorDB.html) | Candidata | Requisiti Aurora PostgreSQL e pgvector, da verificare rispetto alla configurazione effettiva. |
| prompt-01 | Bedrock Prompt Management → Features | [1.6.3 · AWS](https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-management-version-create.html) | Candidata | Versione del prompt distinta dalla bozza. |
| agent-01 | Bedrock Agents → Key Concepts | [2.1.6 · AWS](https://docs.aws.amazon.com/bedrock/latest/APIReference/API_agent_ActionGroupExecutor.html) | Candidata | Scelta del gestore delle azioni tra Lambda e restituzione del controllo. |
| agent-02 | AWS Step Functions → Wait for Human Approval (Callback Pattern) | [2.1.5 · AWS](https://docs.aws.amazon.com/step-functions/latest/dg/connect-to-resource.html) | Candidata | Callback tramite token nelle integrazioni supportate. L’approvazione è logica applicativa. |
| deploy-01 | Amazon SageMaker → Deployment Options — When to Use What | [2.2.1 · AWS](https://docs.aws.amazon.com/sagemaker/latest/dg/async-inference.html) | Candidata | Richieste in coda e inferenza asincrona. Specificare che la scalabilità va configurata. |
| access-01 | Cross-Account Access → The Core Pattern: Role Assumption | [2.3.3 · AWS](https://docs.aws.amazon.com/cli/latest/reference/sts/assume-role.html) | Candidata | Permessi del chiamante e trust policy per l’accesso fra account. |
| api-01 | Exponential Backoff → Pattern | [2.4.3 · AWS](https://docs.aws.amazon.com/sdkref/latest/guide/feature-retry-behavior.html) | Candidata | Comportamento dei tentativi e jitter. Specificare SDK, modalità e versione. |
| tools-01 | Amazon Q Developer → Inline Code Suggestions | [2.5.4 · AWS](https://docs.aws.amazon.com/amazonq/latest/qdeveloper-ug/inline-suggestions.html) | Candidata | Suggerimenti in linea nell’IDE. |
| safety-01 | Bedrock Guardrails → Guardrail Types | [3.1.1 · AWS](https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-denied-topics.html) | Candidata | Definizione di argomenti vietati. Le prove con parafrasi vanno progettate localmente. |
| safety-02 | RAG Grounding → AWS Enforcement Mechanisms | [3.1.3 · AWS](https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-contextual-grounding-check.html) | Candidata | Distinguere aderenza alle fonti e pertinenza rispetto alla richiesta. |
| privacy-01 | Bedrock Guardrails → Key Principles | [3.2.2 · AWS](https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-sensitive-filters.html) | Candidata | Quando sono attivi i log, l’input può contenere testo originale. Limitare la conclusione ai log descritti. |
| audit-01 | AWS CloudTrail → Event Types | [3.3.4 · AWS](https://docs.aws.amazon.com/bedrock/latest/userguide/logging-using-cloudtrail.html) | Conflitto | Tracciare le modifiche di configurazione. Il paragrafo sulle invocazioni richiede una correzione distinta. |
| fairness-01 | SageMaker Clarify → Capabilities | [3.4.2 · AWS](https://docs.aws.amazon.com/sagemaker/latest/dg/clarify-post-training-bias-metric-rd.html) | Candidata | Interpretazione della differenza di recall fra gruppi. |
| cost-01 | Caching Strategies in Gen AI → 2. Prompt Caching (API-Level KV State Reuse) | [4.1.4 · AWS](https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-caching.html) | Candidata | Checkpoint e soglie dipendenti dal modello. |
| speed-01 | Model Response Streaming → Benefits | [4.2.1 · AWS](https://docs.aws.amazon.com/bedrock/latest/userguide/monitoring-runtime-metrics.html) | Candidata | Tempo al primo token e latenza fino all’ultimo token. |
| trace-01 | X-Ray → What X-Ray Shows | [4.3.1 · AWS](https://docs.aws.amazon.com/xray/latest/devguide/xray-concepts.html) | Candidata | Tracce e sottosegmenti. La suddivisione della pipeline richiede strumentazione. |
| eval-01 | Evaluation Metrics → For RAG / Grounded Generation | [5.1.6 · AWS](https://docs.aws.amazon.com/bedrock/latest/userguide/knowledge-base-evaluation-metrics.html) | Candidata | Pertinenza del contesto recuperato e fedeltà della risposta. |

## Come coprire le lacune

Dare priorità alle sezioni su cui si prendono decisioni o si copia codice. Per «Core ASL Example — Document Processing Pipeline» di AWS Step Functions aggiungere la [guida ASL](https://docs.aws.amazon.com/step-functions/latest/dg/concepts-amazon-states-language.html). Il riferimento al callback di `agent-02` riguarda un’altra sezione. Per «Complete Production Example» di AWS Strands usare la [guida ufficiale Strands](https://strandsagents.com/latest/documentation/docs/user-guide/quickstart/) come orientamento, poi verificare le singole API della versione impiegata. Una guida introduttiva non convalida l’esempio completo.

Le restanti sezioni senza riscontro devono riportare **Da verificare**. La copertura va calcolata per affermazioni revisionate e, separatamente, per note con almeno un riferimento. Non assegnare alle 22 note un bollino globale di attendibilità.
