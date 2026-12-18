#!/usr/bin/env bash
# Packs everything the company server needs: database dump + uploads folder + checksums.
# Run on the OLD server (or your own machine). Nothing is changed or deleted.
#
# Needs: DATABASE_URL (mysql://user:pass@host:port/db) and UPLOAD_DIR in the environment,
#        for example:  set -a; . frontend/.env; set +a; bash scripts/export-for-migration.sh
# Needs the commands: mysqldump (or mariadb-dump), tar, shasum or sha256sum.
# Result: ./migration-export-<date>/  with  site-<date>.sql.gz  uploads-<date>.tar.gz  SHA256SUMS.txt  MANIFEST.txt
set -euo pipefail
umask 077

: "${DATABASE_URL:?set DATABASE_URL (mysql://user:pass@host:port/db)}"
: "${UPLOAD_DIR:?set UPLOAD_DIR (the folder that holds the pictures)}"
[[ -d $UPLOAD_DIR ]] || { echo "UPLOAD_DIR '$UPLOAD_DIR' is not a folder" >&2; exit 1; }

dump=$(command -v mariadb-dump || command -v mysqldump || true)
[[ -n $dump ]] || { echo "mysqldump / mariadb-dump not found" >&2; exit 1; }
client=$(command -v mariadb || command -v mysql || true)
sha() { if command -v sha256sum >/dev/null; then sha256sum "$@"; else shasum -a 256 "$@"; fi; }

# Split mysql://user:pass@host:port/db without printing the password.
url=${DATABASE_URL#*://}
creds=${url%%@*}; rest=${url#*@}
user=${creds%%:*}; pass=${creds#*:}
hostport=${rest%%/*}; db=${rest#*/}; db=${db%%\?*}
host=${hostport%%:*}; port=3306; [[ $hostport == *:* ]] && port=${hostport#*:}

stamp=$(date +%F-%H%M)
out="migration-export-$stamp"
mkdir -p "$out"

echo "1/4 dumping database '$db' ..."
MYSQL_PWD="$pass" "$dump" -h "$host" -P "$port" -u "$user" --single-transaction --routines --triggers \
  --default-character-set=utf8mb4 --hex-blob "$db" | gzip -c > "$out/site-$stamp.sql.gz"

echo "2/4 packing uploads folder ..."
tar -czf "$out/uploads-$stamp.tar.gz" -C "$(dirname "$UPLOAD_DIR")" "$(basename "$UPLOAD_DIR")"

echo "3/4 writing checksums ..."
( cd "$out" && sha "site-$stamp.sql.gz" "uploads-$stamp.tar.gz" > SHA256SUMS.txt )

echo "4/4 writing manifest ..."
files=$(find "$UPLOAD_DIR" -type f ! -name '.tmp-*' | wc -l | tr -d ' ')
{
  echo "created: $(date -u +%FT%TZ)"
  echo "database: $db"
  echo "upload_dir_name: $(basename "$UPLOAD_DIR")"
  echo "upload_files: $files"
  echo "media_rows: $(MYSQL_PWD="$pass" "${client:-false}" -h "$host" -P "$port" -u "$user" -N -B "$db" -e 'SELECT COUNT(*) FROM cms_media_files' 2>/dev/null || echo unknown)"
} > "$out/MANIFEST.txt"

cat "$out/MANIFEST.txt"
echo
echo "Done. Copy the whole folder '$out' to the new server, then run scripts/verify-media.mjs there."
echo "Keep this folder private: the dump holds admin password hashes and customer messages."
