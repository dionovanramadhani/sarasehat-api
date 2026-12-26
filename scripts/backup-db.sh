#!/usr/bin/env bash
set -euo pipefail

# Contoh cron harian (02:00 WIB) di homeserver:
# 0 2 * * * /path/to/sarasehat-api/scripts/backup-db.sh >> /var/log/sarasehat-backup.log 2>&1

CONTAINER_NAME="${CONTAINER_NAME:-sarasehat-postgres-prod}"
DB_USER="${DB_USER:-sarasehat_prod}"
DB_NAME="${DB_NAME:-sarasehat_prod}"
BACKUP_DIR="${BACKUP_DIR:-./backups}"
RETENTION_DAYS="${RETENTION_DAYS:-30}"

mkdir -p "$BACKUP_DIR"
TIMESTAMP="$(date +%Y%m%d_%H%M%S)"
FILE_PATH="$BACKUP_DIR/${DB_NAME}_${TIMESTAMP}.sql.gz"

echo "[backup] Dumping $DB_NAME from $CONTAINER_NAME..."
docker exec -t "$CONTAINER_NAME" pg_dump -U "$DB_USER" "$DB_NAME" | gzip > "$FILE_PATH"

echo "[backup] Saved to $FILE_PATH"
echo "[backup] Cleaning backups older than $RETENTION_DAYS days..."
find "$BACKUP_DIR" -name "${DB_NAME}_*.sql.gz" -type f -mtime +"$RETENTION_DAYS" -delete

echo "[backup] Done. NOTE: upload $FILE_PATH to off-site storage (R2/GDrive/S3)."
