# AWS GenAI Study Coach

Applicazione locale per preparare la certificazione **AWS Certified Generative AI Developer – Professional (AIP-C01)**. Parti da un problema di architettura, scegli la soluzione e riapri la sezione degli appunti che spiega la decisione.

[Avvio](#avvio) · [Matrice di studio](MATRICE-AIP-C01.md) · [Bacheca e issue](ROADMAP.md) · [Piano di implementazione](PIANO-IMPLEMENTAZIONE.md)

![Dashboard di Study Coach con un piano da venti minuti, il primo quiz RAG e i cinque domini](docs/dashboard.png)

## Avvio

Su macOS o Linux servono Python 3.11 o successivo con `venv` e SQLite FTS5, Node.js 20.9 o successivo e npm. Il primo avvio richiede Internet per installare le dipendenze. Non servono account o credenziali AWS.

```bash
git clone https://github.com/EricJoyBoy/aws-genai-study-coach.git
cd aws-genai-study-coach
./avvia.sh
```

Apri [Study Coach in locale](http://127.0.0.1:8765). Per fermare il server premi **Ctrl+C** nel terminale. Le volte successive basta `./avvia.sh`. A parità di sorgenti e dipendenze funziona anche offline. Per selezionare un interprete al primo avvio usa ad esempio `PYTHON=python3.13 ./avvia.sh`.

### Collegare gli appunti

Quiz e flashcard funzionano anche senza Obsidian. Per la libreria, l’app cerca la cartella seguente.

```text
~/Documents/Obsidian Vault/AWS-Generative-AI-Resources/obsidian-vault
```

Se non hai le note, puoi scaricare [la versione usata per lo sviluppo](https://github.com/agentslx/AWS-Generative-AI-Resources/tree/6faa4822a16d4faaeeaf01642973af459afb98e0) in una cartella separata dal progetto. Per indicare un percorso diverso, copia [`.env.example`](.env.example) in `.env`, imposta `VAULT_PATH` sulla sottocartella `obsidian-vault` mantenendo le virgolette e riavvia il server.

Le note vengono indicizzate in sola lettura. Dopo una modifica scegli **Libreria → Aggiorna libreria**. In **Impostazioni** trovi riferimenti mancanti o ambigui e note da ricollegare. Se il percorso è errato, l’ultimo indice valido resta disponibile.

## Prima sessione in 20 minuti

1. **5 minuti** · In **Oggi** apri *Hybrid Search*. Leggi quando conviene combinare parole chiave e vettori, poi seleziona **Segna letta**.
2. **10 minuti** · Avvia *RAG e ricerca ibrida*. Rispondi a cinque scenari in inglese. Dopo ogni invio trovi le motivazioni in italiano, la nota pertinente e la fonte AWS.
3. **5 minuti** · Ripassa cinque flashcard e valuta quanto è stato facile ricordare la risposta. FSRS pianifica il prossimo ripasso.

Per cambiare la durata usa il selettore nel piano del giorno. **Percorso** collega gli obiettivi ai cinque domini. **Cronologia** permette di riprendere una sessione o riprovare gli errori senza sovrascrivere il primo tentativo. **Statistiche** distingue accuratezza, letture e ripassi.

## Copertura e limiti

La versione locale include **25 quesiti originali** di cui quattro a risposta multipla, **25 flashcard** e una mappa di **20 obiettivi**. Le domande esercitano 22 competenze specifiche. La copertura in dashboard indica la quota di obiettivi esercitati. Per conoscere le competenze ancora da trattare consulta **Percorso** e la [guida AWS](https://docs.aws.amazon.com/aws-certification/latest/ai-professional-01.html).

Le risposte sono state confrontate con le fonti AWS indicate in [content/questions.json](content/questions.json). Le modifiche successive alla prima indicizzazione di una nota locale sospendono i quesiti associati. Per riabilitarli, ripristina la fonte o ricontrolla il contenuto, aggiorna la versione del quesito e ricarica la libreria. Le fonti esterne si aprono su richiesta e non vengono monitorate automaticamente.

Simulazione con domande riservate, tutor Bedrock e laboratori AWS sono previsti nelle [fasi M5–M7](ROADMAP.md). Questa versione non crea risorse cloud.

## Dati e backup

- L’app serve interfaccia e API da un singolo processo FastAPI su `127.0.0.1`. È pensata per uso personale sul proprio computer.
- `data/study.db` contiene una copia indicizzata delle note e i progressi. Non pubblicare questa cartella. Il piano giornaliero e i rinvii sono salvati nel browser.
- Da **Impostazioni → Esporta backup** ottieni un file JSON con cronologia dei quiz, valutazioni, letture e preferiti. Conserva separatamente il vault originale.
- Per ripristinare collega lo stesso vault, esporta i progressi correnti e usa **Ripristina backup**. La conferma sostituisce i progressi locali. La procedura non modifica i Markdown.

## Sviluppo e test

Il frontend Next.js, TypeScript e Tailwind viene compilato in `frontend/out`. Per forzare la compilazione usa `./avvia.sh --rebuild`. Dopo il primo avvio, dalla radice del progetto puoi eseguire i controlli seguenti.

```bash
.venv/bin/python -m pytest -q backend
npm --prefix frontend run typecheck
npm --prefix frontend run test:browser
```

Il test browser richiede Google Chrome, avvia un server temporaneo con dati isolati e blocca le richieste esterne. Per verificare anche tutte le sezioni delle note in una posizione personalizzata, esegui i test Python con `AIP_TEST_VAULT` impostato sul vault di riferimento.

## Fonti e attribuzione

La libreria di riferimento contiene 97 note di [agentslx/AWS-Generative-AI-Resources](https://github.com/agentslx/AWS-Generative-AI-Resources/tree/6faa4822a16d4faaeeaf01642973af459afb98e0), pubblicate con licenza [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Le note restano nel repository originale.

Il progetto è indipendente da Amazon Web Services. Le esercitazioni sono originali e non riproducono domande ufficiali d’esame.
