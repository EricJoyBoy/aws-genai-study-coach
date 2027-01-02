FROM node:24-bookworm-slim AS ui
ENV NEXT_TELEMETRY_DISABLED=1
WORKDIR /study/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --no-fund --no-audit
COPY frontend/ ./
COPY content/tasks.json /study/content/tasks.json
RUN npm run build

FROM python:3.13-slim-bookworm
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 \
    DATA_DIR=/data VAULT_PATH=/vault AWS_EC2_METADATA_DISABLED=true
WORKDIR /study
COPY backend/requirements*.txt ./backend/
ARG WITH_BEDROCK=false
RUN python -m pip install --no-cache-dir -r backend/requirements.txt && \
    if [ "$WITH_BEDROCK" = "true" ]; then python -m pip install --no-cache-dir -r backend/requirements-bedrock.txt; fi && \
    python -m pip check && \
    useradd --uid 10001 --create-home coach && mkdir -p /data /vault && chown coach:coach /data
COPY backend/ ./backend/
COPY LICENSE THIRD_PARTY_NOTICES.md ./
COPY content/ ./content/
COPY --from=ui /study/frontend/out/ ./frontend/out/
USER coach
EXPOSE 8765
HEALTHCHECK --interval=10s --timeout=4s --start-period=20s --retries=5 \
  CMD ["python", "-c", "from urllib.request import urlopen; urlopen('http://127.0.0.1:8765/api/health', timeout=3).close()"]
CMD ["python", "-m", "uvicorn", "backend.main:app", "--host", "0.0.0.0", "--port", "8765", "--no-access-log"]
