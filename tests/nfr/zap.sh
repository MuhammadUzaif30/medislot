#!/usr/bin/env bash
# P9 OWASP ZAP baseline scan (M12) of the website and the API, via Docker.
# Needs the stack from tests/nfr/serve.sh. The website's preview only listens on 127.0.0.1, which a
# container can't reach on Docker Desktop + WSL, so a second preview of the same build is served on
# all interfaces (port 4173) for the scan. Containers reach this machine through its eth0 address.
# -silent stops ZAP updating its add-ons on start, which hangs when the registry network is flaky;
# the image's bundled scan rules are used as they are.
set -uo pipefail
cd "$(dirname "$0")/../.."
OUT="$PWD/tests/results/nfr/zap"
mkdir -p "$OUT"
HOST_IP="${HOST_IP:-$(ip -4 addr show eth0 | grep -oP 'inet \K[0-9.]+')}"
IMAGE=zaproxy/zap-stable

(cd frontend && npx vite preview --host 0.0.0.0 --port 4173 --strictPort >/dev/null 2>&1) &
PREVIEW=$!
trap 'pkill -P $PREVIEW; kill $PREVIEW 2>/dev/null' EXIT
for _ in $(seq 30); do curl -sf "http://$HOST_IP:4173" >/dev/null && break; sleep 1; done

scan() { # name target
  docker run --rm --user "$(id -u):$(id -g)" -v "$OUT:/zap/wrk:rw" "$IMAGE" \
    zap-baseline.py -t "$2" -m 2 -I -j -z "-silent" \
    -r "$1.html" -J "$1.json" -w "$1.md" > "$OUT/$1.log" 2>&1
  echo "$1: exit $? (0 = no FAIL alerts; -I ignores WARN)"
}
scan frontend "http://$HOST_IP:4173/"
scan api "http://$HOST_IP:4000/api/doctors"
