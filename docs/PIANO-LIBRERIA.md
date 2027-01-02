# Piano di implementazione · Libreria di AWS GenAI Study Coach

**Proposta del 31 dicembre 2026** · [Analisi e confronto dei lettori](ANALISI-LIBRERIA.md) · [Registro delle fonti AWS](FONTI-LIBRERIA.md) · [Prompt](PROMPT-ANALISI-LIBRERIA.md)

## Stato dopo l’implementazione locale

Il lettore a pagina intera, il ritorno alla domanda e il pannello Fonti sono disponibili. Sono stati anticipati anche i link relativi, le citazioni in ingresso, gli avvisi sulle fonti, la ricerca con estratto, le anteprime dal pannello e le preferenze di lettura. Le stime più sotto descrivono il piano iniziale.

- **Indice** · [Il backend](../backend/links.py) usa markdown-it-py per costruire un indice in memoria dalle note attive a ogni avvio e aggiornamento. Conserva in SQLite solo i percorsi precedenti delle rinomine certe oltre ai dati preesistenti. Il [lettore React](../frontend/app/MarkdownBody.tsx) trasforma i nodi di testo e usa le destinazioni risolte dal server. Nel vault di riferimento risultano 1.183 rimandi a file e un’ancora locale. Due alias con separatore non protetto in tabella sono interpretati senza riscrivere i file.
- **Codice** · Il [componente dei blocchi](../frontend/app/CodeBlock.tsx) carica lowlight e le grammatiche selezionate di highlight.js in modo differito. Usa solo testo e span React. Copia il testo prima della colorazione. Blocchi ignoti e diagrammi restano monospaziati. Non è stato eseguito il confronto delle prestazioni con Shiki.
- **Fonti** · [Il catalogo](../content/sources.json) copre i 25 quesiti e due esempi aggiuntivi. Sul vault di riferimento ci sono due riscontri puntuali, un conflitto e 24 riferimenti da verificare. Per cambiare una valutazione occorre controllare il passo e aggiornare il catalogo. Il testo locale resta nel vault e nel database privato. [Logica di confronto](../backend/sources.py)
- **Verifica** · [I test automatici](../frontend/check-reader.mjs) includono Chrome desktop, viewport da 320 e 390 px, tastiera, touch emulato, copia del JSON di 93 righe e selezione manuale se gli appunti sono bloccati. Il controllo esteso confronta 359 blocchi e 1.184 rimandi. Restano da verificare con un lettore di schermo e con lo zoom nativo al 200% i percorsi di accessibilità. [Comandi di verifica](../README.md#sviluppo-e-test)

## Cosa consegnare per primo

**Prima giornata** · Aggiungere linguaggio e copia fedele ai blocchi di codice nella finestra attuale. È un intervento isolabile e subito utile in 63 note. I 36 blocchi controllati hanno già testo integro. La colorazione arriva dopo che la copia è coperta da test.

**Prima versione utile** · Risolvere il problema più importante per lo studio, il ritorno al quiz dopo una lettura. Includere il percorso completo domanda → sezione → nota collegata → fonte → domanda. Verificare anche la riapertura di un URL locale dopo un aggiornamento della pagina.

| Priorità | Risultato per chi studia | Impegno aggiuntivo | Cumulato |
|---|---|---:|---:|
| P0 | Codice copiabile, lettura a pagina intera, cronologia affidabile e prime fonti AWS contestuali | 25–36 h | 25–36 h |
| P1 | Link Markdown e Obsidian coerenti, backlink e fonti per sezione, colorazione locale | 26–40 h | 51–76 h |
| P2 | Anteprime, ricerca per sezione e personalizzazione | 12–19 h | 63–95 h |

Stime per una persona che conosce il repository. Includono sviluppo e test delle singole voci. A 10 ore settimanali, il primo rilascio cade indicativamente nella terza o quarta settimana. Sono esclusi la revisione editoriale integrale delle 97 note e il collaudo di tutti i prodotti concorrenti. Ristimare dopo A1 e B1. Nessuna dipendenza da account AWS, tutor o distribuzione cloud.

## Esperienza proposta

### Desktop · lettura e verifica contemporanee

```text
┌──────────────────────────────────────────────────────────────────────────┐
│ ← Quiz · Domanda 1/5       Libreria / Hybrid Search       ☆    ✓ Letta   │
├─────────────────┬───────────────────────────────┬────────────────────────┤
│ INDICE          │ Hybrid Search                 │ FONTI E COLLEGAMENTI   │
│ Why It Matters  │                               │ Sezione attiva         │
│ How It Works    │ When to Use               ¶   │ AWS Bedrock        ↗   │
│ ▸ When to Use   │ Codici prodotto e richieste   │ Requisiti di HYBRID    │
│ Common Scenarios│ in linguaggio naturale…       │ Guida esame 1.5.4  ↗   │
│ Related         │                               │                        │
│                 │ OpenSearch Serverless →       │ In uscita           1  │
│                 │                               │ Citata da 12 note   ▸  │
│                 │ Common Scenarios              │ Esercizio rag-01    ▸  │
├─────────────────┴───────────────────────────────┴────────────────────────┤
│ ← Nota precedente                    Torna alla domanda 1 di 5 →       │
└──────────────────────────────────────────────────────────────────────────┘
```

Il testo dello schema è esemplificativo. La nota originale resta in inglese. A sinistra mostrare la struttura del documento attivo e una scheda alternativa «Risultati» per tornare alla lista filtrata. Al centro usare una colonna di circa 70 caratteri e lasciare espandere codice e tabelle. A destra mostrare fonti della sezione e rimandi dell’intera nota con etichette diverse. Riservare il simbolo ↗ alle aperture esterne. Entrambi i pannelli sono richiudibili.

### Mobile · un contenuto alla volta

```text
┌────────────────────────────────┐
│ ← Domanda 1/5       ☆    Letta │
│ Indice ▾           Fonti (1) ▾ │
├────────────────────────────────┤
│ Hybrid Search                  │
│ When to Use                 ¶  │
│ Codici esatti e linguaggio     │
│ naturale…                      │
│                                │
│ OpenSearch Serverless →        │
├────────────────────────────────┤
│ FONTI · When to Use        ×   │
│ Bedrock · requisiti HYBRID     │
│ Apri fonte AWS ↗   Copia URL   │
│ 12 note in ingresso        ▸   │
│ Torna alla domanda         →   │
└────────────────────────────────┘
```

A 390 px, aprire Indice o Fonti in un pannello inferiore alla volta. Chiuderlo restituisce il focus al pulsante chiamante. Il contenuto sottostante resta alla stessa riga. A 320 px e al 200% verificare anche la barra dei comandi. Consentire lo scorrimento orizzontale solo dove la struttura lo richiede. [Indicazioni W3C sul reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) · [Focus nei dialoghi](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)

**Blocco di codice in entrambe le viste** · Riga di comandi «Python · A capo · Copia». Su dispositivi stretti lasciare visibile Copia, spostare le preferenze secondarie nel menu. I numeri di riga, se attivati, sono decorativi. Per un diagramma ASCII mostrare «Testo» e mantenere le colonne allineate. Un testo lungo privo di linguaggio parte senza colorazione.

### Percorso di accettazione

1. Sbagliare `rag-01`. Salvare la risposta una volta sola. Da «Hybrid Search» registrare sessione, indice, controllo di origine e posizione della pagina quiz.
2. Aprire «When to Use». Spostare il focus sul titolo e mettere in evidenza la sezione senza coprirla con la barra superiore.
3. Aprire RAG Troubleshooting. Indietro del browser deve ritornare alla sezione precedente, ripristinando anche l’evidenziazione. Avanti deve riaprire la nota visitata. Ricaricare entrambe le viste.
4. Consultare la fonte AWS su richiesta in un’altra scheda. Ritrovare pannello e posizione al rientro. Offline mostrare riferimento e sintesi locale.
5. «Torna alla domanda» raggiunge direttamente la sessione originale anche dopo più passaggi. Verificare opzione inviata, correzione, focus, scorrimento e numero invariato di tentativi. Con link aperto autonomamente offrire «Torna alla Libreria».

## Backlog eseguibile

Ogni ID identifica una proposta locale. Le dipendenze descrivono il minimo tecnico. Le verifiche su accessibilità, sicurezza e funzionamento offline valgono per ogni fase.

### P0 · Primo percorso completo

| ID | Beneficio e intervento | File principali | Dipende da | Ore | Accettazione |
|---|---|---|---|---:|---|
| A1 | Copiare codice integro. Isolare la resa dei blocchi, aggiungere lingua, Copia e A capo | `library.tsx`, nuovo `CodeBlock.tsx`, `style.css`, `check.mjs` | — | 6–8 | I 36 campioni coincidono con il sorgente. Il JSON è valido. Il diagramma non genera pulsanti. Errore di copia gestito con selezione manuale. |
| A2 | Recuperare sezione e focus entrando e uscendo da una nota. Aggiungere prove prima della correzione | `library.tsx`, `page.tsx`, `practice.tsx`, `check.mjs` | — | 4–6 | Invio, Esc e ritorno interno conservano il contesto di rag-01. Nessun doppio tentativo. |
| A3 | Rendere condivisibile localmente una posizione di lettura. Introdurre pagina per ID, cronologia e indice | `page.tsx`, `model.ts`, `library.tsx`, nuovo `ReaderPage.tsx` | A2 | 6–9 | Indietro, Avanti e ricarica superano i cinque passi sopra. Due omonimi sono apribili dalla lista tramite ID. |
| A4 | Consultare subito i riferimenti dei quiz. Raggruppare per nota, sezione e URL. Mostrare conflitti | `model.ts`, `backend/study.py`, nuovo `SourcesPanel.tsx`, `content/questions.json` in lettura | A3 | 5–7 | Le 25 associazioni risultano rintracciabili con il vault di riferimento. Fonti sospese escluse dai riscontri confermati. CloudTrail segnala il conflitto. Reranking indica la pagina specifica. |
| A5 | Rendere usabile il lettore su mobile e da tastiera | `style.css`, `ReaderPage.tsx`, `check.mjs` | A1, A3, A4 | 4–6 | A 320, 390 e 1440 px nessuno scorrimento orizzontale della pagina. Zoom nativo 200%, tastiera e touch verificati. Nessuna richiesta esterna automatica. |

### P1 · Link affidabili e qualità delle fonti

| ID | Beneficio e intervento | File principali | Dipende da | Ore | Accettazione |
|---|---|---|---|---:|---|
| B1 | Risolvere link relativi e wikilink con regole comuni, inclusi alias, ancore e titoli duplicati | `backend/vault.py`, nuovo `backend/links.py`, `library.tsx`, `model.ts`, test condivisi | A3 | 6–9 | Tutti i casi sintetici del rapporto passano. Nessuna scelta automatica tra omonimi. Codice e diagrammi rimangono letterali. |
| B2 | Trovare le note che citano quella aperta. Indicizzare archi, paragrafi e diagnostica | `backend/storage.py`, `vault.py`, `main.py`, `SourcesPanel.tsx` | B1 | 5–8 | Hybrid Search mostra 12 note e 20 occorrenze sul vault di riferimento. Si riapre la riga 53 di RAG Troubleshooting. Due aggiornamenti non duplicano nulla. |
| B3 | Distinguere parole chiave e valori con colorazione sintattica locale | `CodeBlock.tsx`, `style.css`, `frontend/package.json` e lock | A1 | 5–7 | Python e JSON leggibili offline. Prova di parità della copia prima e dopo il caricamento. Nessuna grammatica su testo senza lingua. |
| B4 | Collegare affermazioni e fonti con revisioni separate dai quiz | Nuovo `content/sources.json`, `storage.py`, `study.py`, `main.py`, `SourcesPanel.tsx` | A4, B1, B2 | 6–10 | Due fonti sulla stessa sezione e stesso URL su più sezioni. Una modifica invalida solo i riscontri interessati. Date del quiz e della revisione restano distinte. |
| B5 | Proteggere indice, cronologia, preferiti, ripassi e backup da regressioni | `backend/test_api.py`, `test_content.py`, `frontend/check.mjs`, `README.md` | B2–B4 | 4–6 | Reindicizzazione, rinomina, rimozione, ripristino in database vuoto e riavvio senza rete. Nessuna scrittura sul vault. |

### P2 · Ottimizzazioni successive

| ID | Beneficio e intervento | File principali | Dipende da | Ore | Accettazione |
|---|---|---|---|---:|---|
| C1 | Valutare una nota prima di lasciare la pagina con un’anteprima del paragrafo | `ReaderPage.tsx`, `SourcesPanel.tsx` | B2 | 4–6 | Anteprima attivabile con mouse, tastiera e tocco. Nessun cambio di cronologia o stato di lettura finché non si apre la nota. |
| C2 | Aprire il punto trovato da FTS5 e filtrare fonti mancanti o in conflitto | `vault.py`, `main.py`, `library.tsx` | B2, B4 | 4–7 | Ricerca per codice e ricerca testuale mostrano estratto e sezione. Indietro conserva query, filtri e posizione della lista. |
| C3 | Adattare dimensione testo e tema, ricordare l’ultima posizione tra sessioni | `style.css`, `ReaderPage.tsx`, `model.ts` | A5, B3 | 4–6 | Preferenze locali ripristinabili. Contrasto misurato nei temi e ripresa sensata dopo una rinomina. |

## Decisioni tecniche

### Una pagina per leggere, una finestra per l’anteprima

Il dialogo attuale è adatto a un controllo veloce. La pagina dedicata semplifica cronologia, condivisione locale e lettura prolungata. Mantenere una sola implementazione dei contenuti. Su schermi larghi mostrare i due pannelli solo se resta spazio per il testo. In caso contrario ridurli a pulsanti.

- Riutilizzare il router a frammenti di [page.tsx](../frontend/app/page.tsx). Esempio locale `#libreria/<noteId>/<sectionId>`. Evitare URL dinamiche che richiedono un server Next.js. Gli ID SQLite valgono nella stessa installazione. Un’esportazione verso un altro computer richiede riconciliazione per percorso e impronta.
- Inserire una voce di cronologia per ogni navigazione esplicita. Aggiornare in loco la posizione durante lo scorrimento. Conservare in `history.state` e, per la sessione della scheda, in `sessionStorage` un riferimento di ritorno con ID del quiz, indice, filtri, elemento da rifocalizzare e scarto dal titolo. Non inserire risposte o testo privato nell’URL.
- Ripristinare dopo il rendering del titolo e la stabilizzazione dei font. Se la sezione non esiste più, proporre l’indice con un avviso. Evitare corrispondenze per semplice prefisso. Se la sessione di origine manca, aprire la libreria. Le risposte inviate continuano a provenire dal server.

### Un contratto per link, indice e backlink

**Scelta** · Conservare [react-markdown](https://github.com/remarkjs/react-markdown) e [remark-gfm](https://github.com/remarkjs/remark-gfm). Intervenire sui nodi testuali con un plugin remark, escludendo codice, link esistenti, HTML e immagini. Le espressioni regolari su righe in [library.tsx](../frontend/app/library.tsx) e [vault.py](../backend/vault.py) oggi estraggono informazioni diverse. Il limite dimostrato riguarda il trattamento dei link. Un cambio completo di renderer imporrebbe di riverificare tabelle e codice già integri.

1. Preparare esempi condivisi, distinguendo [link e blocchi CommonMark](https://spec.commonmark.org/0.31.2/), [tabelle GFM](https://github.github.com/gfm/) e [estensioni Obsidian](https://help.obsidian.md/links). Gestire esplicitamente le barre nelle celle, le parentesi nei nomi, le ancore locali e le forme incorporate `![[…]]`. Per gli incorporamenti offrire un rimando testuale senza caricamento o inclusione ricorsiva.
2. Usare il backend come autorità sulle destinazioni. Dal frontend inviare in blocco i riferimenti interni al solo servizio locale, oppure consumare quelli già risolti per nota. La chiave comprende ID sorgente, destinazione grezza e ancora. L’AST rende link e azioni. Il backend conserva le occorrenze anche per note mai aperte. Se i due estrattori divergono sui test, bloccare il rilascio di B2 e valutare un estrattore Markdown strutturato anche in Python.
3. Separare frammento e percorso, decodificare una volta e normalizzare Unicode NFC. Per un link Markdown risolvere dalla directory sorgente, per un wikilink con percorso usare la radice del vault. Accettare `..` soltanto se la destinazione canonica rimane nell’indice del vault. Risolvere tra i soli ID attivi senza aprire percorsi forniti dal browser. Escludere schemi non consentiti, percorsi esterni e symlink.
4. Dare priorità al percorso esatto, poi a titolo univoco e alias univoco. Per le sezioni usare gerarchia di titoli, nome normalizzato e indice di occorrenza. Se ambiguo mostrare i percorsi o i titoli genitori. Distinguere destinazione assente, ambigua, sezione mancante e destinazione esclusa.
5. Indicizzare `section(note_id, section_id, heading_path, ordinal, start_line, digest)` e `link(source_id, source_section, start_line, column, raw_target, target_id?, anchor?, status)`. Aggiungere indici per sorgente e destinazione. Registrare la posizione su testo LF, con righe a partire da 1. Derivare l’estratto dal paragrafo nell’indice locale. Rivalutare anche i riferimenti entranti quando cambia una destinazione.
6. Migrazione additiva in [storage.py](../backend/storage.py), reindicizzazione transazionale, nessuna modifica alle tabelle dei tentativi. Proporre `GET /api/notes/{id}/context` con indice, archi, diagnostica e riferimenti. Evitare di aggiungere tutti i paragrafi a `/api/state`. Ricostruire gli indici derivati dopo il ripristino. Conservare nel backup eventuali associazioni manuali dell’utente.

### Codice e colorazione

**Prima scelta da provare** · [rehype-highlight](https://github.com/rehypejs/rehype-highlight) con rilevamento disattivato, sole grammatiche richieste e temi CSS locali. In [react-markdown](https://github.com/remarkjs/react-markdown) applicare la trasformazione all’albero dei nodi. Recuperare il testo da copiare prima di introdurre token o numeri. Se il caricamento fallisce, conservare il blocco semplice con Copia.

| Aspetto | rehype-highlight | Shiki |
|---|---|---|
| Resa | Classi CSS attraverso lowlight e highlight.js. Comodo per cambiare tema. [Plugin](https://github.com/rehypejs/rehype-highlight) | Grammatiche e temi selezionabili. Valutare se la resa più dettagliata aiuta davvero su Python e JSON. [Shiki](https://github.com/shikijs/shiki) |
| Costo iniziale e memoria | Registrare esplicitamente le lingue per non includere inutilmente il set predefinito. Misurare il costo reale. [Opzioni](https://github.com/rehypejs/rehype-highlight) | Usare [bundle selettivi](https://shiki.style/guide/bundles) e [integrazione core](https://shiki.style/packages/rehype). Riutilizzare una sola istanza e misurare memoria trattenuta e avvio. |
| Licenza | Plugin [MIT](https://github.com/rehypejs/rehype-highlight), motore [BSD-3-Clause](https://github.com/highlightjs/highlight.js). | Progetto [MIT](https://github.com/shikijs/shiki). Controllare le attribuzioni di temi e grammatiche incluse. |

Non sono stati installati o misurati i due coloratori. Prima di scegliere definitivamente, confrontare build di produzione attuale, A e B sullo stesso Mac. Eseguire dieci aperture a freddo e dieci a caldo per Strands e Step Functions. Registrare byte compressi caricati prima della prima nota, mediana di tempo fino al testo leggibile, tempo fino ai colori e memoria JS dopo venti passaggi. Preferire la soluzione più semplice che preserva testo, contrasto e scorrimento. Come soglia iniziale, evitare di caricare il coloratore sulla dashboard e limitare a 100 ms l’aumento del tempo mediano fino al testo leggibile. Se entrambe falliscono, mantenere la copia senza colori.

### Fonti consultabili e responsabilità editoriale

Seguire il [registro di 25 sezioni](FONTI-LIBRERIA.md). In A4 usare i metadati dei quiz già disponibili e aggiungere i campi mancanti ai tipi frontend. Separare le integrazioni editoriali da `questions.json`. In B4 usare il seguente modello molti-a-molti.

| Entità | Dati e regole |
|---|---|
| Fonte | ID, URL canonico, titolo, ente, tipo tecnico o programma. Deduplicare URL normalizzati preservando parametri significativi e ancore di destinazione. |
| Affermazione | ID, nota, sezione, riferimento al paragrafo, sintesi, impronta locale. Un cambiamento estraneo non deve invalidare tutte le altre affermazioni. |
| Riscontro | ID affermazione, ID fonte, frammento, esito, motivazione, data di revisione del riscontro. Una fonte può sostenere o contraddire più affermazioni. |
| Esercizio | Riusare `note`, `section`, `source`, `skill` e `verifiedAt` insieme a ID e versione del quesito. La data riguarda soltanto quella revisione del quiz. |

Inizializzare come **Da verificare**. Passare a **Riscontro trovato** per una singola affermazione controllata, **Da rivedere** se cambia il testo e **In conflitto** se esistono prove discordanti. Conservare entrambi i riferimenti e rendere visibili i limiti di validità. Una fonte irraggiungibile oggi conserva l’ultimo stato noto con data, senza simulare una nuova verifica. Il servizio non controlla il web in background.

## Verifica e rilascio

- **Regressioni** · Rieseguire i 14 test attuali e i casi del rapporto. Confrontare tutti i 359 blocchi, poi controllare la clipboard su Python, JSON, tabulazioni, righe finali e diagrammi. Testare anche permessi di copia negati.
- **Accessibilità** · Verificare Tab, Invio, Esc, lettore di schermo, focus al ritorno, touch e zoom nativo al 200%. Sottolineare i link anche a riposo. Richiedere almeno 4,5∶1 per testo normale e token nei temi previsti. [WCAG contrasto](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)
- **Dati** · Confrontare hash del vault prima e dopo, conteggio di note attive, preferiti, cronologia, scadenze FSRS e backup. Testare percorso mancante e nomi duplicati. Nessun caricamento automatico remoto, HTML attivo, MDX eseguibile o CDN.
- **Ripristino** · Provare prima su un database temporaneo. Mantenere il dialogo disponibile durante la transizione. In caso di regressione disattivare la nuova vista o il coloratore, conservare i progressi e rigenerare soltanto gli indici derivati. Una migrazione di schema richiede una copia del database precedente e un percorso di ritorno verificato.

## Prima giornata · A1

- [x] **1 h** · Fissare i campioni Strands, Step Functions e RAG Troubleshooting e le aspettative sui 36 blocchi.
- [x] **2–3 h** · Estrarre il componente di lettura del codice. Implementare lingua, Copia dal testo originale e conferma accessibile, con selezione manuale se gli appunti non sono disponibili.
- [x] **1–2 h** · Integrare A capo, mantenere i diagrammi in modalità monospaziata e circoscrivere lo scorrimento al blocco.
- [x] **2 h** · Verificare a 390 e 1440 px, tastiera, copia e regressione della tabella con il link a Hybrid Search.

**Pronto quando** chi studia può copiare le 93 righe JSON di Step Functions senza alterazioni, leggere il Python sul telefono e seguire il link nella tabella RAG senza trasformare il diagramma in una serie di link.
