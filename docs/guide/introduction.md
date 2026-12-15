# What is Mariner?

Mariner is a media server you run yourself. It reads the files you already
own, matches them against public metadata catalogues, and streams them to a
browser or a TV on your network. There is no account to create with a vendor,
no monthly fee, and no feature held back behind a paid tier.

The server is written in Rust, stores its state in SQLite, and ships as either
a Docker image or a single binary. A React web client is served from the same
process, so the whole product is one thing to install and one thing to keep
running.

## What it does

| Area | What you get |
|---|---|
| Libraries | Movies, TV, and music libraries; incremental scans; NFO import; duplicate review |
| Metadata | TMDb, TVDb, TVmaze, MusicBrainz, iTunes, and Wikipedia, plus local NFO files and scheduled refresh |
| Playback | Direct play, remux, and adaptive HLS transcoding; hardware encode and decode |
| Subtitles | Embedded and sidecar text tracks, WebVTT conversion, optional provider search and download |
| Player | Resume, next up, seek previews, skip intro and credits, chapters, watch parties |
| Downloads | Original-file download and prepared offline copies with a quality picker |
| People | Accounts, profiles, personas, avatars, preferences, parental controls, PIN override |
| Sharing | Time-limited guest links scoped to a library, an item, or the whole server |
| Operations | Admin panel, job queue, scheduled tasks, backups, activity feed, metrics, webhooks |
| Customisation | A theme package format, ten built-in themes, per-profile selection |

## How playback works

Mariner tries the cheapest path first:

1. **Direct play** sends the original file with HTTP range support. The player
   decides this from the browser's codec support, so it costs the server
   almost nothing.
2. **Remux** repackages a compatible file into fragmented MP4 without
   re-encoding. It is used when the codecs are playable but the container is
   not.
3. **HLS transcode** re-encodes to H.264 or, on capable hardware, HEVC or AV1,
   with an adaptive ladder. It is the fallback for incompatible codecs,
   unsupported containers, and every 10-bit source.

The player makes this choice from probe data and never asks you to configure
it. The full compatibility table is in [Supported media](/reference/media).

## What it does not do

Mariner is deliberately small in scope:

- No live TV or DVR.
- No plugin marketplace. Themes are the extension point today.
- No cloud relay. Remote access is a reverse proxy or Cloudflare Tunnel that
  you run.
- No automatic update for the single binary.
- No HDR tone mapping yet. HDR files play on hardware that supports them,
  otherwise they are transcoded without tone mapping.
- No bitmap subtitle OCR. PGS and VobSub tracks are listed but not served.

## Requirements

- **Docker path:** Docker with a Linux amd64 host. The image bundles ffmpeg
  and ffprobe.
- **Binary path:** `ffmpeg` and `ffprobe` on `PATH`, plus a Linux or macOS
  build for your architecture.
- **Hardware transcoding (optional):** an NVIDIA GPU with driver 530.41.03 or
  newer, or an AMD/Intel GPU with a working VAAPI or QSV runtime.

Continue with the [quick start](/guide/quick-start) or read the detailed
[Docker](/guide/docker) and [single binary](/guide/binary) install guides.
