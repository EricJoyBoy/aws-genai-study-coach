# Prompt per pianificare guide e quiz di Study Coach

Agisci come responsabile tecnico ed editoriale di **AWS GenAI Study Coach**. Prepara in italiano un piano eseguibile per integrare nella Libreria le [guide selezionate](RICERCA-GUIDE-AIP-C01.md) e offrire almeno un quesito originale di allenamento per ciascuna competenza AIP-C01 ancora scoperta. Il risultato deve permettere di iniziare il primo intervento e di verificare, competenza per competenza, quando il lavoro sarà finito.

## 1. Verifica la base di partenza

- Confronta la [guida AWS](https://docs.aws.amazon.com/aws-certification/latest/ai-professional-01/ai-professional-01.html), la [matrice](../MATRICE-AIP-C01.md), gli [obiettivi](../content/tasks.json), i [quesiti](../content/questions.json) e le [fonti](../content/sources.json). Verifica il formato e la lingua dei contenuti attivi. Calcola la differenza tra gli identificativi delle competenze e quelli esercitati. Verifica i valori attesi di 98 competenze, 22 già rappresentate e 76 da coprire. Esplicita eventuali discrepanze.
- Ispeziona la versione locale del lettore, della ricerca, delle fonti, delle sessioni, delle statistiche, dei backup e dei test. Distingui ciò che funziona già da ciò che serve aggiungere. Verifica la compatibilità con i piani della [Libreria](PIANO-LIBRERIA.md) e delle [simulazioni](PIANO-IMPLEMENTAZIONE-STUDIO.md).

## 2. Progetta il percorso di studio

- Descrivi il percorso da Libreria, Percorso o quiz a una guida, al punto pertinente della nota e a un esercizio, fino al ritorno al contesto iniziale. Progetta per desktop e mobile, anche senza rete e con vault assente o modificato. Distingui la lingua dei testi di Study Coach da quella delle guide esterne.
- Per ogni famiglia di guide decidi cosa collegare, cosa sintetizzare localmente, cosa escludere e cosa verificare prima del riuso. Distingui programma, fonti tecniche primarie e approfondimenti. Gestisci licenze, accesso, costi, collegamenti interrotti, versioni e conflitti, inclusi API Gateway e CloudTrail.
- Proponi uno schema minimo con un esempio concreto, i punti di integrazione nel codice, le regole di validazione e il comportamento in caso di errore. Preserva il vault in sola lettura e l’apertura delle fonti web su richiesta.

## 3. Pianifica i contenuti

- Consegna un registro controllabile con una riga per ciascuna competenza mancante. Indica lotto, obiettivo, codice, ID stabile proposto, decisione da esercitare, nota e sezione candidate, guida o fonte tecnica da verificare. Segnala esplicitamente le lacune. Una candidatura è distinta da una verifica tecnica.
- Prevedi quesiti originali in inglese, correzioni e carte nella lingua del catalogo attivo, motivazione di ogni opzione, fonte primaria, versione e revisione. Mantieni separati allenamento, ripasso e i 75 quesiti riservati alla futura simulazione. Distingui la copertura del catalogo dalla disponibilità effettiva e dai risultati personali.

## 4. Organizza il rilascio

- Parti con un esempio completo per dominio. Suddividi il resto in lotti tracciabili senza duplicazioni, indicando priorità, dipendenze, attività, file, verifiche e copertura cumulativa.
- Stima separatamente sviluppo, stesura e revisione. Mostra le ipotesi, le ore totali e il calendario a 10 ore settimanali. Indica come ricalibrare le stime dopo il primo lotto.
- Definisci test automatici e manuali, criteri di accettazione, compatibilità dei dati, procedura di ripristino e manutenzione delle fonti. Specifica cosa fare nella prima giornata.

Salva in `docs/` il piano e il registro collegato. In questa fase consegna la pianificazione. Lascia invariati il codice, i cataloghi attivi, il vault, i progressi personali e i servizi esterni.
