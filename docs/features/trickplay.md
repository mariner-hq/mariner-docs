# Trickplay previews

Trickplay is the thumbnail preview that appears when you hover or scrub the
seek bar. Mariner generates one sprite sheet per item and a JSON manifest that
maps time positions to tiles in the sheet.

## How generation is triggered

Scans do not generate previews. Generation happens in two ways:

1. **On demand.** The first time a client asks for previews and none exist,
   the request returns `404` and starts a background job. The player retries
   for a few seconds and then shows the previews.
2. **Manual.** An admin can start a pass from **Admin → Scan** or with
   `POST /api/v1/admin/trickplay/generate`, optionally scoped to one library.

The database is the queue. A pass enqueues items that are on disk, have a
video stream, and are missing a fresh sprite for their current file
modification time. Repeated passes are therefore idempotent.

Generation is polite. While a transcode is playing, background sprites are
parked and run when playback ends. The item currently being watched is the
exception: it is prioritized so its previews appear during the first watch.

## Configuration

```toml
[trickplay]
cache_dir = "./data/trickplay"
interval_seconds = 10
thumb_width = 320
thumb_height = 180
tile_columns = 10
jpeg_quality = 3
max_concurrent = 2
ffmpeg_threads = 0
filter_threads = 0
enabled = true
```

| Field | Default | Meaning |
|---|---|---|
| `interval_seconds` | `10` | Seconds between frames. A larger interval means fewer frames and a smaller sheet |
| `thumb_width` / `thumb_height` | `320` / `180` | Tile size |
| `tile_columns` | `10` | Tiles per row |
| `jpeg_quality` | `3` | ffmpeg `-q:v`, 2 (best) to 31 (worst) |
| `max_concurrent` | `2` | Parallel sprite jobs |
| `ffmpeg_threads` | `0` | 0 divides cores across jobs, capped at 4 per job |
| `enabled` | `true` | When false, the endpoints return `503` |

Trickplay quality and the global toggle can be changed from the admin settings
without a restart. Concurrency and thread counts need a restart.

## Cost

Each job decodes the entire file. The `fps` filter samples frames, but ffmpeg
still reads every frame to reach them. On a NAS without hardware decode, a
feature film can take minutes to hours, and a large library takes a long time.

Guidance:

- Enable hardware decoding when you have a GPU or iGPU. This is the difference
  between hours and minutes for a library.
- Keep `max_concurrent` modest with software decode. Two to four is a sane
  range.
- A sprite appears only when the job finishes the whole file. A status showing
  zero previews after a few minutes is normal for a long film.
- A three-hour film at a 10-second interval produces over a thousand frames and
  a large sheet. Raise `interval_seconds` for long content.

Status is available at:

```
GET /api/v1/libraries/{id}/trickplay-status
```

It reports queue depth, processed, generated, already fresh, and failed
counts, plus recent per-item failures.

## Hardware decode

Decoding is configured in the unified hardware block, not under `[trickplay]`:

```toml
[hardware.decoding]
enabled = true
device = "none"
```

The supported decode backends depend on the build and platform: VAAPI, NVIDIA
CUDA/NVDEC, QSV, VideoToolbox on macOS, and software. Mariner validates the
backend at startup and falls back to software if it does not work. A per-file
hardware failure also retries that file in software.

## API

| Endpoint | Purpose |
|---|---|
| `GET /api/v1/items/{id}/trickplay` | Manifest with sprite URL and frame map |
| `GET /api/v1/items/{id}/trickplay/sprite.jpg` | Sprite sheet |
| `GET /api/v1/libraries/{id}/trickplay-status` | Generation status |
| `POST /api/v1/admin/trickplay/generate` | Manual pass, admin only |

All endpoints return `503` when trickplay is disabled.

## Limits

- Audio-only items never get a sprite.
- A corrupt or unsupported file can fail repeatedly. It stays pending and is
  retried on the next pass or on-demand request; the status endpoint groups the
  failures so you can identify it.
- Preview generation is not part of a scan, so a freshly scanned library shows
  no previews until you watch something or run a pass.

## Related

- [Playback and streaming](/features/playback)
- [Hardware transcoding](/guide/docker#hardware-transcoding)
- [Admin and jobs](/features/admin)
