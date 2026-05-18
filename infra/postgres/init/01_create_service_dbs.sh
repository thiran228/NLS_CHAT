#!/usr/bin/env bash
# Runs once when the PostgreSQL data volume is first created.
# Creates the shared app user and per-service databases.
# NLS_DB_USER / NLS_DB_PASSWORD are set by docker-compose.yml.
set -euo pipefail

DB_USER="${NLS_DB_USER:-nls}"
DB_PASS="${NLS_DB_PASSWORD:-nlslocal}"

echo "[init] Creating app user '${DB_USER}' and service databases..."

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<-EOSQL
    -- App user (shared by all services)
    DO \$\$
    BEGIN
        IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = '${DB_USER}') THEN
            CREATE USER "${DB_USER}" WITH PASSWORD '${DB_PASS}';
            RAISE NOTICE 'User ${DB_USER} created.';
        ELSE
            ALTER USER "${DB_USER}" WITH PASSWORD '${DB_PASS}';
            RAISE NOTICE 'User ${DB_USER} password updated.';
        END IF;
    END
    \$\$;

    -- identity-account-service database
    SELECT 'CREATE DATABASE nls_identity OWNER "${DB_USER}"'
    WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'nls_identity')\gexec

    GRANT ALL PRIVILEGES ON DATABASE nls_identity TO "${DB_USER}";
EOSQL

echo "[init] Done. User '${DB_USER}' and database 'nls_identity' are ready."
