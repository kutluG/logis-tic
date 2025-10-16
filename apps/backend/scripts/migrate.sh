#!/bin/sh
set -e

echo "Waiting for database to be ready..."
until pg_isready -h postgres -U postgres > /dev/null 2>&1; do
  echo "Database is unavailable - sleeping"
  sleep 1
done

echo "Database is up - running migrations..."
pnpm db:migrate

echo "Migrations completed successfully"
