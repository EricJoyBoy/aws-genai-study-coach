# Study Coach · Integrare le guide e coprire le 98 competenze AIP-C01

**Piano proposto il 1° gennaio 2027** · [Prompt migliorato](PROMPT-PIANO-GUIDE-QUIZ-AIP-C01.md) · [Registro dei 76 quesiti](REGISTRO-76-QUIZ-AIP-C01.md) · [Ricerca delle guide](RICERCA-GUIDE-AIP-C01.md)

**Stato del 2 gennaio 2027** · [Prompt L1](PROMPT-IMPLEMENTAZIONE-L1-AIP-C01.md) · [Prompt L2](PROMPT-IMPLEMENTAZIONE-L2-AIP-C01.md) · [Prompt L3](PROMPT-IMPLEMENTAZIONE-L3-AIP-C01.md) · [Prompt L4](PROMPT-IMPLEMENTAZIONE-L4-AIP-C01.md) · [Guida all’uso](../README.md#library) · [Matrice attuale](../MATRICE-AIP-C01.md#current-coverage-after-phase-7)

I sette lotti hanno portato il catalogo da 25 a 101 quiz e coperto le 98 competenze. La seconda serie di L4 aggiunge 14 casi originali e 14 carte. Il catalogo ora comprende **58 guide, 115 quiz e 115 flashcard**. Le tabelle e le stime sotto riportano il piano iniziale.

**Dominio 2** · Le 11 domande disponibili a fine L3 e i 14 quiz di [Set 1 · Core](http://127.0.0.1:8765/#guides/phase/4) coprono le 25 competenze. [Set 2 · Applied](http://127.0.0.1:8765/#guides/phase/4/2) esercita le stesse 14 competenze con decisioni diverse. Le tre nuove guide collegano la documentazione AWS e una lettura facoltativa CertUp in italiano. Le altre dieci guide condivise presentano undici casi, ciascuno con un proprio esempio. Il totale del dominio è di 39 quiz.

**Collaudo** · Il [catalogo](../content/guides.json) contiene 91 collegamenti tra guide e 90 quiz. Un caso sulla segmentazione ha due letture. Lo [schema](../backend/guides.py) considera i vecchi collegamenti come prima serie. Il [test browser](../frontend/check-guides.mjs) verifica selezione, quiz e carte delle due serie. I [test API](../backend/test_api.py) includono il ripristino dai cataloghi da 25, 30, 45, 61 e 101 quiz.

## Decisione e traguardi

Aggiungere **Guide** alla Libreria, con schede in inglese consultabili offline, indicazione della lingua originale, collegamenti esterni facoltativi e un esercizio raggiungibile da ogni scheda didattica. Pubblicare in sette lotti **76 quesiti originali di allenamento e 76 flashcard**. Il primo rilascio offre sei guide e cinque casi, uno per dominio. Il secondo aggiunge 15 casi, così ciascuno dei 20 obiettivi avrà un esercizio su una competenza finora scoperta.

| Indicatore | Oggi | Dopo L1 | Dopo L2 | Dopo L3 | A regime |
|---|---:|---:|---:|---:|---:|
| Quesiti di pratica e relative carte | 25 | 30 | 45 | 61 | **101** |
| Competenze distinte con almeno un quesito | 22/98 | 27/98 | 42/98 | 58/98 | **98/98** |
| Competenze senza un quesito | 76 | 71 | 56 | 40 | **0** |
| Approfondimenti nel nuovo catalogo Guide | 0 | 6 | 20 | 22 | **34** |

Il risultato riguarda il catalogo pubblicato. Una singola domanda per competenza offre un primo esercizio. Per verificare la padronanza servono anche casi diversi e prestazioni ripetute. Le voci di programma e le schede delle piattaforme di simulazione restano fuori dal conteggio dei 34 approfondimenti.

**Stima di progetto** · 165–278 ore per una persona, circa 17–28 settimane a 10 ore settimanali. La prima verifica completa con un caso per dominio è prevista tra la quinta e la settima settimana. Le ipotesi e le modalità di ricalcolo sono [in fondo al piano](#tempi-e-ricalibrazione).

## Base verificata e vincoli

Ho confrontato i codici dei cinque domini della [guida AWS](https://docs.aws.amazon.com/aws-certification/latest/ai-professional-01/ai-professional-01.html) con [tasks.json](../content/tasks.json). Dai 98 codici ho sottratto le competenze distinte dei quesiti caricati da [read_content](../backend/main.py). Il catalogo iniziale conservava ciascuno dei 25 quesiti, la relativa carta e le motivazioni in inglese in un unico file. Le etichette dell’interfaccia sono riportate qui in italiano per descrivere le funzioni. Il [registro tecnico attuale](../content/sources.json) contiene 61 affermazioni collegate ai quiz, di cui 37 con riscontro, 22 candidate e due in conflitto. Le due integrazioni supplementari sono separate. La verifica di un quesito e quella di una frase negli appunti hanno stati e date diversi.

| Dominio | Peso AWS | Competenze oggi | Aggiunte | Quesiti oggi → finali |
|---|---:|---:|---:|---:|
| [D1 · Modelli, dati e conformità](https://docs.aws.amazon.com/aws-certification/latest/ai-professional-01/ai-professional-01-domain1.html) | 31% | 6/28 | 22 | 8 → 30 |
| [D2 · Implementazione e integrazione](https://docs.aws.amazon.com/aws-certification/latest/ai-professional-01/ai-professional-01-domain2.html) | 26% | 6/25 | 19 | 6 → 25 |
| [D3 · Sicurezza e governance](https://docs.aws.amazon.com/aws-certification/latest/ai-professional-01/ai-professional-01-domain3.html) | 20% | 5/15 | 10 | 5 → 15 |
| [D4 · Efficienza e ottimizzazione](https://docs.aws.amazon.com/aws-certification/latest/ai-professional-01/ai-professional-01-domain4.html) | 12% | 3/16 | 13 | 3 → 16 |
| [D5 · Valutazione e diagnosi](https://docs.aws.amazon.com/aws-certification/latest/ai-professional-01/ai-professional-01-domain5.html) | 11% | 2/14 | 12 | 3 → 15 |
| **Totale** | **100%** | **22/98** | **76** | **25 → 101** |

**Perché 101 domande per 98 competenze** · Tre quesiti già presenti hanno il codice 1.5.4 e due il codice 5.2.4. Conserviamo tutti i casi e i relativi progressi. Usiamo il peso d’esame per ordinare il lavoro, lasciando a ogni competenza scoperta un nuovo quesito.

La colonna «100» della [matrice storica](../MATRICE-AIP-C01.md) somma 25 quesiti di pratica e 75 riservati alla simulazione. Mantenere quel riferimento storico. Aggiungere una vista separata per i 101 di pratica e aggiornare i test che usano la vecchia colonna «25». Se in futuro si completa anche [M5, fase D](PIANO-IMPLEMENTAZIONE-STUDIO.md#d--simulazione-completa-aip-c01), le banche conterranno complessivamente 176 quesiti distinti. La scrittura dei 75 riservati resta nelle stime di M5. Non mostrarli in Guide, quiz ordinari, ricerca, carte o suggerimenti.

## Esperienza da realizzare

**Prima prova con 1.5.1** · In Libreria cerco «chunking», scelgo **Guide**, apro la scheda della lezione italiana e leggo la sintesi in inglese. Da **Vai alla nota** raggiungo *Chunking Strategies → 5. Hierarchical Chunking (Parent-Child)*. Nel pannello **Fonti** distinguo la [regola AWS](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-chunking.html) dal [caso GitHub](https://github.com/aws-samples/amazon-bedrock-samples/blob/6384e45f184f7bfbefb6dda2ee267551e591d221/docs/rag/knowledge-bases/features-examples/02-optimizing-accuracy-retrieved-results/advanced_chunking_options.md#L378-L405). Apro **Esercitati** e rispondo in inglese. Dopo la correzione rileggo la guida, poi torno alla domanda con stato, ordine delle opzioni e posizione intatti.

| Punto di ingresso | Comportamento verificabile |
|---|---|
| **Libreria → Note / Guide** | Conservare Note come vista iniziale. In Guide cercare titolo, sintesi, fornitore e codice. Filtrare per dominio, obiettivo, competenza, lingua della risorsa e tipo di accesso. Mostrare separatamente il totale delle 97 note del vault di riferimento. |
| **Scheda guida** | Mostrare autore, lingua originale, una sintesi in inglese scritta per Study Coach, decisione da saper motivare, limite noto, data dell’ultimo controllo e disponibilità. Azioni separate per aprire nota, esercitarsi e consultare il sito. Se la guida serve più competenze, selezionare prima il caso. |
| **Lettore → Fonti** | Sotto la fonte primaria della sezione mostrare gli approfondimenti pertinenti. Raggruppare quelli relativi ad altre sezioni. Un avviso di conflitto ha precedenza sul pulsante del quiz. Su telefono riusare il pannello inferiore del lettore. |
| **Percorso** | Per ciascuna competenza rendere visibili guide, quesiti disponibili e tentativi personali. Un filtro diretto porta alla scheda pertinente. Le due note principali di ogni obiettivo restano disponibili. |
| **Quiz e ripasso** | Mostrare il collegamento alla guida della competenza dopo l’invio, vicino alla motivazione. Per la carta attendere che sia girata. Prima dell’invio evitare suggerimenti che svelino la risposta. Tornando da un errore, proporre solo un caso diverso effettivamente disponibile. |
| **Indietro e aggiornamento** | Conservare origine, scheda, filtri, ricerca, focus, scorrimento e indice del quesito nella cronologia della scheda. Se si apre una lettura esterna in una nuova scheda, mantenere la sessione attiva e le eventuali selezioni al ritorno. |

**Senza rete o senza vault** · La scheda locale resta leggibile. Il sito esterno richiede rete e si apre solo con un clic. Se manca la nota, disabilitare solo l’azione corrispondente e spiegare il motivo. Rispettare la disponibilità restituita dal server per quiz e carte. Un primo avvio senza vault consente la pratica. Se il percorso è illeggibile e c’è un ultimo indice valido, mantenerlo con avviso. Se un aggiornamento valido rileva una nota già registrata rimossa, modificata o ambigua, mostrare la sospensione e mantenere accessibile la cronologia.

## Quali risorse integrare

Il [registro](REGISTRO-76-QUIZ-AIP-C01.md) propone 65 URL tecnici AWS distinti per i 76 casi e 34 letture di supporto. Per 1.5.1 ce ne sono due. Le candidate possono richiedere ulteriori fonti per sostenere tutte le opzioni. La scelta editoriale iniziale è conservare in locale i metadati e sintesi originali. Aprire gli originali su richiesta. Nessuna copia automatica di pagine, notebook, corsi o banche di domande.

| Famiglia | Dove compare e come trattarla |
|---|---|
| [Guida AIP-C01](https://docs.aws.amazon.com/aws-certification/latest/ai-professional-01/ai-professional-01.html) e documentazione dei servizi | Programma per pesi e competenze. Documentazione tecnica per la risposta e le condizioni di validità. Riusare i titoli in inglese già presenti e deduplicare gli URL. |
| **27 lezioni in italiano di [CertUp](https://www.certup.it/learn/corsi/aip-c01-preparation/)** | Schede tematiche collegate alla singola lezione. Usare i codici AWS come indice comune. I sei moduli del corso descrivono il percorso del fornitore. |
| **Due articoli di Alaudeen** su [recupero e API](https://builder.aws.com/content/3N3C9jA5OFZoMX6KL8k0TO5pLqW/aip-c01-study-notes-part-1-of-2-the-exam-reading-questions-and-core-topics) e [sicurezza e valutazione](https://builder.aws.com/content/3N3EQNSgN94Yr6aGX60xStmFfOk/aip-c01-study-notes-part-2-of-2-agents-safety-security-numbers-and-a-self-test), **una guida di [Atwan](https://tatwan.github.io/aip/troubleshooting-eval.html)** | Tre letture in inglese. Aggiungere alla scheda il nome del paragrafo utile e una domanda guida originale. I consigli degli autori richiedono riscontro prima di entrare nella correzione. |
| **Quattro risorse GitHub** · [Bedrock Samples](https://github.com/aws-samples/amazon-bedrock-samples/blob/6384e45f184f7bfbefb6dda2ee267551e591d221/docs/rag/knowledge-bases/features-examples/02-optimizing-accuracy-retrieved-results/advanced_chunking_options.md#L378-L405), [Workshop](https://github.com/aws-samples/amazon-bedrock-workshop/blob/0d7c6fb519e80657d65ddfc7ffb28c713ed4ffbd/01_Inference_APIs/01_Inference_APIs.ipynb), [jrajath94](https://github.com/jrajath94/aws-aip-c01-study-guide/blob/f18a9fa05891bcdab1b9db9dea7ccccd05304864/volume-d5-testing-validation.html#L1702-L1715), [vicsz](https://github.com/vicsz/aip-c01-study-notes/blob/363732c7a7d5d2a93e312ef2b05c1ae798e55a73/README.md#L310-L329) | Fissare URL con commit e sezione. Per i primi due indicare il costo possibile dell’esecuzione cloud e le licenze [Samples](https://github.com/aws-samples/amazon-bedrock-samples/blob/6384e45f184f7bfbefb6dda2ee267551e591d221/LICENSE) e [Workshop](https://github.com/aws-samples/amazon-bedrock-workshop/blob/0d7c6fb519e80657d65ddfc7ffb28c713ed4ffbd/LICENSE). Per le altre due licenza di riuso non verificata. Collegare i file senza incorporarli. Nessun avvio di codice. |
| [Vault agentslx](https://github.com/agentslx/AWS-Generative-AI-Resources) | Riusare le 97 note già indicizzate in sola lettura. Mantenere [attribuzione e licenza](https://github.com/agentslx/AWS-Generative-AI-Resources/blob/6faa4822a16d4faaeeaf01642973af459afb98e0/LICENSE). Correzioni e integrazioni restano nel progetto. |
| [Skill Builder](https://skillbuilder.aws/category/exam-prep/generative-ai-developer-professional-AIP-C01), [Tutorials Dojo](https://portal.tutorialsdojo.com/courses/free-aws-certified-generative-ai-developer-professional-practice-exams-sampler/), [simulatore CertUp](https://www.certup.it/certifications/aws/aws-certified-generative-ai-developer-professional/) | Gruppo **Allenamento esterno** con tre collegamenti, lingua, account, campione gratuito e offerta a pagamento dove prevista. Nessun punteggio importato e nessun accesso automatico. I contenuti dietro login sono valutati dalle schede pubbliche. |
| Fonti escluse nella [ricerca](RICERCA-GUIDE-AIP-C01.md#fonti-che-non-userei-per-pianificare-lesame) | Tenere fuori dal percorso i dati su formati e pesi discordanti, le raccolte di provenienza incerta e il materiale d’esame riservato. |

### Passaggi da correggere o integrare prima del rilascio

- **API Gateway, 2.5.1, L2** · Il lettore mostra la correzione di *The Streaming Problem* prima dell’azione per avviare il quiz. Il riscontro di `aip-2-5-1-01` in [sources.json](../content/sources.json) sostituisce l’avviso preliminare. Spiega la differenza tra limite di banda e attesa dei primi 10 MB e collega la documentazione della REST API e del proxy Lambda. [API Gateway](https://docs.aws.amazon.com/apigateway/latest/developerguide/response-transfer-mode.html) · [Lambda proxy](https://docs.aws.amazon.com/apigateway/latest/developerguide/response-transfer-mode-lambda.html)
- **CloudTrail, prima di L1** · Conservare il conflitto già segnalato per `audit-01`. Verificare che l’interfaccia distingua gli eventi di gestione come `InvokeModel` dagli eventi dati come `StartAsyncInvoke`. Un conflitto della nota non annulla automaticamente la verifica di un quiz su una decisione diversa. [Classificazione AWS](https://docs.aws.amazon.com/bedrock/latest/userguide/logging-using-cloudtrail.html)
- **Connettori, 1.4.4, L3** · La tabella di *RAG → Supported Connectors* richiede contesto. Per Confluence AWS distingue i connettori esistenti dalla creazione di nuovi connettori nelle knowledge base gestite dal cliente a partire dal 30 settembre 2026. Il caso e la nota di approfondimento precisano il tipo di base, la data e lo stato del connettore. [Avviso del servizio](https://docs.aws.amazon.com/bedrock/latest/userguide/confluence-data-source-connector.html)
- **Sezioni parziali** · Per le righe «Integrare» preparare una breve spiegazione locale e verificare che la fonte primaria copra il criterio decisivo. Per esempio, *Implementation* descrive lo streaming, mentre [ConverseStreamOutput](https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_ConverseStreamOutput.html) identifica gli eventi specifici del quiz 2.4.2.

## Interventi tecnici e dipendenze

I percorsi senza link nella tabella indicano file nuovi. Le stime includono i test della singola attività. Usare il formato inglese corrente dei cataloghi locali, preservando il contratto di [lettura e fonti](PIANO-LIBRERIA.md#fonti-consultabili-e-responsabilità-editoriale).

| Ordine | Attività e file | Criterio di completamento | Ore |
|---|---|---|---:|
| T1 | Creare `content/guides.json`, `backend/guides.py` e test di integrità. Separare le risorse dalle associazioni. Adattare [test_content.py](../backend/test_content.py) ai lotti. | Il controllo iniziale ritrova i 25 ID storici e accetta le cinque nuove associazioni in un catalogo di prova. ID duplicato, URL estraneo, versione o competenza inesistenti falliscono con messaggio preciso. | 5–8 |
| T2 dopo T1 | Integrare il caricamento in [main.py](../backend/main.py), le ancore di [links.py](../backend/links.py), i riscontri di [sources.py](../backend/sources.py) e la disponibilità di [study.py](../backend/study.py). | L’API risolve le schede con e senza vault. Una risorsa esterna non può apparire come riscontro tecnico. Un aggiornamento fallito conserva l’ultimo catalogo valido. | 5–8 |
| T3 dopo T2 | Aggiungere `GuideList.tsx` e `GuideCard.tsx`. Integrare [Libreria](../frontend/app/library.tsx), [tipi](../frontend/app/model.ts), [navigazione](../frontend/app/navigation.ts), [pagina](../frontend/app/page.tsx) e [messaggi](../frontend/app/messages.ts). | Ricerca locale, filtri, apertura, ricarica e ritorno funzionano sia per guide italiane sia per guide inglesi. Si può cercare 1.5.1 senza aprire il vault. | 7–11 |
| T4 dopo T3 | Collegare [lettore](../frontend/app/ReaderPage.tsx), [Fonti](../frontend/app/SourcesPanel.tsx), [Percorso e statistiche](../frontend/app/overview.tsx) e [quiz](../frontend/app/practice.tsx). | Il percorso guida → nota → quiz → correzione → guida mantiene lo stato. Quiz sospesi assenti dalle azioni. Contatori distinti per catalogo, disponibilità e attività. | 5–8 |
| T5 dopo T4 | Estendere [test API](../backend/test_api.py), [browser](../frontend/check.mjs), [lettore](../frontend/check-reader.mjs) e istruzioni di rilascio. | Passano casi pilota, vault assente e sintetico, filtro per lingua originale, navigazione mobile, ripristino di un backup v1 e prova senza rete. | 6–9 |
| T6 prima di L7 | Allineare il massimo di [NewSession](../backend/study.py) e di tutte le azioni di avvio in [practice.tsx](../frontend/app/practice.tsx) e [page.tsx](../frontend/app/page.tsx). | Una selezione da 101 ID validi e 101 errori da riprovare funzionano integralmente. Verificare anche la soglia superiore, la consegna e il ripristino. | 4–6 |
| | **Sviluppo e collaudo** | **28–44 h fino a L1 e 4–6 h per T6** | **32–50** |

**Decisione sul limite di sessione** · Ho riprodotto il limite attuale del validatore con ID sintetici. Accetta 100 elementi, respinge 101. Il selettore del quiz misto espone tutte le domande e l’azione «Ripassa gli errori» può inviare l’intero elenco. Per il rilascio proporrei un limite esplicito di 101 per l’allenamento, esposto da `/api/state` come `maxPracticeItems`. Il client usa il valore ricevuto in tutti gli ingressi. Un vecchio server usa il limite di 100. Oltre il massimo proporre due sessioni indicando quanti casi restano. Evitare troncamenti silenziosi. I limiti delle prove da 5 e 75 restano separati.

### Dati e collegamenti

Tenere `questions.json` come fonte di ID, versione, competenza, nota, sezione, URL tecnico, domanda, opzioni, spiegazioni e carta del quiz. `sources.json` conserva titolo tecnico, affermazione, impronta, esito ed eventuali fonti aggiuntive. Mantenere la lista dei domini tecnici consentiti in [sources.py](../backend/sources.py). Le pagine delle guide hanno un catalogo dedicato. Il modello [Question](../backend/study.py) rifiuta i campi extra. Inserire i collegamenti in una tabella separata evita di cambiare le copie delle sessioni storiche.

**Esempio proposto per L1** · Estratto di bozza di `content/guides.json`. L’esempio mostra una delle due letture della competenza. La seconda è il file AWS Samples. In fase di rilascio valorizzare la data dopo il controllo editoriale e cambiare lo stato.

```json
{
  "schemaVersion": 1,
  "resources": [
    {
      "id": "certup-chunking",
      "kind": "lesson",
      "provider": "CertUp",
      "url": "https://www.certup.it/learn/corsi/aip-c01-preparation/aip-c01-dati-retrieval-e-prompt/aip-c01-chunking-embedding-e-vector-search/",
      "language": "it",
      "access": "free",
      "account": false,
      "cloudCost": false,
      "reuse": "link-only",
      "title": "Chunking technical manuals",
      "summary": "Compare the size of the chunks used for retrieval with the context returned to the model.",
      "status": "draft",
      "checkedAt": null
    }
  ],
  "bindings": [
    { "resourceId": "certup-chunking", "questionId": "aip-1-5-1-01", "version": 1 }
  ]
}
```

- **Risorsa** · ID stabile, titolo e sintesi originali in inglese, lingua della pagina esterna (`language`), autore o ente, URL, tipo, accesso, account, eventuali costi cloud e condizioni di riuso. Per GitHub includere revisione e riferimento alla licenza quando disponibile. Conservare sezione o righe nel link. Deduplicare i collegamenti equivalenti senza eliminare ancore significative. Una risorsa può servire più domande e una domanda più risorse.
- **Associazione** · Risolvere `questionId + version` contro la banca pubblicata, ricavare `task`, `skill`, `note` e `section`, quindi ottenere l’ancora da `matching_headings`. Il numero di riga nel registro serve a orientarsi. Non memorizzare gli UUID locali delle note nel catalogo. Per `kind=practice` usare un gruppo generale senza associazioni né pulsante di avvio locale.
- **Stato** · `draft` resta fuori dall’API. `reviewed` richiede data e controlli superati. `stale` conserva la sintesi datata con avviso. `unavailable` disabilita l’apertura esterna. Un legame con versione superata viene marcato da rivedere e perde il collegamento al nuovo quiz. Un link facoltativo interrotto lascia disponibile l’esercizio verificato. Se la fonte tecnica mette in dubbio la soluzione, ritirare il quesito dalle nuove sessioni finché viene ricontrollato.
- **URL** · Validare con parser HTTPS ed elenco esatto degli host editoriali approvati, inizialmente `www.certup.it`, `builder.aws.com`, `github.com`, `tatwan.github.io`, `skillbuilder.aws` e `portal.tutorialsdojo.com`. Escludere credenziali incorporate e destinazioni locali. Aprire con `noopener noreferrer`. Nessun iframe, richiesta di anteprima o esecuzione di HTML esterno. Conservare la politica di sicurezza locale.

### API, ricerca e compatibilità

1. **Caricamento** · Nel blocco di aggiornamento di [main.py](../backend/main.py) costruire risorse e associazioni in memoria, indipendentemente dal successo della scansione del vault. Rendere visibile il nuovo insieme solo dopo la validazione. Senza file, mantenere il comportamento precedente. In caso di errore al primo avvio, mostrare la diagnostica e lasciare disponibili le altre funzioni. A un aggiornamento fallito non riusare collegamenti a versioni incompatibili.
2. **Lettura** · Proporre `GET /api/guides` con schede e collegamenti risolti. Restituire solo metadati didattici, ID, disponibilità ed eventuale destinazione locale. Aggiungere `guideIds` alle sezioni pertinenti di `GET /api/notes/{key}`. Tenere invariati `references` e gli stati dei riscontri tecnici. Usare il medesimo calcolo di disponibilità per scheda, avvio e ripasso. Ricaricare dopo `refresh` e ripristino.
3. **Ricerca** · Con 34 schede bastano filtri locali sui metadati e sui testi in memoria. Mantenere [FTS5](../backend/vault.py) per le note e il contratto di `/api/search`. Nel browser memorizzare vista, filtri e scheda in `Origin` o in una destinazione tipizzata. Il [parser di navigazione](../frontend/app/navigation.ts) interpreta `#library/{id}` come nota e riconosce i vecchi link `#libreria/{id}`. Riservare `#guides/{id}` alle schede, mantenendo attiva la voce Libreria. Verificare che entrambe le forme dei vecchi collegamenti alle note continuino a funzionare.
4. **Dati personali** · Per questa fase nessuna nuova tabella utente. Catalogo e testi editoriali si distribuiscono con l’app. Usare `history.state` per il ritorno. Aprire una guida non assegna una lettura a una nota, un voto FSRS o una risposta corretta. Conservare il [backup v1](../backend/backup.py), le sessioni storiche e le revisioni. L’eventuale sincronizzazione di preferiti o progressi specifici delle guide richiederà una decisione separata.

## Produzione e revisione dei quiz

**Unità di consegna** · Un quesito per codice mancante, una carta associata, motivazioni per ogni opzione, un riscontro tecnico circoscritto e almeno una lettura pertinente. Il [registro dei 76 quesiti](REGISTRO-76-QUIZ-AIP-C01.md) indica gli ID proposti, la forma della domanda, la decisione architetturale, il titolo della nota, la sezione e le fonti candidate.

### Primo lotto da validare

| Competenza · ID | Prova da costruire | Evidenza attesa dopo la correzione |
|---|---|---|
| 1.5.1 · `aip-1-5-1-01` | Un manuale richiede precisione sul paragrafo e contesto sull’intera sezione. | Spiegare perché cinque corrispondenze figlie possono produrre solo due genitori. Distinguere il limite richiesto dai risultati consegnati. [AWS](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-test-config.html) |
| 2.4.2 · `aip-2-4-2-01` | Il client aspetta tutti i frammenti prima di mostrare la risposta. | Individuare l’evento che contiene il testo progressivo e distinguerlo dalla fine del messaggio. [API](https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_ConverseStreamOutput.html) · [Workshop](https://github.com/aws-samples/amazon-bedrock-workshop/blob/0d7c6fb519e80657d65ddfc7ffb28c713ed4ffbd/01_Inference_APIs/01_Inference_APIs.ipynb) |
| 3.1.2 · `aip-3-1-2-01` | Segnalare le violazioni in collaudo e bloccarle in produzione. | Distinguere le azioni sul contenuto in uscita e il rilevamento osservabile nella traccia. [API](https://docs.aws.amazon.com/bedrock/latest/APIReference/API_GuardrailContentFilterConfig.html) |
| 4.3.2 · `aip-4-3-2-01` | A parità di chiamate, scegliere due metriche per isolare la crescita del traffico in token. | Motivare la coppia `InputTokenCount` e `OutputTokenCount`. La scelta di un solo contatore dà esito errato. [CloudWatch](https://docs.aws.amazon.com/bedrock/latest/userguide/monitoring-runtime-metrics.html) |
| 5.1.4 · `aip-5-1-4-01` | Il nuovo prompt riduce la latenza ma viola la soglia di fedeltà fissata dal team. | Bloccare il rilascio e ripetere la verifica sullo stesso insieme di casi. Dichiarare le soglie come vincoli dello scenario. [AWS Prescriptive Guidance](https://docs.aws.amazon.com/prescriptive-guidance/latest/gen-ai-lifecycle-operational-excellence/prod-monitoring-advanced-operations.html) |

### Procedura editoriale per ciascun ID

1. **Preparare** · Partire dal codice del registro. Mettere le bozze fuori dai file caricati da `read_content`. Annotare vincolo, risposta attesa, alternativa più plausibile e paragrafo AWS decisivo. Usare scenari originali e dati sintetici. Controllare possibili duplicazioni con le 25 domande, le altre bozze e la futura riserva.
2. **Scrivere** · Quesito e opzioni in inglese. Per «S» una scelta valida su quattro. Per «D» due su cinque con `Choose TWO` e insieme esatto delle soluzioni. Motivare singolarmente ogni opzione in inglese. Legare la carta alla decisione trasferibile, evitando il riuso della frase del quiz o della lettera corretta. Non usare il prefisso `rag-`, riservato ai cinque casi introduttivi da [model.ts](../frontend/app/model.ts).
3. **Controllare** · Riesaminare il caso senza guardare la soluzione. Verificare che i vincoli escludano davvero i distrattori, controllare la terminologia inglese rispetto alla fonte tecnica e provare la navigazione. Tenere traccia di data, riferimento e motivo della decisione. Se resta un’ambiguità, lasciare il caso fuori dal lotto pubblicato. Usare una seconda lettura separata nel tempo se lavora una persona sola.
4. **Pubblicare insieme** · Aggiungere in [questions.json](../content/questions.json) il quesito con `status=verified`, versione, data reale, codice e fonte tecnica AWS. Nello stesso record inserire `card` e una `explanation` per ogni opzione. Aggiornare `titles`, `claims[id]` e, se necessario, `additional` o `supplements` in [sources.json](../content/sources.json). Agganciare le schede in `guides.json`. Il rilascio include i tre file aggiornati insieme.
5. **Ricontrollare nel tempo** · Per una correzione dello stesso quesito mantenere l’ID e incrementare la versione coordinando carta, motivazioni, riscontro e associazioni. Per una decisione diversa usare un nuovo ID, perché [FSRS](../backend/study.py) e gli esiti personali sono indicizzati per ID. Mantenere leggibili i tentativi precedenti con il testo originale. Nelle vecchie sessioni mostrare le spiegazioni correnti solo se ID, versione, testo del quesito, soluzione e opzioni corrispondono. Negli altri casi conservare le spiegazioni archiviate anche quando sono in italiano.

**Regola di verifica** · Calcolare `digest` della sezione o `lineDigest` di un passaggio univoco usando il codice del lettore. Attribuire `matched` solo all’affermazione verificata e registrare `reviewedAt` separatamente da `verifiedAt`. Conservare gli stati `candidate`, `stale` e `conflict` con il loro significato attuale. La disponibilità del quiz usa anche l’impronta dell’intera nota registrata per ID e versione. Una modifica altrove nella stessa nota può sospendere il quiz. Non aggirare il controllo azzerando le revisioni.

## Lotti di pubblicazione

I sette lotti sono incrementali. Dopo il pilota, L2 completa la [prima serie di 20 letture](RICERCA-GUIDE-AIP-C01.md#letture-per-i-20-obiettivi) con 15 casi. L3 e L4 completano i domini che pesano insieme il 57%. Per ridurre i tempi di attesa, revisionare L2 in tre gruppi da cinque, L3 in due da otto e L4 in due da sette. Ogni riga del registro appartiene a un solo lotto.

| Lotto | Contenuto | Nuovi quiz S + D | Nuove guide | Quiz totali | Competenze | Ore del lotto | Fine prevista, settimana |
|---|---|---:|---:|---:|---:|---:|---:|
| L1 | T1–T5 e un caso per dominio | 4 + 1 | 6 | 30 | 27/98 | 40,5–66,5 | 5–7 |
| L2 | Gli altri 15 obiettivi | 11 + 4 | 14 | 45 | 42/98 | 29,5–51,5 | 7–12 |
| L3 | Completare D1 | 13 + 3 | 2 | 61 | 58/98 | 25–42 | 10–16 |
| L4 | Completare D2 | 11 + 3 | 3 | 75 | 72/98 | 22,5–38 | 12–20 |
| L5 | Completare D3 | 5 + 1 | 3 | 81 | 78/98 | 10,5–18 | 13–22 |
| L6 | Completare D4 | 9 + 1 | 4 | 91 | 88/98 | 17–29 | 15–25 |
| L7 | T6 e completamento D5 | 7 + 3 | 2 | **101** | **98/98** | 20–33 | **17–28** |
| **Totale** | **76 nuovi quesiti** | **60 + 16** | **34** | **101** | **98/98** | **165–278** | |

I numeri di guide contano un URL una sola volta, nel primo lotto in cui serve. L1 include tre lezioni CertUp, i due esempi AWS su GitHub e il capitolo 7 del volume D5 di jrajath94. I tre collegamenti alle piattaforme si possono inserire con T3. Le righe di L2 con lo stesso obiettivo di una domanda precedente aggiungono una competenza diversa.

### Come misurare la copertura

- **Catalogo** · Contare i codici distinti pubblicati. A ogni lotto verificare l’uguaglianza tra le competenze attese e quelle effettive. Una somma corretta può nascondere una sostituzione errata. A fine lavoro, 101 quesiti, 101 carte, 81 risposte singole, 20 doppie e 98 codici distinti.
- **Disponibilità locale** · Ripetere il conteggio sui soli elementi restituiti da `study.available`. Mostrare separatamente quante competenze sono bloccate. Se sospendo una delle tre domande 1.5.4, la copertura per competenza rimane invariata. Se sospendo l’unica 1.5.1 scende di una.
- **Progresso personale** · Contare le competenze distinte con risposta inviata nelle sessioni di pratica. Mantenere accanto la copertura dei 20 obiettivi già calcolata in [metrics](../frontend/app/model.ts). Separare accuratezza al primo tentativo, ultimi errori e letture. Nessun avanzamento automatico all’installazione del lotto.
- **Profondità** · Con il piano minimo, 96 competenze avranno un solo quesito e due più di uno. Per il [ripasso mirato](PIANO-IMPLEMENTAZIONE-STUDIO.md#b--ripasso-mirato-a-partire-da-un-errore), distinguere «altra competenza dello stesso obiettivo» da «nuovo caso sulla stessa competenza». Proporre le varianti successive in base agli errori osservati.

## Verifica e rilascio

**Punto di partenza verificato** · I sei test del materiale corrente sono passati durante la pianificazione. Ho controllato i 76 ID proposti, il loro insieme esatto, l’univocità di nota e sezione con il parser dell’app e le righe nel vault disponibile. Le associazioni toccano **71 sezioni di 44 note**. Non sono stati scritti o valutati i nuovi quiz. I controlli seguenti sono criteri di accettazione per l’implementazione.

| Controllo da aggiungere | Esito richiesto |
|---|---|
| Catalogo per lotto | Conservare la distribuzione e gli ID dei primi 25 in una lista di riferimento. Verificare anche la distribuzione complessiva attesa per ciascun lotto. Sostituire le asserzioni rigide su 25, sul numero di riscontri e su 21 singole e 4 doppie in [test_content.py](../backend/test_content.py). Preservare i cinque `rag-01…05` iniziali. Controllare carte, spiegazioni, versioni, fonti e collegamenti orfani. |
| Intestazioni, revisione e conflitti | Usare `links.extract` e `matching_headings` anche nel test del vault. Oggi la regex del test conserva i wikilink nei titoli per 1.1.1 e 2.5.6. Il lettore li normalizza. Verificare entrambe le destinazioni, oltre a un titolo duplicato, una sezione rinominata e una modifica fuori sezione. |
| API e sessioni | Nuovi ingressi usano solo quesiti disponibili. Prima della risposta le API della sessione non rivelano soluzioni o motivazioni. Verificare doppia risposta completa, parziale e inversa, doppio invio, sospensione e ID duplicati. Con T6 provare 100 e 101 validi, 102 respinti. La banca riservata non compare neppure passando manualmente un ID. |
| Interfaccia e filtri | Da L2 l’obiettivo 1.3 comprende più quiz. Nei test selezionare `quality-01` tramite ID o dati di prova controllati. Filtrare le guide per lingua originale. In un quesito a risposta doppia selezionare una sola opzione. Verificare che la scelta rimanga tale al ritorno dalla scheda e dalla nota, anche dopo la ricarica. |
| Accessibilità e rete | Provare desktop e telefono da 390 px, zoom 200%, tastiera, focus, Esc e ritorno alla posizione. Bloccare la rete esterna nei test. Verificare zero tentativi di caricamento remoto automatico. Controllare gli URL di uscita separatamente e su richiesta. |
| Dati e compatibilità | Usare database temporanei. Importare un backup v1 con storico dei 25 quiz, preferiti, carte e revisioni. Ripetere dopo un nuovo lotto. Controllare esiti, ordine delle opzioni, scadenze FSRS e letture, anche con una sessione storica contenente spiegazioni in italiano. Verificare che un backup invalido non alteri i dati. |
| Errori di catalogo | Simulare file mancante, JSON invalido, versione errata, URL non ammesso, collegamento interrotto e vault assente. Una guida in errore non deve bloccare il resto dell’app. Segnalare quale risorsa richiede intervento. |

Al rilascio eseguire i controlli previsti dal [README](../README.md#sviluppo-e-test) con vault di riferimento e dati di prova isolati. Aggiornare README, matrice e piano delle simulazioni solo dopo aver verificato i numeri del lotto.

```bash
.venv/bin/python -m pytest -q backend
npm --prefix frontend run typecheck
npm --prefix frontend run build
npm --prefix frontend run test:browser
npm --prefix frontend run test:browser -- --synthetic
ALL_NOTES=1 npm --prefix frontend run test:browser
```

**Ripristino** · Prima di pubblicare conservare il pacchetto precedente e un backup esportato. Se il problema riguarda una lettura, disabilitare la singola scheda. Se riguarda un quesito, ritirarlo dall’allenamento e aggiornare i contatori. Per un errore diffuso ripristinare insieme i cataloghi interessati e la versione compatibile dell’app, mantenere il database e ricostruire gli indici derivati. Provare il ritorno alla versione precedente su dati temporanei, comprese sessioni già aperte del nuovo lotto. Conservare le revisioni e lo storico degli ID ritirati. Evitare di sovrascrivere i progressi successivi al rilascio con il backup iniziale.

**Manutenzione proposta** · Prima di ogni lotto ricontrollare le fonti che cambiano e quelle già segnalate. Ogni tre mesi rivedere il programma AWS, le pagine con limitazioni di versione e i link interrotti. Registrare esito e data per risorsa. Una risposta HTTP valida conferma la raggiungibilità. La revisione tecnica richiede di rileggere il passaggio decisivo. Nessuna scansione periodica sul dispositivo dello studente.

## Tempi e ricalibrazione

| Attività | Ipotesi per una persona | Ore |
|---|---|---:|
| Sviluppo e collaudo | T1–T6 | 32–50 |
| Schede guida | 34 × 30–60 minuti per sintesi in inglese, confronto con l’originale, accesso e provenienza | 17–34 |
| Stesura dei quiz | 76 × 60–90 minuti per scenario, opzioni, motivazioni e carta in inglese | 76–114 |
| Revisione dei quiz | 76 × 30–60 minuti per fonti, soluzione, chiarezza delle opzioni e prova nell’app | 38–76 |
| Avvisi iniziali | API Gateway e CloudTrail. La verifica di Confluence rientra in 1.4.4. | 2–4 |
| **Totale** | **Una persona, attività in sequenza** | **165–278** |

Il calendario arrotonda le ore cumulative alla settimana successiva. Le stime comprendono testi originali e collegamenti, con lettura del codice. Sono esclusi laboratori cloud, licenze commerciali, realizzazione del tutor, banca M5 e varianti aggiuntive. Un contributo specialistico esterno può ridurre il calendario, ma va conteggiato nelle ore complessive.

**Dopo L1** · Misurare separatamente scrittura e revisione dei cinque casi, oltre alle sei schede. Ricalcolare le ore residue come `71 × tempo medio per quiz completo + 28 × tempo medio per scheda + T6 + eventuali correzioni aperte`. Rivedere dopo L2 la differenza di costo tra scelta singola e doppia. Se i tempi superano la stima, ridurre la dimensione dei rilasci e mantenere i controlli sulle fonti.

### Prima giornata di lavoro · 5 ore

- [ ] **1 h** · Fissare i 25 ID storici, i cinque del pilota e i conteggi attesi nel primo test di T1. Registrare l’esito di base su database temporaneo.
- [ ] **1 h** · Verificare con il parser le cinque ancore pilota, i due titoli con wikilink e il conflitto CloudTrail. Preparare l’avviso su API Gateway.
- [ ] **2 h** · Prototipare il catalogo con le due risorse di 1.5.1 e un’associazione di prova. Verificare che una versione sbagliata non avvii il quiz.
- [ ] **1 h** · Scrivere la bozza originale `aip-1-5-1-01` con carta, spiegazioni e riferimenti. Lasciarla in revisione. Il primo risultato verificabile sarà una scheda locale che collega la competenza alla sezione giusta e distingue le due letture dal riscontro AWS.
