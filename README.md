# AWS GenAI Study Coach

Progetto indipendente per preparare la certificazione **AWS Certified Generative AI Developer – Professional (AIP-C01)** partendo da un vault Obsidian.

L’obiettivo è allenare le decisioni architetturali. Per ogni scenario scegli una soluzione, spiega quali vincoli hanno guidato la scelta e torna alla sezione degli appunti che chiarisce eventuali errori.

**Stato del progetto** · Pianificazione. La matrice e gli esercizi proposti sono già consultabili. L’applicazione è in fase di progettazione.

| Per iniziare | Cosa trovi |
|---|---|
| [Matrice di studio](MATRICE-AIP-C01.md) | 20 obiettivi, due note per obiettivo e uno scenario da sviluppare per ciascuno |
| [Piano di implementazione](PIANO-IMPLEMENTAZIONE.md) | Fasi di sviluppo, stime, dipendenze e prove di accettazione |
| [Guida ufficiale AWS](https://docs.aws.amazon.com/aws-certification/latest/ai-professional-01.html) | Programma e criteri dell’esame |

## Prova una sessione di studio

Un assistente RAG trova prodotti simili a quello richiesto, ma spesso non recupera il manuale del codice esatto `PRD-9821-X`. Il documento è presente nell’indice.

1. Prima di leggere gli appunti, scrivi quale dato controlleresti per distinguere un problema di recupero da un errore nella generazione della risposta.
2. Confronta la tua diagnosi con [RAG Troubleshooting](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault/topics/ai-practices/RAG%20Troubleshooting.md).
3. Leggi [Hybrid Search](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault/topics/ai-practices/Hybrid%20Search.md). Come verificheresti se il cambiamento migliora le ricerche per codice senza peggiorare quelle in linguaggio naturale?

## Prossime tappe

- [ ] **Prototipo RAG** · Tre note, cinque domande in inglese, spiegazioni in italiano e storico degli errori.
- [ ] **Versione locale** · Lettura del vault in sola lettura, ricerca, quiz, flashcard e ripasso programmato. Stack previsto con Next.js, FastAPI e SQLite.
- [ ] **Simulazione** · Sessione a tempo con quesiti originali riservati alla prima prova.
- [ ] **Estensioni facoltative** · Tutor con fonti tramite Amazon Bedrock e laboratori pratici AWS.

## Fonti e attribuzione

Il piano usa come riferimento le 97 note di [agentslx/AWS-Generative-AI-Resources](https://github.com/agentslx/AWS-Generative-AI-Resources/tree/6faa4822a16d4faaeeaf01642973af459afb98e0), pubblicate con licenza [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Le note restano nel repository originale. Gli scenari di studio sono proposte didattiche indipendenti e vanno verificati sulla documentazione AWS.

AWS GenAI Study Coach è un progetto della community, senza affiliazione con Amazon Web Services.
