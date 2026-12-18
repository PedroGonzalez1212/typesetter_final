#!/usr/bin/env bash
# Verifica si el sitio sirve la cuenta regresiva o el sitio real, y el Cache-Control de cada respuesta.
#
# Uso:   ./check-launch.sh https://staging.tudominio.com [/pagina-interna.html]
# Extra: CURL_EXTRA="-u usuario:clave"            (staging con contraseña)
#        CURL_EXTRA="-b tts_preview=<TOKEN>"      (probar el bypass con cookie)
# Detecta la cuenta regresiva por el marcador <!-- COUNTDOWN-PAGE --> de countdown/index.html.

set -u

BASE="${1:-}"
if [ -z "$BASE" ]; then
  echo "Uso: $0 <URL base> [/pagina-interna]" >&2
  exit 2
fi
BASE="${BASE%/}"
INNER="${2:-/404.html}"
MARKER='<!-- COUNTDOWN-PAGE -->'

extra=()
if [ -n "${CURL_EXTRA:-}" ]; then read -r -a extra <<< "$CURL_EXTRA"; fi

check() {
  local path="$1" hdr body code verdict cc
  hdr="$(mktemp)"; body="$(mktemp)"
  if ! code="$(curl -sS -m 20 ${extra[@]+"${extra[@]}"} -D "$hdr" -o "$body" -w '%{http_code}' "$BASE$path")"; then
    printf '%-22s ERROR de conexión\n' "$path"
    rm -f "$hdr" "$body"
    return
  fi
  if grep -qF "$MARKER" "$body"; then verdict='CUENTA REGRESIVA'; else verdict='SITIO REAL'; fi
  cc="$(grep -i '^cache-control:' "$hdr" | tail -n 1 | tr -d '\r' | cut -d' ' -f2-)"
  printf '%-22s HTTP %-4s %-17s Cache-Control: %s\n' "$path" "$code" "$verdict" "${cc:-(ninguno)}"
  rm -f "$hdr" "$body"
}

echo "Base: $BASE"
check "/"
check "/index.html"
check "$INNER"
