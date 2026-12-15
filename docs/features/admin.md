# Admin and jobs

The admin panel is the operational surface: libraries, users, scans, jobs,
storage, backups, health, sharing, and settings. It is available at `/admin`
to administrators.

## Pages

| Page | What it does |
|---|---|
| Overview | Uptime, item and user counts, active sessions, storage, recent activity |
| Libraries | Add, edit, and delete libraries; per-library schedule |
| Scan | Start and cancel scans; generate trickplay previews |
| Queue | On-demand jobs with status, attempts, progress, cancel, and retry |
| Tasks | Scheduled tasks with a typed editor, enable toggle, run now, and history |
| Users | Accounts, admin flag, library grants, content ceiling, PIN |
| Storage | Bytes by library and cache, data directory gauge |
| Backups | Create, download, delete, restore |
| Duplicates | Identity-first duplicate groups and a persisted resolve action |
| Health | Missing files, missing metadata, unmatched, needs review, manual provider search |
| Shares | Guest tokens, revoke or delete |
| Devices | Browser and app installations, sign out |
| Settings | Every editable setting with source and restart flag |
| Appearance | Theme catalogue, import, preview, activate |
| Webhooks | Create endpoints and send a test delivery |

## The job queue

Mariner runs on-demand work through one queue. Each job kind declares its own
concurrency and priority policy, and the global cap is `[jobs] max_concurrent`.

Jobs include:

- Trickplay sprite generation.
- Intro and credits analysis.
- Prepared downloads.
- Manual metadata operations.
- Probes requested by a client.

A job moves through `queued`, `running`, and a terminal state. Waiting reasons
are explicit: a job may be parked because a transcode is running, because its
kind is at capacity, or because the global cap is full. A parked job does not
hold a worker slot.

Admins can cancel a running job and retry a failed one. The queue shows
attempts, interruptions, progress, and the waiting reason. A job run history is
persisted, so a transient failure can be inspected after the fact.

## Scheduled tasks

Every periodic task is a scheduled task:

- Library scans.
- Image cache maintenance.
- Activity feed pruning.
- Expired session cleanup.
- Database maintenance.
- Download, HLS, and remux cleanup.
- Subtitle pre-extraction.
- Metadata and artwork refresh.

A task has a typed schedule, an enabled flag, and run history. The scheduler
ticks once a minute, runs each task single-flight, and backs off a task that
keeps failing. A scan schedule created from a library page is the same row as a
`scan` task in this list.

The seeded `metadata_refresh` task refreshes TMDb rows past their max age and
any TVDb or TVmaze rows when those ages are configured. It preserves local
overrides and NFO data, retries failures with exponential backoff, and reports
recent results at `GET /api/v1/admin/metadata/refresh/status` (admin only).
Configure the ages under `[metadata_refresh]`; see the
[configuration reference](/reference/configuration#metadata-refresh).

## Health

**Admin → Health** groups the things that need a human:

- **Missing files.** Items whose file disappeared.
- **Missing metadata.** Items with no provider match, grouped by item, season,
  or show.
- **Unmatched without artwork.** Presentable items and shows with no provider
  match and no poster or backdrop.
- **Needs review.** Low-confidence matches and filename-title fallbacks.

A manual match can search a provider by title or take a provider id directly.
Applying a match writes the metadata and survives a rescan.

## Duplicates

Duplicate detection is identity-first:

1. Items that share a provider and provider id.
2. Unenriched items that share size and duration.

Each group has one **Resolve** action: keep everything, or remove selected
members. Removing a member deletes its database row and caches; the file stays
on disk and a later scan re-imports it. Resolutions are persisted, so a
reviewed group does not return. A resolved list supports undo.

## Settings

The settings page lists every editable key, its effective value, and where the
value came from. Changes are validated by type and range, and an invalid value
returns `422`.

Settings that need a restart show a badge after you save them, next to the
"changes saved" message. The badge does not appear before you change anything.

Provider keys and provider enabled toggles apply immediately. Provider key
fields include a **Test key** button. Saving a key that the provider rejects
returns `422` and does not store it; a transient validation failure stores the
key and logs a warning for retry. Provider keys stay write-only and are redacted
from events and logs.

## Webhooks

A webhook receives terminal events over HTTP. Create one, pick the events, and
send a test delivery. A successful test returns `200`; a failure returns `502`
with the reason. There are no retries.

Transient progress events are coalesced. Only terminal transitions are
delivered, so a one-per-second progress tick cannot flood an endpoint.

## Roles

There are two roles: administrator and standard user.

- Administrators see every library and every admin page.
- Standard users see granted libraries and their own `me` endpoints.
- There is no per-page admin permission. A user is an admin or is not.

## Related

- [First run](/guide/first-run)
- [Libraries and scanning](/guide/libraries)
- [Backups and recovery](/guide/backups)
- [Observability](/guide/observability)
