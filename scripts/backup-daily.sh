#!/usr/bin/env bash
# Daily backup of the database AND the uploads folder together, keeping the last 14 days.
# Put it in cron, for example at 02:30:   30 2 * * * /home/site/igen-web/scripts/backup-daily.sh
# Needs DATABASE_URL and UPLOAD_DIR (load them from the same env file the website uses) and BACKUP_ROOT.
# Copy BACKUP_ROOT to ANOTHER machine as well (rsync, rclone or a cloud drive). A backup on the same disk is not enough.
set -euo pipefail
umask 077
: "${DATABASE_URL:?}"; : "${UPLOAD_DIR:?}"
BACKUP_ROOT=${BACKUP_ROOT:-$HOME/igenco-backups}
here=$(cd "$(dirname "$0")" && pwd)
mkdir -p "$BACKUP_ROOT"
( cd "$BACKUP_ROOT" && bash "$here/export-for-migration.sh" >/dev/null )
# keep 14 days
find "$BACKUP_ROOT" -maxdepth 1 -type d -name 'migration-export-*' -mtime +14 -exec rm -rf {} +
echo "backup ok: $(ls -1d "$BACKUP_ROOT"/migration-export-* | tail -1)"
