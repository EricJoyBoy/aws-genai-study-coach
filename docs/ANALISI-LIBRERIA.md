# Libreria · Come studiare senza perdere il punto

[Apri il piano operativo](PIANO-LIBRERIA.md) · [Consulta le 25 associazioni tra sezioni e fonti AWS](FONTI-LIBRERIA.md) · [Richiesta di analisi](PROMPT-ANALISI-LIBRERIA.md)

**Decisione** · Mantieni il lettore React. La prova sui documenti reali mostra che il testo del codice arriva integro. Il primo problema da risolvere è il ritorno alla sezione giusta dopo aver seguito un collegamento.

1. **Conserva il contesto.** Ogni nota deve poter essere riaperta con sezione, posizione e origine. Indietro deve fare un solo passo. «Torna al quiz» deve riportare alla domanda corretta anche dopo aver consultato più note.
2. **Rendi il codice utilizzabile.** Mostra linguaggio, Copia e A capo. Mantieni i diagrammi in testo monospaziato. Comincia da Python e JSON, che insieme rappresentano 235 dei 359 blocchi.
3. **Mostra la prova vicino all’affermazione.** Nel pannello Fonti separa documentazione tecnica, programma d’esame, collegamenti alle note ed esercizi. Mostra conflitti e lacune in chiaro.

## Evidenze sul progetto

Analisi e consultazione delle fonti del **31 dicembre 2026**, revisione [Study Coach 1b0d920](https://github.com/EricJoyBoy/aws-genai-study-coach/commit/1b0d920ba0eac84472fc99a29da1f6d5501d2785) e [vault 6faa482](https://github.com/agentslx/AWS-Generative-AI-Resources/tree/6faa4822a16d4faaeeaf01642973af459afb98e0/obsidian-vault). Rilevazioni locali su macOS con Chrome headless 159.0.8154.113, profilo e database temporanei. Nella prova automatica dell’app erano bloccate le richieste esterne. Tutti i 14 test Python esistenti sono passati. Le prove aggiuntive sono state eseguite fuori dai sorgenti del progetto.

| Misura sul vault | Conseguenza progettuale |
|---|---|
| 97 file Markdown, 63 con blocchi delimitati | Caricare il coloratore quando serve, dopo il testo. |
| 173 Python, 62 JSON, 5 JSONL, 5 SQL, 4 Bash, 3 XML, 1 TypeScript, 1 JavaScript, 105 senza lingua | Il 29% senza lingua richiede un trattamento esplicito. Evitare il riconoscimento automatico sul testo libero. |
| 1.183 riferimenti a note secondo il parser Python, esclusi i rimandi interni privi del nome del file | Dopo gli alias restano 81 occorrenze verso 28 destinazioni assenti. Raggruppare per destinazione con elenco delle righe sorgenti. |
| 25 quesiti, 25 coppie nota/sezione presenti, 22 note e 22 URL AWS distinti | Si può iniziare con questi collegamenti. 75 note non hanno un URL derivabile dai quiz. |
| Hybrid Search riceve 20 rimandi da 12 note e punta a 6 note distinte | Mostrare 12 note in ingresso, espandibili in 20 occorrenze. I conteggi per file e per riferimento servono a scopi diversi. |

La scansione dei blocchi ha contato le aperture con almeno tre backtick o tilde. Il conteggio dei riferimenti usa [la funzione attuale](../backend/vault.py), che trascura i blocchi di codice e le ancore locali. Il dato storico di 1.184 nel piano iniziale comprende anche `[[#Customizations]]`, nella nota Amazon Q Developer. Usare questi valori come riferimento di regressione e motivare ogni differenza prodotta dal nuovo parser.

### Risultati delle prove

| Caso | Osservazione diretta | Decisione |
|---|---|---|
| AWS Strands, Python | I 15 blocchi, di cui 14 Python, hanno lo stesso testo del Markdown tra i delimitatori. Il più lungo ha 70 righe. Su desktop 4 blocchi richiedono scorrimento orizzontale, a 390 px tutti e 15. | Etichetta fissa, copia fedele, ritorno a capo solo visivo e facoltativo. |
| AWS Step Functions, JSON | 19 blocchi su 19 integri. Il primo JSON, 93 righe nella sezione «Core ASL Example — Document Processing Pipeline», supera JSON.parse. A 390 px occupa 866 px scorrevoli in 352 px visibili. | Preservare spazi, virgolette e valori. Non serializzare di nuovo il JSON. |
| RAG Troubleshooting, diagramma | Entrambi i blocchi sono integri. Il diagramma a riga 9 contiene `[[Hybrid Search]]` letterale e zero link. A 390 px misura 850 px in 352 px visibili. I tre rimandi nelle tabelle risultano cliccabili e il primo apre la nota giusta. | Tenere il diagramma su righe intere, con scorrimento locale accessibile. Mostrare che il contenuto continua a destra. |
| Dal quiz alla fonte | Dopo l’errore su `rag-01`, Invio apre «When to Use». Dopo una visita a RAG Troubleshooting, Indietro interno riapre Hybrid Search a 128 px contro i 138 iniziali e perde l’evidenziazione. | Ripristinare un’ancora e uno scarto relativo. Il numero di pixel da solo è fragile. |
| Chiusura, ricarica, Indietro | Esc conserva l’opzione inviata e lo scorrimento del quiz nella prova, ma il focus finisce sul corpo pagina. Ricaricando si ritrova la risposta salvata, si chiude la nota e la pagina torna in cima. Indietro del browser dalla nota ha riportato alla home nel percorso provato. | Dare alla nota una voce nella cronologia. Conservare separatamente il ritorno al quiz e quello alla nota precedente. |
| Adattamento | A 1440, 390 e 320 px il dialogo non si allarga oltre la propria area nei tre esempi. A 320 px il contenitore di codice è largo 282 px. | Conservare lo scorrimento locale delle tabelle e dei blocchi. Il test a 320 px non certifica lo zoom nativo al 200%. |

Il confronto di fedeltà riguarda 36 testi nel DOM dopo lettura UTF-8 e normalizzazione delle righe. Il lettore non offre un comando Copia. La verifica degli appunti di sistema resta da eseguire dopo l’introduzione del comando. Nessun esempio è stato eseguito.

**Accessibilità.** Calcolando il rapporto sui colori dichiarati [nel CSS](../frontend/app/style.css), paragrafo su bianco 7,56∶1, link su bianco 6,84∶1 e codice sul riquadro scuro 14,76∶1. Il contrasto tra link e testo adiacente scende a 1,10∶1. Rendere la sottolineatura permanente e il focus visibile. Verificare anche i singoli colori dei token, Esc, il ritorno al controllo di origine e l’ingrandimento reale. [Contrasto W3C](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) · [Ridimensionamento](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) · [Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) · [Finestra modale](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)

### Perché accade

- [library.tsx](../frontend/app/library.tsx) converte i wikilink con espressioni regolari e conserva nella cronologia del dialogo solo titolo e scorrimento. Il confronto dei titoli accetta anche prefissi. Una sezione inesistente può quindi aprire un titolo simile o la sommità senza avvisare.
- [page.tsx](../frontend/app/page.tsx) mantiene la nota nello stato React, fuori dal frammento di navigazione. Il cambio di rotta la azzera. [practice.tsx](../frontend/app/practice.tsx) distingue selezione provvisoria e risposta registrata. Non salvare una selezione come tentativo per ripristinare il contesto.
- [vault.py](../backend/vault.py) riconosce alias e alcuni percorsi dalla radice, ma aggrega per titolo e non registra le ancore. [model.ts](../frontend/app/model.ts) richiede un titolo univoco. Due file omonimi possono risultare inaccessibili anche dalla lista che possiede già l’ID.
- [Il servizio locale](../backend/main.py) offre ricerca e corpo della nota. Mancano il percorso relativo nel riepilogo, i riferimenti in ingresso e un indice per sezione. La ricerca FTS5 va mantenuta.

### Prove sintetiche ripetibili

La prova ha sostituito solo in memoria la risposta HTTP di una nota. Nessun esempio è stato aggiunto al vault. **O** indica prova in browser, **T** test Python, **I** ispezione del codice. Il risultato atteso è il contratto proposto.

| Sintassi o condizione | Oggi | Risultato atteso |
|---|---|---|
| `[[Hybrid Search]]` e `[[Hybrid Search\|alias]]` in prosa | O · riferimento e alias cliccabili | Stesso ID. L’etichetta non cambia la destinazione. |
| `[[CloudWatch]]` e `[[IAM]]` | O · controlli presenti. T · alias associati | Aprire Amazon CloudWatch e IAM for ML Workloads. Un nome reale univoco prevale sull’alias. |
| `[[Hybrid Search#When to Use]]` e `[[#Città]]` | O · pulsanti presenti | Verificare il salto esatto, anche con Unicode composto o decomposto. |
| Alias in tabella con separatore protetto | O · «Tabella» è un pulsante | Conservare il numero di celle e l’etichetta. Vedi esempio letterale sotto. |
| `[testo](../cartella/Nota%20A.md#titolo)` e `[indice](#titolo)` | O · entrambi testo semplice | Risolvere rispetto alla nota di partenza e al documento corrente. |
| `[[Assente]]` e `[[Hybrid Search#Assente]]` | O · il primo è testo, il secondo è cliccabile | Distinguere nota assente e sezione assente. Proporre la ricerca o l’apertura esplicita a inizio nota. |
| `a/Nota.md`, `b/Nota.md` e due titoli «Costo» | T · titolo ambiguo segnalato. I · prima intestazione selezionata | Percorso esatto prima della ricerca globale. Se permane ambiguità mostrare percorso o gerarchia e chiedere la scelta. |
| Rinomina semplice o con modifica simultanea | T · riuso dell’ID per contenuto identico univoco. I · il vecchio nome può sparire | Conservare vecchio percorso come alias finché univoco. Riconciliare manualmente le corrispondenze dubbie. |
| Blocco, codice inline, URL esterno, percorso fuori radice | O · diagramma integro. I · HTML ignorato, immagini disattivate | Preservare i letterali. Testare anche percorsi codificati e symlink. Non aprire mai file esterni al vault. |

Esempio letterale da usare nei test, con e senza barra inversa.

```markdown
[[Hybrid Search|alias]]

| Argomento |
| --- |
| [[Hybrid Search\|Tabella]] |
```

## Confronto tra i sei riferimenti

**Metodo.** I voti esprimono l’utilità delle funzioni documentate per questo progetto. Gli stessi scenari sono stati confrontati sulle fonti primarie. La prova completa con le note è stata svolta su Study Coach. In Obsidian ho osservato i controlli dell’interfaccia, ma la selezione della nota non era affidabile. Non ho eseguito una prova completa negli altri prodotti, né trasferito le note a servizi esterni. Nessun tempo, confronto degli appunti o risultato mobile dei concorrenti è presentato come misurato.

Scala da 0 (incompatibile) a 5 (copertura molto forte). 1 significa copertura minima, 2 parziale, 3 adeguata e 4 forte. **NV** significa non verificato. Il criterio lettura/accessibilità resta NV per tutti i prodotti esterni per mancanza di una prova comparabile su tastiera, mobile e zoom. Ogni contributo vale peso × voto / 5. Il subtotale è su 100, senza ridistribuire il peso scoperto. L’intervallo aggiunge al massimo i punti mancanti. Non è una classifica.

| Riferimento | Link 30 | Codice 25 | Lettura 20 | Ricerca 15 | Offline 10 | Subtotale | Scoperto | Intervallo |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Obsidian | 5 | 3 | NV | 5 | 4 | 68 | 20% | 68–88 |
| GitHub web | 4 | 3 | NV | 4 | NV | 51 | 30% | 51–81 |
| VS Code | 4 | 3 | NV | 5 | 3 | 60 | 20% | 60–80 |
| Typora | 3 | 5 | NV | 4 | 2 | 59 | 20% | 59–79 |
| Joplin | 3 | 2 | NV | 4 | 5 | 50 | 20% | 50–70 |
| Docusaurus | 4 | 4 | NV | 3 | 3 | 59 | 20% | 59–79 |

### Evidenze e scelte per scenario

**Obsidian · muoversi da Hybrid Search alle note che la citano.** Il supporto nativo ai [link e alle sezioni](https://help.obsidian.md/links), insieme ai moduli inclusi per [anteprima](https://help.obsidian.md/plugins/page-preview), [backlink](https://help.obsidian.md/plugins/backlinks), [indice](https://help.obsidian.md/plugins/outline) e [ricerca](https://help.obsidian.md/plugins/search), giustifica i due 5. Il [codice in lettura](https://help.obsidian.md/syntax) ha colorazione dichiarata, che può variare in modifica. Il [vault locale](https://help.obsidian.md/data-storage) favorisce l’uso offline. Riprendere i rimandi contestuali, aggiungendo un pulsante da tastiera e touch al posto di dipendere dal solo passaggio del mouse.

**GitHub · raggiungere un file e una sezione.** [Percorsi relativi e indice](https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax) e [ricerca nel codice](https://docs.github.com/en/search-github/github-code-search/understanding-github-code-search-syntax) sono buoni riferimenti per la provenienza di un risultato. I [blocchi con lingua](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/creating-and-highlighting-code-blocks) offrono un modello semplice per Python e JSON. Il flusso web offline è NV. Mantenere anche i wikilink e la cronologia del quiz.

**VS Code · individuare i link rotti.** L’[anteprima affiancata, la struttura e il controllo dei riferimenti](https://code.visualstudio.com/docs/languages/markdown) sono utili per confrontare sorgente e resa. La validazione richiede la configurazione `markdown.validate.enabled`. Ricerca e navigazione nell’[editor](https://code.visualstudio.com/docs/editing/codebasics) sono il riferimento per diagnosticare errori. Il profilo locale richiede attenzione alla [telemetria](https://code.visualstudio.com/docs/configure/telemetry). Evitare di esporre allo studente la complessità di un IDE.

**Typora · leggere Python lungo e JSON annidato.** I [blocchi di codice](https://support.typora.io/Code-Fences/) documentano selezione e copia, opzioni per numeri di riga e ritorno a capo. I [link locali](https://support.typora.io/Links/) e la [ricerca globale](https://support.typora.io/File-Management/) coprono l’uso per cartelle. Il [caricamento automatico di risorse remote](https://support.typora.io/Privacy-Policy/) penalizza la riservatezza. Adottare i controlli di lettura senza introdurre modifica diretta o caricamenti remoti.

**Joplin · identificare le note dopo una rinomina.** I [collegamenti tramite ID e i blocchi Markdown](https://joplinapp.org/help/apps/markdown/) suggeriscono un’identità stabile, ma il formato interno richiederebbe una traduzione per questo vault. Si distinguono la [ricerca](https://joplinapp.org/help/apps/search/) e l’[accesso offline](https://joplinapp.org/help/). Usare gli ID nel database e conservare i Markdown originali.

**Docusaurus · documentazione tecnica.** [Colorazione e righe evidenziate](https://docusaurus.io/docs/markdown-features/code-blocks), [link tra documenti](https://docusaurus.io/docs/markdown-features/links) e [indice](https://docusaurus.io/docs/markdown-features/toc) sono buoni modelli. La [ricerca locale](https://docusaurus.io/docs/search) richiede una scelta aggiuntiva e il [precaricamento offline](https://docusaurus.io/docs/api/plugins/@docusaurus/plugin-pwa) un plugin. Evitare una ricompilazione del sito per ogni aggiornamento delle note e non interpretare il vault come MDX.

### Cosa resta da confrontare direttamente

Ripetere per ciascun prodotto su copie isolate i casi Strands, Step Functions, diagramma RAG e ritorno da Hybrid Search. Registrare la stringa copiata, i passaggi per tornare alla riga, il comportamento con un nome ambiguo, la perdita del focus, la larghezza a 390 px e lo zoom 200%. Nei prodotti privi del quiz usare come origine un documento di prova con un link alla sezione. La persistenza della risposta resta specifica di Study Coach. Completare solo allora i punteggi NV.
