#!/usr/bin/env bash
# macOS (Bash 3.2+) e Linux. Avvia un solo server per interfaccia e API.
set -euo pipefail
cd "$(dirname "$0")"

fail() {
  printf 'Errore — %s\n' "$1" >&2
  exit 1
}

force=0
demo=0
case "$*" in
  "") ;;
  --rebuild) force=1 ;;
  --demo) demo=1 ;;
  -h|--help)
    echo "Usage: ./start.sh [--rebuild | --demo]"
    echo "  --rebuild  Rebuild the frontend even when sources are unchanged."
    echo "  --demo     Use a temporary profile and synthetic notes with cloud requests disabled."
    exit 0 ;;
  *) fail "Run ./start.sh --help for available options." ;;
esac

export NEXT_TELEMETRY_DISABLED=1
export PIP_DISABLE_PIP_VERSION_CHECK=1
export XDG_CACHE_HOME="$PWD/.venv/.cache"
export PIP_CACHE_DIR="$XDG_CACHE_HOME/pip"
export npm_config_cache="$XDG_CACHE_HOME/npm"
export npm_config_update_notifier=false

python_bin=.venv/bin/python
if [[ ! -x "$python_bin" ]]; then
  python_cmd="${PYTHON:-python3}"
  "$python_cmd" -c 'import sys; sys.exit(sys.version_info < (3, 11))' ||
    fail "Serve Python 3.11 o successivo. Puoi scegliere il comando con PYTHON=python3.13 ./start.sh."
  "$python_cmd" -m venv .venv ||
    fail "Impossibile creare .venv. Verifica che Python includa il modulo venv."
fi
"$python_bin" -c 'import sys; sys.exit(sys.version_info < (3, 11))' ||
  fail "Ricrea .venv usando Python 3.11 o successivo."
"$python_bin" -c 'import sqlite3; sqlite3.connect(":memory:").execute("CREATE VIRTUAL TABLE t USING fts5(title)")' ||
  fail "Serve un interprete con SQLite e l’estensione FTS5."

fingerprint() {
  "$python_bin" - "$@" <<'PY'
from hashlib import sha256
from pathlib import Path
import sys

digest = sha256()
for arg in sys.argv[1:]:
    source = Path(arg)
    paths = sorted(source.rglob("*")) if source.is_dir() else [source]
    for path in paths:
        if path.is_file() and not path.name.startswith("."):
            digest.update(path.as_posix().encode() + b"\0")
            digest.update(sha256(path.read_bytes()).digest())
print(digest.hexdigest())
PY
}

py_hash=$(fingerprint backend/requirements.txt)
py_stamp=.venv/.coach-requirements
if [[ ! -f "$py_stamp" || "$(<"$py_stamp")" != "$py_hash" ]]; then
  echo "Installazione delle dipendenze Python…"
  "$python_bin" -m pip install -r backend/requirements.txt ||
    fail "Installazione Python interrotta. Verifica la connessione e riprova."
  echo "$py_hash" > "$py_stamp"
fi

ui_hash() {
  fingerprint frontend/app frontend/public content/tasks.json frontend/package.json \
    frontend/package-lock.json frontend/next.config.mjs frontend/postcss.config.mjs frontend/tsconfig.json
}

# Dopo la prima build funzionano anche senza Node e senza rete i file già esportati.
build_stamp=.venv/.coach-build
current_hash=$(ui_hash)
if [[ "$force" == 1 || ! -f frontend/out/index.html || ! -d frontend/out/_next/static ||
      ! -f "$build_stamp" || "$(<"$build_stamp")" != "$current_hash" ]]; then
  node -e 'const [major, minor] = process.versions.node.split(".").map(Number)
    process.exit(major < 20 || (major === 20 && minor < 9) ? 1 : 0)' &&
    command -v npm >/dev/null || fail "La compilazione richiede Node.js 20.9 o successivo e npm."
  npm_hash=$(fingerprint frontend/package.json frontend/package-lock.json)
  npm_stamp=frontend/node_modules/.coach-dependencies
  if [[ ! -x frontend/node_modules/.bin/next || ! -f "$npm_stamp" || "$(<"$npm_stamp")" != "$npm_hash" ]]; then
    echo "Installazione delle dipendenze del frontend…"
    (cd frontend && npm ci --include=dev --no-audit --no-fund --prefer-offline) ||
      fail "Installazione npm interrotta. Verifica la connessione e riprova."
    echo "$npm_hash" > "$npm_stamp"
  fi
  echo "Compilazione del frontend…"
  (cd frontend && npm run build) || fail "Compilazione interrotta. Verifica gli errori riportati da Next.js."
  [[ -f frontend/out/index.html ]] || fail "Esportazione del frontend mancante."
  # Next può aggiornare tsconfig.json durante la prima compilazione.
  ui_hash > "$build_stamp"
fi

if [[ "$demo" == 1 ]]; then
  exec "$python_bin" -m backend.demo
fi
echo "Study Coach at http://127.0.0.1:8765 — press Ctrl+C to stop."
exec "$python_bin" -m uvicorn backend.main:app --host 127.0.0.1 --port 8765
