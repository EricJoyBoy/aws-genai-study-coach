# Try Study Coach in a minute

[Watch or download the captioned demo (MP4)](https://github.com/EricJoyBoy/aws-genai-study-coach/releases/download/v0.1.0/Study-Coach-demo.mp4) · [Practice in the browser](https://ericjoyboy.github.io/aws-genai-study-coach/practice-questions/) · [Local setup](../../README.md#quick-start)

The public website offers practice questions, flashcards and lessons. The recording demonstrates the local app, including its guided exercises and source tutor.

## Run with example data

From the repository root, run `./start.sh --demo` and open [127.0.0.1:8766](http://127.0.0.1:8766). First use installs the same dependencies as the normal launcher. This profile ignores configured vault and database paths, creates a temporary database and adds one fictional parts catalog to the bundled lessons. Bedrock settings and model calls are disabled on the server.

![Dashboard with a temporary study profile and sample data](../screenshots/demo-desktop.png)

## Follow the walkthrough

1. Open **Quiz → Guided practice → Retrieval strategy**. A search tool misses manuals identified by product codes. Think about where the missing manual disappears.
2. Select **Hint** and **Show choices**. Try lowering the generation temperature. Read the feedback about retrieval and compare the other choices.
3. Choose **Change one constraint**. This time the manual is already in the candidate set. Rerank the candidates before choosing four passages.
4. Open **History**. The first exercise records the hint. The second keeps its own result. In a regular profile, **Today** offers a new independent case in seven days.
5. Open **Library → Source tutor**. Enter *Finding product codes*, preview the sources and select the citation for **Parts catalog**. The reader highlights the supporting lines.

<img src="../screenshots/demo-mobile.png" width="300" alt="Mobile guided practice with a hint about the number of matching sections">

Stop with **Ctrl+C**. Normal shutdown discards the temporary database and sample note. Browser preferences and downloaded exports can remain on the device. Use a private browser window if you want to discard browser preferences. Use `./start.sh` on port 8765 for your own progress.
