#!/usr/bin/env bash
# Démarre tous les services compilés, puis lance les tests à travers la gateway.
# Les modules doivent être compilés et leurs fichiers .env doivent viser une base de TEST.
set -euo pipefail
cd "$(dirname "$0")/.."
journaux=$(mktemp -d)
pids=()
trap 'kill "${pids[@]}" 2>/dev/null || true' EXIT

(cd module_auth && node dist/seed)
for module in gateway auth stock log commande notification; do
  (cd "module_$module" && exec node dist/main) >"$journaux/$module.log" 2>&1 &
  pids+=($!)
done

for _ in $(seq 60); do
  [ "$(cat "$journaux"/*.log | grep -c 'enregistré auprès de la gateway')" -ge 5 ] && break
  sleep 1
done

export ADMIN_EMAIL=${ADMIN_EMAIL:-$(sed -n 's/^ADMIN_EMAIL=//p' module_auth/.env)}
export ADMIN_PASSWORD=${ADMIN_PASSWORD:-$(sed -n 's/^ADMIN_PASSWORD=//p' module_auth/.env)}
export SERVICE_API_KEY=${SERVICE_API_KEY:-$(sed -n 's/^SERVICE_API_KEY=//p' module_auth/.env)}
if ! node --test --test-concurrency=1 tests/integration.test.mjs tests/boutiques.test.mjs; then
  tail -n 30 "$journaux"/*.log
  exit 1
fi
