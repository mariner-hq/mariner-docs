# Backups and recovery

Mariner stores its state in one SQLite database. A backup is a consistent copy
of that database, taken while the server is running through SQLite's online
backup API.

## What a backup contains

Included:

- Libraries and media rows.
- Users, profiles, and non-secret settings overrides.
- Playback state, favorites, collections, and playlists.
- Schedules and backups metadata.

Not included:

- Secrets and credentials: provider API keys and other secret settings, session
  bearer tokens, guest share tokens, and webhook configurations are scrubbed
  from the snapshot before it is stored or downloaded.
- `events.db`, the separate activity and event database.
- Subtitle, HLS, remux, trickplay, download, and image caches.
- Your media files.

Backups created before 0.3.0 may still contain those secrets; treat them as
sensitive or delete them after upgrading.

A restore replaces the main database and rolls everything back to the moment of
the backup. It is not a merge. Anything created after that point is gone,
including users, sessions, schedules, watch state, and the backups list.

## Create a backup

Admin UI: **Admin → Backups → Create**.

API:

```bash
BASE=https://media.example.com

curl -fsS -c mariner.cookies \
  -H 'content-type: application/json' \
  -d '{"username":"admin","password":"..."}' \
  "$BASE/api/v1/auth/login"

curl -fsS -b mariner.cookies -X POST "$BASE/api/v1/backups"

curl -fsS -b mariner.cookies "$BASE/api/v1/backups"

curl -fsS -b mariner.cookies \
  -o mariner-backup.db "$BASE/api/v1/backups/<id>"
```

Backups are written to `database.backups_dir`, which defaults to
`./data/backups` and is created on first use. Files are named with the server
name, a UTC timestamp, and `_mariner_backup.db`. On Unix the backups directory is
created with mode `0700`, and backup files and restore markers use mode `0600`.

Backups are manual in 0.3.x. If you want a schedule, create one yourself and
copy the files off the host. The backups directory normally lives on the same
volume as the database, so a disk failure takes both.

## Verify a backup

A backup is a plain SQLite file. Check it before you need it:

```bash
sqlite3 data/backups/<server>_<timestamp>_mariner_backup.db <<'SQL'
PRAGMA quick_check;
SELECT COUNT(*) FROM _sqlx_migrations;
SELECT COUNT(*) FROM users;
SQL

sha256sum data/backups/<server>_<timestamp>_mariner_backup.db
```

`quick_check` must print `ok`. The migrations table proves the schema ledger is
present, and the users table proves the file is a Mariner database.

The server performs the same validation before a restore.

## Restore a backup

A restore is applied on the next startup, not while the server is running.

1. Request the restore:

   ```bash
   curl -fsS -b mariner.cookies \
     -X POST "$BASE/api/v1/backups/<id>/restore"
   # 202 {"restart_required":true,...}
   ```

2. Restart the server:

   ```bash
   docker compose restart mariner
   # or: sudo systemctl restart mariner
   ```

3. Confirm readiness:

   ```bash
   curl -fsS http://127.0.0.1:7797/api/v1/health/ready
   sqlite3 data/mariner.db "PRAGMA quick_check;"
   ```

On boot, before opening the database, the server reads
`<backups_dir>/restore.pending`, refuses a path outside the backups directory,
verifies the file, copies it over the live database, removes stale `-wal` and
`-shm` files, and deletes the marker.

If any step fails, the existing database is kept. The server does not brick
itself on a bad backup.

Sign in with the admin account as it existed at the backup point. The restored
database also restores the old backups list, even though the backup files stay
on disk.

Secrets depend on when the backup was taken:

- A backup taken with 0.3.0 or later has sessions, guest share links, webhook
  configurations, and provider API keys scrubbed before it is stored. Recreate
  those after restoring.
- A backup taken before 0.3.0 may still contain those live values. After
  restoring one, sign out existing sessions, revoke or replace guest share
  links, rotate provider API keys, review webhook configurations, and delete
  the old backup file.

## Cancel a pending restore

Delete the marker before restarting:

```bash
rm data/backups/restore.pending
```

Nothing else changes.

## Recover a corrupt database

The automatic restore path only runs from a marker. If the live database is
corrupt and the server will not start, recover manually:

```bash
sudo systemctl stop mariner

mv data/mariner.db      data/mariner.db.corrupt
mv data/mariner.db-wal  data/mariner.db.corrupt-wal 2>/dev/null || true
mv data/mariner.db-shm  data/mariner.db.corrupt-shm 2>/dev/null || true

cp data/backups/<verified-backup>.db data/mariner.db
sudo chown <server-user>:<server-group> data/mariner.db

sudo systemctl start mariner
curl -fsS http://127.0.0.1:7797/api/v1/health/ready
sqlite3 data/mariner.db "PRAGMA quick_check;"
```

Keep the corrupt files until the restored server has been checked. If the copy
is not usable, put the old files back and try the next backup.

## Rolling back an upgrade

Migrations are forward-only. There is no supported `sqlx migrate revert`.
Roll back the data instead of the schema:

1. Create and verify a backup before upgrading.
2. Upgrade and restart.
3. If the new version is wrong, stop it, run the previous binary, and restore
   the pre-upgrade backup.

Do not copy a backup taken after newer migrations into an older binary. The old
migrator cannot validate a ledger containing versions it does not ship. Keep
the server version next to each backup file.

## Related

- [Docker upgrades](/guide/docker#upgrading)
- [Binary upgrades](/guide/binary#upgrading)
- [Healthy checks and metrics](/guide/observability)
