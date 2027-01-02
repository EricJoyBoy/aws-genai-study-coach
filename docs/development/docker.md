# Run Study Coach with Docker Compose

Install Docker with the Compose v2 plugin. Stop an existing local server using port 8765. From the project root run the following commands.

```bash
docker compose up --build --wait
curl --fail http://127.0.0.1:8765/api/health
```

Open [Study Coach](http://127.0.0.1:8765). The first build downloads base images and dependencies. Runtime uses a non-root account, a read-only root filesystem and a writable named volume for `/data`. Only the loopback address on the host publishes the port. No cloud account is required. Do not expose this service to a shared network.

## Progress

Stop with `docker compose down`. The named volume survives. Do not add `-v` if you want to keep progress. The container volume is separate from the launcher’s `data/` directory. Move progress through **Settings → Export backup** and **Restore backup**, using the same vault. A restore replaces current progress.

## Optional read-only notes

```bash
export STUDY_COACH_VAULT="$HOME/Documents/study-notes"
docker compose -f compose.yaml -f compose.vault.yaml up --build --wait
```

Choose an existing directory readable by the container user. Markdown is mounted read-only. Its indexed text persists in the data volume. A read-only mount prevents edits to the originals, but anyone with access to the database can read indexed text.

## Optional inference

Only use this variant if you want cloud answers. Provide a dedicated, short-lived shared credentials file outside the repository readable by the container user. Do not mount your entire AWS directory. See [model permissions and cost controls](bedrock.md).

```bash
export STUDY_COACH_CREDENTIALS="$HOME/.aws/study-coach-temporary"
export STUDY_COACH_PROFILE=default
docker compose -f compose.yaml -f compose.bedrock.yaml up --build --wait
```

Add both override files to the same command to combine them. The SDK is installed only with the Bedrock build option. The app still starts with inference disabled. Use the same Compose files for subsequent runs and teardown.
