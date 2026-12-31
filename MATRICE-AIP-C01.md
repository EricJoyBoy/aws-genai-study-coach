# AIP-C01 · Matrice di copertura

[Apri il piano di implementazione](PIANO-IMPLEMENTAZIONE.md)

Questa matrice serve a scegliere cosa costruire e quali domande scrivere. Per ogni obiettivo della guida AWS indica due note da aprire e un caso da trasformare in esercizio. I collegamenti aprono su GitHub le note della revisione usata per il piano. Per studiare offline, cerca gli stessi titoli nel tuo vault Obsidian.

**Prima sessione** · Parti da 1.5 e 5.2. Le cinque domande previste per queste due righe costituiscono il prototipo e rientrano nel traguardo delle prime 25.

**Come leggere le colonne** · Le cifre indicano obiettivi cumulativi di scrittura. La colonna «100» comprende le prime 25 domande e le 75 riservate alla prima simulazione. Le [25 domande di allenamento](content/questions.json) sono disponibili con le motivazioni di ogni opzione e le fonti AWS. La simulazione resta pianificata. Registra ogni domanda sotto un unico obiettivo principale, anche quando riguarda più argomenti.

I pesi per dominio provengono dalla [guida AWS AIP-C01](https://docs.aws.amazon.com/pdfs/aws-certification/latest/ai-professional-01/ai-professional-01.pdf#page=9). La distribuzione per singolo obiettivo e gli scenari sono proposte per il progetto. Ogni collegamento a una nota è un punto di partenza. Per approvare un quesito occorre verificare la specifica competenza e il comportamento del servizio sulla documentazione AWS.

## D1 · Modelli, dati e conformità · 31%

[Obiettivi e competenze AWS del dominio 1](https://docs.aws.amazon.com/aws-certification/latest/ai-professional-01/ai-professional-01-domain1.html)

| Obiettivo | Note del vault | Scenario da sviluppare | 25 | 100 |
|---|---|---|---:|---:|
| **1.1** Progettare la soluzione | [Amazon Bedrock](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault/topics/services/Amazon%20Bedrock.md) · [Amazon SageMaker](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault/topics/services/Amazon%20SageMaker.md) | Scegliere una soluzione con un vincolo di latenza e uno di gestione del modello. Definire come provarla. | 1 | 4 |
| **1.2** Scegliere e configurare il modello | [Dynamic Model Selection](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault/topics/ai-practices/Dynamic%20Model%20Selection.md) · [Model Inference Parameters](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault/topics/ai-practices/Model%20Inference%20Parameters.md) | Confrontare due modelli sugli stessi input usando qualità, costo e latenza. | 1 | 5 |
| **1.3** Validare e preparare i dati | [AWS Glue Data Quality](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault/topics/services/AWS%20Glue%20Data%20Quality.md) · [Data Processing & Transformation](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault/topics/data-practices/Data%20Processing%20%26%20Transformation.md) | Gestire record incompleti prima dell’indicizzazione senza perdere le righe valide. | 1 | 4 |
| **1.4** Progettare l’archivio vettoriale | [Data Storage Selection](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault/topics/data-practices/Data%20Storage%20Selection.md) · [Aurora pgvector](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault/topics/services/Aurora%20pgvector.md) | Confrontare due archivi per un team che usa già PostgreSQL e richiede filtri sui metadati. | 1 | 4 |
| **1.5** Progettare il recupero dei documenti | [Hybrid Search](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault/topics/ai-practices/Hybrid%20Search.md) · [Bedrock Knowledge Bases](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault/topics/services/Bedrock%20Knowledge%20Bases.md) | Confrontare ricerca ibrida, filtri e riordino dei risultati per codici prodotto e richieste in linguaggio naturale. | 3 | 9 |
| **1.6** Gestire i prompt | [Prompt Engineering](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault/topics/ai-practices/Prompt%20Engineering.md) · [Bedrock Prompt Management](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault/topics/services/Bedrock%20Prompt%20Management.md) | Versionare un prompt e definire una prova di regressione prima del rilascio. | 1 | 5 |
| **Totale D1** | | | **8** | **31** |

## D2 · Implementazione e integrazione · 26%

[Obiettivi e competenze AWS del dominio 2](https://docs.aws.amazon.com/aws-certification/latest/ai-professional-01/ai-professional-01-domain2.html)

| Obiettivo | Note del vault | Scenario da sviluppare | 25 | 100 |
|---|---|---|---:|---:|
| **2.1** Integrare agenti e strumenti | [Bedrock Agents](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault/topics/services/Bedrock%20Agents.md) · [AWS Step Functions](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault/topics/services/AWS%20Step%20Functions.md) | Progettare un rimborso con una fase esplorativa e una fase che richiede approvazione umana. | 2 | 7 |
| **2.2** Distribuire i modelli | [Bedrock Custom Model Import](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault/topics/services/Bedrock%20Custom%20Model%20Import.md) · [Amazon SageMaker](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault/topics/services/Amazon%20SageMaker.md) | Confrontare due opzioni di rilascio per un modello personalizzato con picchi di traffico. | 1 | 4 |
| **2.3** Integrare sistemi aziendali | [Cross-Account Access](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault/topics/security-practices/Cross-Account%20Access.md) · [Data Compliance & Residency](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault/topics/security-practices/Data%20Compliance%20%26%20Residency.md) | Disegnare i confini di accesso per due account e dati soggetti a vincoli geografici. | 1 | 5 |
| **2.4** Integrare le API dei modelli | [Model Response Streaming](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault/topics/ai-practices/Model%20Response%20Streaming.md) · [Exponential Backoff](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault/topics/ai-practices/Exponential%20Backoff.md) | Gestire errori temporanei e interruzioni durante una risposta in streaming. | 1 | 6 |
| **2.5** Integrare applicazioni e strumenti di sviluppo | [Amazon Q Developer](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault/topics/services/Amazon%20Q%20Developer.md) · [AWS API Gateway](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault/topics/services/AWS%20API%20Gateway.md) | Aggiungere un assistente a un prodotto esistente. Distinguere il percorso utente dagli strumenti per chi sviluppa. | 1 | 4 |
| **Totale D2** | | | **6** | **26** |

## D3 · Sicurezza e governance · 20%

[Obiettivi e competenze AWS del dominio 3](https://docs.aws.amazon.com/aws-certification/latest/ai-professional-01/ai-professional-01-domain3.html)

| Obiettivo | Note del vault | Scenario da sviluppare | 25 | 100 |
|---|---|---|---:|---:|
| **3.1** Controllare input e output | [Bedrock Guardrails](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault/topics/services/Bedrock%20Guardrails.md) · [RAG Grounding](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault/topics/ai-practices/RAG%20Grounding.md) | Separare i test per contenuti vietati dalle verifiche sul supporto delle fonti. | 2 | 6 |
| **3.2** Proteggere dati e accessi | [IAM for ML Workloads](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault/topics/security-practices/IAM%20for%20ML%20Workloads.md) · [Data Security & Governance](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault/topics/data-practices/Data%20Security%20%26%20Governance.md) | Limitare l’accesso ai documenti per reparto ed evitare dati personali nei log. | 1 | 5 |
| **3.3** Governance e conformità | [AWS CloudTrail](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault/topics/monitoring-practices/AWS%20CloudTrail.md) · [Organization-Wide Access Control](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault/topics/security-practices/Organization-Wide%20Access%20Control.md) | Definire quali evidenze conservare per ricostruire una modifica di configurazione. | 1 | 5 |
| **3.4** Applicare i principi di IA responsabile | [Responsible AI](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault/topics/security-practices/Responsible%20AI.md) · [SageMaker Clarify](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault/topics/services/SageMaker%20Clarify.md) | Indagare differenze nella qualità delle risposte fra gruppi di utenti e comunicarne i limiti. | 1 | 4 |
| **Totale D3** | | | **5** | **20** |

## D4 · Efficienza operativa · 12%

[Obiettivi e competenze AWS del dominio 4](https://docs.aws.amazon.com/aws-certification/latest/ai-professional-01/ai-professional-01-domain4.html)

| Obiettivo | Note del vault | Scenario da sviluppare | 25 | 100 |
|---|---|---|---:|---:|
| **4.1** Ottimizzare i costi | [Model Routing & Cascading](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault/topics/ai-practices/Model%20Routing%20%26%20Cascading.md) · [Caching Strategies in Gen AI](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault/topics/ai-practices/Caching%20Strategies%20in%20Gen%20AI.md) | Confrontare costo per risposta utile e rischio di servire una risposta obsoleta. | 1 | 4 |
| **4.2** Ottimizzare le prestazioni | [On-Demand vs Provisioned Throughput](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault/topics/ai-practices/On-Demand%20vs%20Provisioned%20Throughput.md) · [Model Response Streaming](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault/topics/ai-practices/Model%20Response%20Streaming.md) | Distinguere tempo al primo token e tempo totale con traffico variabile. | 1 | 4 |
| **4.3** Monitorare l’applicazione | [Amazon CloudWatch](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault/topics/monitoring-practices/Amazon%20CloudWatch.md) · [X-Ray](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault/topics/monitoring-practices/X-Ray.md) | Impostare un allarme e isolare la componente che introduce latenza. | 1 | 4 |
| **Totale D4** | | | **3** | **12** |

## D5 · Valutazione e diagnosi · 11%

[Obiettivi e competenze AWS del dominio 5](https://docs.aws.amazon.com/aws-certification/latest/ai-professional-01/ai-professional-01-domain5.html)

| Obiettivo | Note del vault | Scenario da sviluppare | 25 | 100 |
|---|---|---|---:|---:|
| **5.1** Valutare la qualità | [Evaluation Metrics](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault/topics/ai-practices/Evaluation%20Metrics.md) · [Model Evaluation Strategy](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault/topics/ai-practices/Model%20Evaluation%20Strategy.md) | Preparare un insieme di casi che misuri separatamente recupero e fedeltà della risposta. | 1 | 5 |
| **5.2** Diagnosticare i guasti | [RAG Troubleshooting](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault/topics/ai-practices/RAG%20Troubleshooting.md) · [Bedrock Knowledge Bases](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault/topics/services/Bedrock%20Knowledge%20Bases.md) | Distinguere un indice vuoto da un recupero impreciso e scegliere quale evidenza raccogliere prima. | 2 | 6 |
| **Totale D5** | | | **3** | **11** |

## Controllo editoriale

- [x] Per ogni riga, assegnare alle domande una competenza precisa della guida, ad esempio 1.5.4 per la ricerca ibrida.
- [x] Controllare che ogni scenario renda espliciti i vincoli che determinano la scelta. Se mancano elementi per decidere, correggere la domanda.
- [x] Aggiungere una spiegazione per ciascuna alternativa, un riferimento alla sezione della nota e una fonte tecnica AWS con data di verifica.
- [ ] Tenere separate le domande di allenamento e quelle riservate. Escludere dalle flashcard testi e soluzioni della simulazione.
- [ ] Confrontare le competenze ancora scoperte con la guida prima di espandere la banca. Una domanda per obiettivo consente di iniziare, ma lascia molte competenze da esercitare.

Le note sono tratte da [AWS-Generative-AI-Resources](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/README.md), revisione `6faa482`. La matrice contiene collegamenti agli originali e scenari di studio formulati per questo progetto.
