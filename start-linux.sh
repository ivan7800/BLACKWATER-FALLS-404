#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "$0")"
command -v python3 >/dev/null || { echo 'Instala Python 3 antes de continuar.'; exit 1; }
echo 'BLACKWATER FALLS 404 — abre http://localhost:8080/ (Ctrl+C para detener).'
exec python3 -m http.server 8080 --bind 127.0.0.1
