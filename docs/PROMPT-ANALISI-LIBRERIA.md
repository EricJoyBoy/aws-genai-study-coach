# Prompt di analisi per la Libreria di AWS GenAI Study Coach

Agisci come progettista UX specializzato in lettura tecnica e come ingegnere frontend esperto di Markdown. Analizza [AWS GenAI Study Coach](https://github.com/EricJoyBoy/aws-genai-study-coach) e raccomanda quali soluzioni adottare per la sua Libreria. Scrivi in italiano. In questa fase produci solo l’analisi. Lascia invariati codice, vault, dipendenze e GitHub.

## Decisione da prendere

Voglio studiare una nota AWS, capire e copiare il codice, seguire un collegamento verso una sezione di un’altra nota, verificare un’affermazione su una fonte ufficiale e tornare al punto di partenza senza perdere il filo. Quali software offrono la migliore esperienza per ciascun passaggio? Quali funzioni conviene integrare nel progetto, in quale ordine e con quali compromessi?

## 1. Verifica il punto di partenza

Se hai accesso al progetto, leggi prima [il lettore](../frontend/app/library.tsx), [gli stili](../frontend/app/style.css), [la navigazione](../frontend/app/page.tsx), [la ricerca delle note per titolo](../frontend/app/model.ts), [l’indicizzazione](../backend/vault.py), [le dipendenze](../frontend/package.json), [i quiz](../content/questions.json) e [gli obiettivi](../content/tasks.json). Usa il vault configurato da VAULT_PATH in sola lettura. Se non è disponibile, usa gli esempi pubblici del [vault di riferimento](https://github.com/agentslx/AWS-Generative-AI-Resources/tree/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault) e specifica quali prove non hai eseguito.

Parti dai dati rilevati nella revisione iniziale e ricontrollali se il progetto è cambiato.

- 97 note. In 63 ci sono 359 blocchi delimitati, tra cui 173 Python, 62 JSON e 105 senza linguaggio dichiarato.
- Il lettore usa React Markdown e remark-gfm, una finestra di dialogo, conversione dei wikilink, evidenziazione della sezione e una cronologia interna. Verifica cosa si perde chiudendo la finestra, usando Indietro nel browser o ricaricando la pagina.
- Il codice ha uno stile dedicato. Mancano colorazione sintattica e pulsante Copia. I link relativi Markdown ordinari vengono resi come testo. Verifica la coerenza tra la risoluzione dei link in Python e quella nel browser.
- I 25 quesiti contengono 22 URL AWS distinti. Verifica quali sezioni delle note possono riusarli e quali richiedono altre fonti.

Rispetta l’architettura Next.js con esportazione statica, React, TypeScript, FastAPI e SQLite FTS5. La lettura deve funzionare offline senza CDN, credenziali AWS o modifiche ai file Markdown. Mantieni disabilitati l’HTML non sicuro, l’esecuzione di codice dalle note e le richieste remote automatiche.

## 2. Confronta le esperienze di lettura

Esamina gli strumenti seguenti con gli stessi scenari. Usa le fonti ufficiali collegate come punto di partenza. Distingui funzioni native, estensioni, configurazioni e funzionalità non verificate. Dichiara per ogni risultato se è osservato in una prova oppure documentato. Non inventare misure o versioni.

| Riferimento | Cosa studiare |
|---|---|
| Obsidian | [Link tra note e sezioni](https://help.obsidian.md/links), [anteprime](https://help.obsidian.md/plugins/page-preview), [backlink](https://help.obsidian.md/plugins/backlinks) e [indice](https://help.obsidian.md/plugins/outline). |
| GitHub | [Percorsi relativi e ancore](https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax) e [blocchi di codice](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/creating-and-highlighting-code-blocks). |
| Visual Studio Code | [Anteprima, struttura del documento e verifica dei link](https://code.visualstudio.com/docs/languages/markdown). |
| Typora | [Tipografia, tabelle, codice e navigazione interna](https://support.typora.io/Markdown-Reference/). |
| Joplin | [Lettura Markdown e riferimenti alle note mediante ID](https://joplinapp.org/help/apps/markdown/). |
| Docusaurus | [Presentazione del codice nella documentazione tecnica](https://docusaurus.io/docs/markdown-features/code-blocks). Consideralo un esempio di sito di documentazione. |

Assegna da 0 a 5 per criterio, con una prova concreta a supporto. Usa questi pesi proposti per l’esperienza di studio.

| Criterio | Peso |
|---|---:|
| Collegamenti, anteprime e ritorno al contesto | 30% |
| Chiarezza, fedeltà e copia del codice | 25% |
| Lettura prolungata, tabelle, tastiera e mobile | 20% |
| Ricerca, indice e reperibilità delle fonti | 15% |
| Uso offline e riservatezza | 10% |

Calcola il punteggio su 100 come somma di peso × voto / 5. Per dati mancanti indica «non verificato» e mostra il peso rimasto scoperto. Evita una classifica definitiva per confronti incompleti. Scegli un riferimento per ciascuna esigenza e spiega cosa evitare nel nostro caso.

## 3. Prova gli stessi casi su ogni lettore

Usa note reali per i primi quattro casi. Per le sintassi che non trovi prepara esempi sintetici nel rapporto, senza scriverli nel vault.

1. **AWS Strands** · Leggi un esempio Python lungo. Valuta evidenziazione, linguaggio visibile, copia senza numeri di riga, indentazione, ritorno a capo facoltativo e scorrimento orizzontale.
2. **AWS Step Functions** · Verifica il JSON in «Core ASL Example — Document Processing Pipeline». La copia deve preservare spazi, virgolette e valori. Non riformattare automaticamente.
3. **RAG Troubleshooting** · Il diagramma ASCII di «Diagnostic Flowchart» contiene sequenze come `[[Hybrid Search]]`. Devono restare testo monospaziato. Lo stesso riferimento nella tabella in prosa deve aprire la nota. Controlla la leggibilità su uno schermo da 390 px.
4. **Hybrid Search** · Dal primo errore nel quiz apri «When to Use», visita una nota collegata e torna alla domanda. Controlla sezione, scorrimento, opzione selezionata e stato della sessione.
5. **Collegamenti** · Confronta `[[Nota]]`, `[[Nota|alias]]`, `[[Nota#Titolo]]`, `[[#Titolo]]`, `[[Nota\|alias]]` in tabella, `[testo](../cartella/Nota%20A.md#titolo)` e `[indice](#titolo)`. Prova titoli duplicati, accenti, alias come `CloudWatch`, file rinominati, nota assente e sezione assente. Specifica quando proporre una scelta invece di aprire la prima corrispondenza. Non consentire percorsi esterni al vault.
6. **Accessibilità** · Confronta desktop e mobile, tastiera, focus al ritorno, contrasto e zoom al 200%. Una funzione attivata al passaggio del mouse deve avere un’alternativa da tastiera e touch.

## 4. Progetta il pannello «Fonti e collegamenti»

Mostra un esempio completo per **Hybrid Search → When to Use**. Parti da `rag-01`, dal campo `source` del quiz e dalla [documentazione di Bedrock sulle strategie di ricerca](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-test-config.html). Collega separatamente la [competenza AWS 1.5.4](https://docs.aws.amazon.com/aws-certification/latest/ai-professional-01/ai-professional-01-domain1.html). Distingui il requisito d’esame dalla fonte tecnica che giustifica una risposta.

- Separa fonti AWS ufficiali, note collegate in uscita, note che citano quella aperta ed esercizi associati. Spiega come visualizzare il paragrafo di provenienza.
- Proponi un modello dati minimo per associare più fonti a una sezione e più sezioni alla stessa fonte. Riutilizza `note`, `section`, `source`, `skill` e `verifiedAt`. Tratta la data di controllo del quiz separatamente da un’eventuale revisione dell’intera nota.
- Indica titolo, ente, URL, affermazione supportata e stato della verifica. Gestisci duplicati, fonti mancanti, note modificate e conflitti. Per una nota senza riscontri mostra «Da verificare». Non estendere un riferimento all’intero documento.
- Mostra cosa rimane leggibile offline. Apri una risorsa esterna solo su azione esplicita, mantenendo nota e posizione. Non trasferire al web contenuti privati del vault.

## 5. Valuta l’integrazione tecnica

Confronta l’estensione di [react-markdown](https://github.com/remarkjs/react-markdown) e [remark-gfm](https://github.com/remarkjs/remark-gfm) con un parser alternativo solo se emerge un limite dimostrabile. Valuta un plugin che lavori sull’albero sintattico rispetto alle attuali espressioni regolari. Usa [CommonMark](https://spec.commonmark.org/0.31.2/) e la [specifica GFM](https://github.github.com/gfm/) per distinguere lo standard dalle estensioni Obsidian.

Per la colorazione confronta [Shiki con grammatiche selettive](https://shiki.style/guide/bundles) e [rehype-highlight](https://github.com/rehypejs/rehype-highlight). Considera integrazione React, pacchetti locali, costo di caricamento iniziale, memoria, licenza e temi. Prevedi un fallback neutro per testo, diagrammi ASCII e linguaggi ignoti. Non confondere evidenziazione visiva e modifica del testo copiato.

Valuta come salvare file sorgente, destinazione, ancora e posizione del riferimento per produrre backlink e un rapporto sugli errori. Confronta finestra attuale e pagina con URL stabile, indice laterale, contenuto centrale e pannello fonti richiudibile. Prevedi una disposizione mobile.

## 6. Consegna attesa

1. Una raccomandazione iniziale con le tre modifiche più utili per lo studio.
2. Una matrice comparativa con fonti primarie linkate accanto alle affermazioni, data di consultazione, limiti delle prove e motivazioni dei punteggi.
3. Due schemi dell’interfaccia, desktop e mobile, e il percorso dal quiz alla fonte e ritorno.
4. Una decisione tecnica con alternative, dipendenze, file da toccare e rischi di regressione. Specifica cosa hai misurato e come misurare ciò che resta ignoto.
5. Un backlog P0, P1 e P2 con beneficio, stima in ore, dipendenze e criterio di accettazione per voce. Chiudi con una prima modifica realizzabile e verificabile in una giornata. Non aprire issue e non implementare cambiamenti.
