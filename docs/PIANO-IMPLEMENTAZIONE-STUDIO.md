# Piano di implementazione per lo studio e le simulazioni AIP-C01

[Confronto tra otto piattaforme](RICERCA-PIATTAFORME-STUDIO.md) · [Piano generale](../PIANO-IMPLEMENTAZIONE.md) · [Roadmap](../ROADMAP.md) · [Matrice degli obiettivi](../MATRICE-AIP-C01.md)

**Prima consegna proposta** · Da **Quiz** avvio una prova di 5 domande in 12 minuti, cambio una risposta, segno un dubbio e riapro l’app. Alla consegna vedo il risultato e posso raggiungere il paragrafo che spiega un errore. Il ritmo deriva dai 180 minuti per 75 quesiti. Il risultato su cinque domande serve per esercitarsi e non predice l’esito dell’esame.

La versione locale offre già quiz con correzione immediata, Libreria, cronologia, flashcard con FSRS e backup. Manteniamo il funzionamento offline, il vault in sola lettura, i quesiti e le spiegazioni in inglese. Le attività qui sotto sono da implementare.

## Ordine di lavoro e costi

Stime per una persona che conosce il progetto e dispone di **10 ore alla settimana**, come nel piano generale. Le ore di sviluppo includono i test. La colonna dei contenuti comprende stesura e controllo delle fonti. I cumulati assumono l’ordine della tabella.

| Fase | Cosa diventa utilizzabile | Sviluppo e test | Contenuti | Totale fase | Cumulato |
|---|---|---:|---:|---:|---:|
| A | Prova breve, ripresa e correzione finale | 14–22 h | 1–2 h | 15–24 h | 15–24 h |
| B | Dall’errore alla nota e a un nuovo esercizio | 7–12 h | 3–6 h | 10–18 h | 25–42 h |
| C | Piano giornaliero con data d’esame e carico a sette giorni | 6–10 h | 0–2 h | 6–12 h | **31–54 h** |
| D | Simulazione completa con 75 quesiti originali riservati | 10–18 h | 75–150 h | 85–168 h | 116–222 h |
| E | Verifica delle fonti recuperate dalla Libreria prima del tutor | 8–14 h | 4–8 h | 12–22 h | **128–244 h** |
| **Totale** | **Cinque fasi** | **45–76 h** | **83–168 h** | **128–244 h** | |

**Primo rilascio consigliato** · Consegnare A in 2–3 settimane e completare A–C in 4–6 settimane complessive. A quel punto si può studiare ogni giorno, verificare gli errori e distribuire i ripassi senza attendere la simulazione completa. Le cinque fasi richiedono circa 13–25 settimane con la stessa disponibilità.

**Dipendenze** · B riusa la correzione di A. C può partire dalla dashboard attuale. D richiede il motore di A e la banca riservata. E è indipendente da D e può anticiparla durante la revisione delle domande. Se si comincia subito a scrivere i quesiti di D, sottrarre quelle ore al calendario di A–C oppure affidare la revisione a una seconda persona.

**Aggiornamento delle stime M5** · Le 28–47 ore del piano iniziale sottostimavano il lavoro sui contenuti. Anche a un’ora per scenario, i soli 75 quesiti richiedono 75 ore. Per pianificare M5 usare A + D, **100–192 ore complessive**, contando il motore una volta sola. Dopo i primi cinque quesiti completi, misurare il tempo medio inclusi distrattori, fonti e revisioni e ricalcolare il costo dei 70 rimanenti.

## A · Prova breve a tempo

Prendiamo da Tutorials Dojo la separazione fra allenamento e prova a tempo. In **Quiz** lasciare l’allenamento come scelta iniziale. Aggiungere **Prova breve · 5 domande · 12 min** e mostrare prima dell’avvio le regole, incluso il fatto che il tempo scorre anche chiudendo la pagina.

| Attività in ordine di esecuzione | Dove intervenire | Ore di sviluppo |
|---|---|---:|
| A1 · Fissare i test di compatibilità, introdurre il tipo di sessione e separare le bozze dalle risposte definitive | [Modello Python](../backend/study.py), [test API](../backend/test_api.py), [tipi TypeScript](../frontend/app/model.ts) | 3–4 |
| A2 · Gestire avvio, modifica, segnalibri, scadenza, consegna e conflitti tra schede | [API](../backend/main.py), [transazioni SQLite](../backend/storage.py) | 4–6 |
| A3 · Esportare e ripristinare una prova attiva, mantenendo la lettura dei vecchi archivi | [Backup](../backend/backup.py), [test API](../backend/test_api.py) | 2–4 |
| A4 · Realizzare timer, navigazione, riepilogo, ripresa da Oggi, cronologia e collaudo nel browser | [Quiz](../frontend/app/practice.tsx), [pagina principale](../frontend/app/page.tsx), [Oggi](../frontend/app/overview.tsx), [test browser](../frontend/check.mjs) | 5–8 |

**Primo blocco di lavoro, 3–4 ore** · Salvare nei test una sessione e un backup v1 con dati sintetici. Usare l’orologio configurabile di `create_app`. Preparare una prova con `rag-01`, `agent-01`, `privacy-01`, `speed-01` ed `eval-01`. Copre i cinque domini, include due quesiti a risposta multipla e lascia liberi `rag-02` e `rag-03` per B. Verificare che la prima bozza resti modificabile senza svelare la soluzione. Le 1–2 ore editoriali di A servono a controllare questi esempi e i collegamenti alle spiegazioni.

### Contratto proposto per le sessioni

- [ ] **Compatibilità.** Conservare gli snapshot JSON in SQLite. Senza `mode` leggere la sessione come `practice`. Per `short` e, in D, `exam` salvare inizio, scadenza UTC, stato, revisione, ordine dei quesiti e delle opzioni, bozze, segnalibri, posizione e motivo di chiusura. Una prova consegnata è conclusa anche se mancano risposte. Adeguare `done`, `nextStep` e la cronologia.
- [ ] **Avvio.** `POST /api/timed` riceve la modalità. Il server sceglie durata e quesiti. Per la prova breve usare cinque ID distinti e disponibili, preferendo un quesito per dominio e quelli mai visti. Se manca un dominio, indicarlo e completare con gli altri. Sotto cinque quesiti disponibili spiegare perché la prova è sospesa. Se esiste già una prova attiva, proporre la ripresa.
- [ ] **Bozze.** `POST /api/timed/{id}/draft` salva opzioni, segnalibro e posizione con revisione attesa. Consentire selezioni parziali e cancellazione. Serializzare i salvataggi nel browser e segnalare quelli in sospeso. Una revisione superata restituisce `409` e consente di ricaricare lo stato corrente. L’attuale endpoint `/answer` resta esclusivo dell’allenamento.
- [ ] **Scadenza e consegna.** Restituire `serverNow` e `deadlineAt`. Il browser aggiorna il conto alla rovescia e si riallinea al rientro. `POST /api/timed/{id}/finish` e la prima lettura o scrittura a tempo scaduto usano la stessa transazione di chiusura. Da `now >= deadlineAt` valgono solo le bozze già salvate. La chiusura anticipata attende i salvataggi e richiede conferma con il conteggio delle omissioni. Una seconda consegna restituisce il risultato già salvato.
- [ ] **Correzione.** Durante la prova mostrare testo, opzioni, numero di scelte richieste, bozze e segnalibri. Escludere soluzioni, esiti, spiegazioni e riferimenti alla nota dalla rappresentazione della prova, inclusa la cronologia in `/api/state`. Dopo la chiusura mostrare anche le spiegazioni dei quesiti saltati. Assegnare un punto solo alla selezione esatta. Separare le statistiche a tempo da quelle di allenamento.
- [ ] **Portabilità.** Il backup v1 contiene snapshot completi. Per la prova attiva esportare in v2 solo identificativi e versioni dei quesiti, ordine, orari e stato di lavoro, senza chiavi di correzione. Al ripristino ricostruire la prova dal catalogo corrispondente e mantenere la scadenza originale. Se manca una versione, annullare il ripristino senza perdere i progressi correnti. Continuare a importare v1.

**Collaudo decisivo** · Avviare alle 10:00, salvare una risposta e un segnalibro, chiudere e riaprire alle 10:07. Restano cinque minuti. Con l’orologio di test fermo alle 10:11:59, cambiare risposta e salvare un backup. Alle 10:12 il server deve rifiutare ogni altra modifica. Con tre risposte esatte, una errata e una omessa il risultato è 3/5. Ripetere la consegna da due schede e ripristinare il backup in un database vuoto dopo la scadenza. In entrambi i casi deve rimanere un solo risultato di 3/5.

## B · Ripasso mirato a partire da un errore

Adattare il recupero degli errori di Pocket Prep alle competenze del [catalogo locale](../content/questions.json). Dopo il [lotto L3](PIANO-GUIDE-QUIZ-AIP-C01.md) ci sono 61 quesiti, 20 obiettivi (`task`) e 58 competenze (`skill`). Solo **2 competenze su 58** hanno più di un quesito (1.5.4 e 5.2.4).

| Migliore opzione disponibile con catalogo integro e nessun altro quesito già visto | Quesiti di partenza | Esempio verificabile |
|---|---:|---|
| Un altro quesito sulla stessa competenza | 5 su 61 | `rag-01` → *Hybrid Search* → *When to Use* → `rag-03` |
| Un quesito sullo stesso obiettivo, con competenza diversa | 56 su 61 | `agent-01` → `agent-02`, etichetta «Stesso obiettivo 2.1» |
| Nota, flashcard o ripetizione dichiarata | 0 su 61 | Se tutte le alternative sono già viste o sospese, rilettura e carta associata |

- [ ] **Selezione, 2–4 h.** In [model.ts](../frontend/app/model.ts) ordinare le opzioni come in tabella. Escludere il quesito di partenza, quelli già presentati, quelli sospesi e la banca riservata. Ricontrollare la disponibilità all’avvio del ripasso.
- [ ] **Interfaccia, 3–5 h.** In [practice.tsx](../frontend/app/practice.tsx) rendere disponibile **Rivedi la spiegazione** dopo la correzione. Usare il [ritorno dalla Libreria](../frontend/app/navigation.ts) per ritrovare quel quesito e l’azione **Prova un altro esempio**. Se il collegamento è ambiguo o mancante, mostrare l’avviso e offrire le altre attività disponibili.
- [ ] **Misurazione e test, 2–3 h.** Legare la sessione di ripasso all’errore di origine. Mostrare primo tentativo, ultimo esito e numero di quesiti distinti. Una ripetizione dello stesso ID aggiorna l’ultimo esito. Una risposta corretta su un altro ID resta un risultato separato. Non far diventare una singola risposta un giudizio sul dominio.
- [ ] **Revisione, 3–6 h di contenuti.** Controllare i legami fra competenza, nota, sezione e carta. Provare i tre casi della tabella, poi sospendere un’alternativa e ripetere il test. Contare localmente quante correzioni offrono davvero un quesito nuovo sulla stessa competenza.

**Decisione dopo il primo utilizzo** · Se gli errori ricorrenti riguardano competenze con un solo quesito, scrivere prima le varianti per quelle competenze. Servirebbero 56 nuovi quesiti di pratica per garantire almeno due esempi su tutte le 58 competenze attuali. Questa espansione è separata dai 75 quesiti di D ed è esclusa dalle stime.

## C · Data d’esame e previsione a sette giorni

Usare la data d’esame per scegliere le attività, come nei percorsi orientati a una scadenza di RemNote. Il calcolo degli intervalli resta affidato al [motore FSRS esistente](../backend/study.py).

- [ ] **Preferenza, 1–2 h.** Aggiungere una data facoltativa in Impostazioni, persistita in SQLite e inclusa nel backup v2. Con archivio v1 o data rimossa usare il piano ordinario. Se la data è passata, proporre di aggiornarla e usare il piano ordinario.
- [ ] **Previsione, 2–3 h.** In [Oggi](../frontend/app/overview.tsx) raggruppare le carte con ripassi precedenti per giorno locale, da oggi a oggi + 6. Attribuire gli arretrati a oggi una sola volta. Separare le carte nuove. Mostrare scadenze già note, minuti indicativi e quante carte entrano nel piano. Ricalcolare dopo una valutazione o al cambio di giorno.
- [ ] **Priorità e test, 3–5 h.** Mantenere i budget attuali di 10, 15, 20, 30 e 45 minuti. Come prima regola da provare, negli ultimi sette giorni dare precedenza a carte dovute, errori e obiettivi scoperti prima di altre letture. Proporre la prova breve solo se restano 12 minuti. Aggiornare le attività future salvate nel browser senza far perdere quelle completate o rinviate.
- [ ] **Contenuti, 0–2 h.** Verificare che testi e calendario distinguano il carico previsto dalle attività effettivamente assegnate.

**Collaudo** · Con 10 minuti, 8 carte già dovute e due errori, il limite attuale di 5 carte per blocco permette 5 carte e 2 quesiti in 9 minuti. Mostrare le 3 carte rimaste. Verificare il passaggio a mezzanotte. Poi impostare un budget di 20 minuti senza arretrati, con una nota da leggere e obiettivi da esercitare. Spostando l’esame da 30 a 3 giorni, i nuovi esercizi passano davanti alla lettura. I valori `dueAt` e lo storico FSRS rimangono invariati.

## D · Simulazione completa AIP-C01

La prova breve anticipa una parte del lavoro tecnico di [M5](../ROADMAP.md#m5--simulazione-aip-c01). Per la simulazione completa mantenere l’ordine delle issue **#20 → #21 → #22**. La sola consegna di A non chiude queste issue.

| Attività | Risultato da verificare | Sviluppo e test | Contenuti |
|---|---|---:|---:|
| [#20 · Banca riservata](https://github.com/EricJoyBoy/aws-genai-study-coach/issues/20) | Catalogo distinto, validatore e controllo di sovrapposizioni con la pratica | 3–5 h | 75–150 h |
| [#21 · Prova a tempo](https://github.com/EricJoyBoy/aws-genai-study-coach/issues/21) | Motore di A configurato per 75 quesiti e 180 minuti, navigazione per stato e segnalibro | 3–6 h | incluse sopra |
| [#22 · Risultati](https://github.com/EricJoyBoy/aws-genai-study-coach/issues/22) | Risultato grezzo su 65, omissioni, revisione e dati per dominio | 4–7 h | incluse sopra |

**Ripartizione editoriale proposta** · Il [formato dell’esame e le relative fonti](RICERCA-PIATTAFORME-STUDIO.md#che-cosa-significa-simulazione-aip-c01) guidano la composizione. Le quantità per dominio sono una scelta del progetto.

| Quesiti | Dominio 1 | Dominio 2 | Dominio 3 | Dominio 4 | Dominio 5 | Totale |
|---|---:|---:|---:|---:|---:|---:|
| Valutati | 20 | 17 | 13 | 8 | 7 | 65 |
| Esclusi dal punteggio | 3 | 3 | 2 | 1 | 1 | 10 |
| **In prova** | **23** | **20** | **15** | **9** | **8** | **75** |

1. **Scrivere cinque scenari campione**, uno per dominio. Includere scelta singola e multipla, obiettivo, competenza, motivazione di ogni opzione, fonte AWS, sezione locale, data e versione. Controllare ambiguità e somiglianze con i 25 quesiti esistenti. Dopo la revisione completare i 70 rimanenti in lotti da 10.
2. **Isolare la banca** in un catalogo separato, ad esempio `content/exam.json`. Riutilizzare i controlli del [catalogo di pratica](../backend/test_content.py) senza richiedere flashcard per l’esame. Escludere gli ID riservati da pratica, carte, ricerca, suggerimenti, pannello delle fonti e creazione manuale di quiz. La riserva evita anticipazioni nell’app. Chi legge i file del repository pubblico può comunque vedere i quesiti.
3. **Abilitare la simulazione** solo con 75 quesiti verificati, distinti e disponibili. Mescolare i 10 esclusi senza rivelarne lo stato durante la prova. Dopo la consegna mostrare per dominio corrette su valutate, omissioni e obiettivi affrontati. Segnalare le ripetizioni nelle simulazioni successive. Evitare conversioni in punteggio ufficiale o promesse di superamento.

**Collaudo** · In una prova sintetica con 50 risposte corrette tra le 65 valutate, cambiare tutte le risposte ai 10 quesiti esclusi. Entrambe le prove devono indicare 50/65. Le omissioni nei 65 valgono zero. Una banca incompleta blocca solo la simulazione completa. Allenamento e prova breve continuano a funzionare.

## E · Verificare le fonti prima del tutor

Attuare [#23](https://github.com/EricJoyBoy/aws-genai-study-coach/issues/23) partendo dalla ricerca locale. La verifica riguarda sia la qualità dei risultati sia il punto effettivamente aperto nella Libreria.

- [ ] **Preparare 20 richieste, 4–8 h di contenuti.** Fissare 15 casi con nota e sezione attese e 5 senza informazioni sufficienti. Includere un riferimento ambiguo e un conflitto editoriale. Registrare la versione del vault di prova e i riferimenti attesi, evitando di pubblicare il testo privato delle note.
- [ ] **Misurare la ricerca, 3–5 h.** Interrogare [`/api/search`](../backend/main.py) e verificare, nell’ordine restituito, i primi tre ID e i rispettivi passaggi individuati da [links.py](../backend/links.py). Contare un successo solo quando coincidono nota e sezione. Salvare per ogni caso posizione, esito e motivo dell’eventuale errore.
- [ ] **Verificare la navigazione, 3–5 h.** Aprire il risultato nel browser, controllare il paragrafo visibile e lo stato del [pannello delle fonti](../frontend/app/SourcesPanel.tsx). Distinguere il recupero di un testo dalla conferma della sua correttezza. Un conflitto resta visibile anche se il risultato è pertinente.
- [ ] **Decidere come procedere, 2–4 h.** Riportare gli errori di ricerca separatamente da quelli di navigazione. Confrontare eventuali alternative sullo stesso insieme di richieste. Se mancano risultati, verificare prima titoli, alias e suddivisione in sezioni.

**Soglia proposta per proseguire** · Almeno **12/15** sezioni attese fra i primi tre risultati, collegamento preciso per tutti i risultati conteggiati e **5/5** casi insufficienti identificati nella revisione. Il rapporto deve indicare come sono stati verificati i casi negativi. La capacità del futuro tutor di astenersi richiederà un test dedicato in #25.

## Verifica di rilascio

- [ ] Eseguire i [controlli del progetto](../README.md#sviluppo-e-test) su database temporanei. Includere gli attuali test di allenamento, Libreria e flashcard, la compilazione del frontend e i nuovi casi di ogni fase.
- [ ] Verificare da tastiera e su schermo mobile il percorso **Oggi → Prova breve → Consegna → Errore → Paragrafo → Nuovo esercizio**. Provare anche la perdita di connessione al server locale e rendere visibili le bozze non salvate.
- [ ] Ripristinare un archivio v1 e uno v2 in un database vuoto. Confrontare risultati, preferiti, valutazioni e scadenze. Tentare un ripristino incompatibile e verificare che lo stato precedente rimanga integro.
- [ ] Aggiornare il README con le modalità effettivamente disponibili, i limiti statistici e le istruzioni di ripristino. Confermare che lo studio locale funzioni senza rete e senza credenziali AWS.

Le stime si fermano alla valutazione della ricerca. Restano separati il [tutor facoltativo con Bedrock e i suoi test](../ROADMAP.md#m6--tutor-con-fonti) e i [laboratori M7](../ROADMAP.md#m7--laboratori-pratici-aws). Per il primo esercizio RAG si potranno riusare i risultati di E e confrontare due elenchi di passaggi su dati sintetici.
