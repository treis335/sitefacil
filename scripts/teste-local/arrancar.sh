#!/usr/bin/env bash
# SÓ PARA TESTE LOCAL (nunca no Vercel/produção). Cria uma base de dados local com uma conta de teste já "dentro":
# teste@sitefacil.local, com 2 sites, compras e um pedido. Uso:  bash scripts/teste-local/arrancar.sh
set -euo pipefail
AQUI="$(cd "$(dirname "$0")" && pwd)"; RAIZ="$AQUI/../.."
DADOS=/tmp/sitefacil-pg; PGBIN=$(ls -d /usr/lib/postgresql/*/bin | tail -1); PORTA=54322
if [ ! -d "$DADOS" ]; then mkdir -p "$DADOS" && chown postgres "$DADOS" && runuser -u postgres -- "$PGBIN/initdb" -D "$DADOS" --auth=trust >/dev/null; fi
runuser -u postgres -- "$PGBIN/pg_ctl" -D "$DADOS" -o "-p $PORTA -k /tmp" -l /tmp/sitefacil-pg.log -w start >/dev/null 2>&1 || true
BASE="postgresql://postgres@127.0.0.1:$PORTA"
psql "$BASE/postgres" -qc "drop database if exists sf_teste"
psql "$BASE/postgres" -qc "create database sf_teste"
PSQL="psql $BASE/sf_teste -q -v ON_ERROR_STOP=1"
$PSQL -f "$AQUI/00-stubs.sql" >/dev/null
for f in "$RAIZ"/supabase/migrations/*.sql; do $PSQL -f "$f" >/dev/null; done
$PSQL -f "$AQUI/99-seed.sql" >/dev/null
echo "Base de dados de teste pronta (conta: teste@sitefacil.local)."
nohup node "$AQUI/mock-supabase.js" >/tmp/sitefacil-mock.log 2>&1 & disown; sleep 1
echo "Para ver a app: SUPABASE_URL=http://localhost:54321 SUPABASE_KEY=teste SUPABASE_SERVICE_KEY=teste npm run dev"
echo "Entrar: definir o cookie que 'node scripts/teste-local/cookie.js' imprime (ou usar os testes automáticos)."
