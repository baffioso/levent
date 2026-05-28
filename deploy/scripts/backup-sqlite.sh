#!/usr/bin/env bash
set -euo pipefail

APP_ROOT=${APP_ROOT:-/var/www/club-events}
SHARED_DIR="$APP_ROOT/shared"
DATA_DIR="$SHARED_DIR/data"
BACKUP_DIR=${BACKUP_DIR:-$SHARED_DIR/backups}
DB_FILE=${DB_FILE:-$DATA_DIR/app.db}
TIMESTAMP=$(date +"%Y-%m-%d_%H-%M-%S")
TARGET="$BACKUP_DIR/app-$TIMESTAMP.sqlite3"

mkdir -p "$BACKUP_DIR"

if [[ ! -f "$DB_FILE" ]]; then
  echo "Database file not found: $DB_FILE" >&2
  exit 1
fi

sqlite3 "$DB_FILE" ".backup '$TARGET'"
gzip "$TARGET"

find "$BACKUP_DIR" -type f -name '*.gz' -mtime +14 -delete

echo "Backup written to $TARGET.gz"
