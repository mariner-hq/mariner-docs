# First run

A fresh Mariner install has no users and no libraries. The first session has
three jobs: create the administrator, point Mariner at media, and let the scan
finish.

## Create the administrator

Open the server in a browser. With zero users, the API allows
`POST /api/v1/auth/register` and the web client sends you through the setup
flow.

- The first account becomes an administrator.
- The password must be at least 8 characters.
- After the first account exists, registration is closed. An admin creates
  every other account from **Admin → Users**.

If you prefer the API:

```bash
curl -fsS -c mariner.cookies \
  -H 'content-type: application/json' \
  -d '{"username":"admin","password":"a-long-password","display_name":"Admin"}' \
  http://127.0.0.1:7797/api/v1/auth/register
```

The response sets the `mariner_session` cookie. Keep the cookie jar for later
requests.

## The setup wizard

The wizard has four steps:

1. **Welcome.** Confirms the server is reachable.
2. **Providers.** Optional metadata setup. Providers are grouped by media type:
   TMDb is recommended with its API Read Access Token (v4) and signup link;
   TVDb is an advanced, project-scoped v4 key (a subscriber PIN is not
   supported yet); the TVmaze TV-only fallback is an opt-in toggle; MusicBrainz,
   iTunes, and Wikipedia are included and keyless. Keyed providers have a
   **Test key** button, and entered keys are validated before saving. **Skip
   for now** advances to Folders, so a keyless install still works with
   filename titles and an honest home screen.
3. **Folders.** Lists candidate media folders under `/media`, `/mnt`, and
   `/srv/media`, plus configured roots, and guesses each one's type. Select the
   folders to add as libraries, then continue.
4. **Scan.** Starts a scan for every new library and shows progress.

The wizard is entry-only. Once at least one library exists, `/setup` redirects
to the home page.

## Add libraries manually

Open **Admin → Libraries** and choose **Add library**:

| Field | Meaning |
|---|---|
| Name | Display name. Must be unique. |
| Type | `movie`, `tv`, or `music`. |
| Path | Absolute path inside the container or on the host. It must exist and be a directory. |
| Trickplay | Whether to generate seek previews for this library. |

The path must be readable by the server process. In the Docker image that is
uid 1000. If a path is wrong, library creation returns `422` with a message.

## Run a scan

A scan has four phases:

1. **Walk** the directory tree and register files.
2. **Probe** each file with ffprobe for codecs, duration, tracks, and
   chapters.
3. **Enrich** with metadata providers and artwork.
4. **Finish** with a summary in the activity feed.

Start a scan from **Admin → Scan**, from the library row, or with
`POST /api/v1/libraries/{id}/scan`. The call returns `202` immediately. A
second start while a scan is running returns `409`.

Scans are incremental. A rescan reuses unchanged probe and metadata rows, and
files that disappeared are marked missing rather than deleted outright.

## Tour the admin panel

| Page | What it covers |
|---|---|
| Overview | Uptime, item and user counts, storage, recent activity |
| Libraries | Create, edit, and delete libraries; per-library schedules |
| Scan | Start and cancel scans; generate trickplay previews |
| Queue | On-demand jobs: running, waiting, failed, retry and cancel |
| Tasks | Every scheduled job with a typed schedule editor and run history |
| Users | Accounts, admin flag, library grants, content ceiling, PIN |
| Storage | Bytes by library and cache, data directory usage |
| Backups | Create, download, delete, and restore |
| Duplicates | Review likely duplicates and resolve them |
| Import | Bring library data from another server |
| Media health | Pending metadata, missing files, unmatched items, needs-review items, provider search |
| Share links | Guest links, revoke or delete |
| Requests | Inbox for movie and show requests from non-admin users |
| Devices | Sign out a browser or app installation |
| Sync | Pair with another Mariner server to mirror libraries and watch state |
| Settings | Editable server settings with the effective source shown |
| Appearance | Theme catalogue, import, preview, activate |
| Webhooks | Create endpoints, send a test delivery |

## Settings and restarts

Most settings apply immediately, including provider keys and enabled toggles. A
few are read once at startup, such as the database path, hardware acceleration,
metadata language, and HLS concurrency. The admin settings card shows a **Restart required** badge
after you save one of those, so you know a restart is pending.

Settings are layered: built-in defaults, then `mariner.toml`, then
`MARINER_*` environment variables, then values saved from the admin UI. The
admin UI displays the effective value and where it came from.

## Next steps

- [Libraries and scanning](/guide/libraries): naming and matching.
- [Configuration](/guide/configuration): the full configuration model.
- [Backups](/guide/backups): make the first backup now, not later.
- [Remote access](/guide/remote-access): HTTPS and access from other devices.
