# Downloads

Mariner can save a media item in two ways: the original file, or a prepared
copy that plays on the destination device.

## Original file

```
GET /api/v1/items/{id}/download/original
```

The source file is streamed as an attachment with range support. Nothing is
transcoded or cached, so this is a byte-exact save. Authorization is the same
as any item read: library grant and parental ceiling. A hidden item returns the
same `404` as a missing one.

Use this when the destination can already play the source.

## Prepared copy

```
POST /api/v1/items/{id}/download
{
  "device_id": "...",
  "tier": "1080p",
  "subtitle_track_id": "..."
}
```

The request returns `202` and creates a download row plus a transcode job. The
worker writes to a `.part` file, reports progress, and renames it when
complete. A partial file is never served.

Quality tiers come from the source-aware HLS ladder. Video codec options are
probed against the running build: H.264 always, HEVC and AV1 when the GPU or a
software encoder can produce them. The container follows the codec: MP4 with
AAC, or WebM with Opus. Hardware encoding is used when it is available and
falls back to software for a codec the device cannot encode.

An optional subtitle track can be burned into the copy. It must be an existing
track on the item. [Bitmap burn-in](./subtitles.md) supports eligible PGS and
DVD tracks. Request `"hdr": true` for a 10-bit HDR copy on capable encoders.
By default Mariner tone-maps HDR sources to SDR for prepared copies.

### Lifecycle

```
queued -> preparing -> ready
                    -> failed
                    -> cancelled
```

- A copy parked because a live transcode is running shows as **waiting** and
  proceeds after a grace period.
- Cancel stops the worker. Retry reuses the same row and keeps the attempt
  history.
- Ready copies expire after `downloads.ttl_seconds`, default 24 hours.
- When the global cache budget is exceeded, the oldest ready copies are
  evicted first.

### Admission

Before a job is enqueued, Mariner estimates the output size, checks free disk
space, checks the global cache budget, and checks the per-user cap. The actual
size is checked again at completion.

- `max_in_flight_per_user` defaults to 4. A fifth new request returns `429`,
  so one account cannot occupy the queue.
- `max_bytes_per_user` defaults to 50 GiB.
- `min_free_bytes` defaults to 2 GiB. A copy is refused rather than consuming
  the last free space.
- `max_cache_bytes` defaults to 100 GiB.

An existing copy for the same user, item, and rendition is reused instead of
re-encoded.

## Configuration

```toml
[downloads]
cache_dir = "./data/downloads"
ttl_seconds = 86400
max_concurrent = 1
max_in_flight_per_user = 4
threads = 0
max_bytes_per_user = 53687091200
min_free_bytes = 2147483648
max_cache_bytes = 107374182400
```

Byte caps can also be edited from **Admin → Settings → Downloads**, where they
are entered in GiB. Most download limits apply without a restart; concurrency
does not.

## API

| Endpoint | Purpose |
|---|---|
| `GET /api/v1/items/{id}/download/options` | Available tiers for this item |
| `POST /api/v1/items/{id}/download` | Create a prepared copy |
| `GET /api/v1/downloads` | The caller's downloads |
| `GET /api/v1/downloads/{id}/file` | Serve a ready copy, `409` until ready |
| `DELETE /api/v1/downloads/{id}` | Delete a download |
| `POST /api/v1/downloads/{id}/cancel` | Cancel a running job |
| `POST /api/v1/downloads/{id}/retry` | Retry a failed job |

Progress is also delivered over the event stream as `download.updated`, scoped
to the account that owns the download.

## Resuming a transfer

**Planned for v0.5.0.** Clients that support verified transfers can resume
an original file or a prepared copy after a server restart. The client
requests a new ticket and compares the file's ETag with the saved one.
If the file changed, discard the partial copy and start again. A `412`
response means the saved version no longer matches.

For independent cancellation, send a fresh UUID in `X-Mariner-Download-Attempt`
on the ticket request. Reuse it for retries and for `DELETE` on the same
ticket URL. Retry sequentially. The original and latest retry credentials
share the same expiry. Further retries leave open transfers running.
A successful targeted cancellation blocks delayed requests for that attempt
for 24 hours or until restart. On `429`, wait at least the number of seconds
in `Retry-After` and increase the delay on repeated failures. Capacity is
shared, so the delay does not guarantee a free slot. Omitting the
header on `DELETE` cancels every current ticket for that attachment in the
session.

Deleting a prepared copy stops its transfers. Losing access to a library
blocks new requests, and active transfers recheck access about every
five seconds.

## Limits

- One prepared copy is one transcode. On a small server, a download competes
  with playback for CPU and GPU slots.
- There is no download queue UI for guests. Guest links stream; they do not
  download.
- Cache sweeps only remove files that match the download service's own naming
  pattern, so a misconfigured cache directory cannot delete unrelated files.

## Related

- [Playback and streaming](./playback.md)
- [Subtitles](./subtitles.md)
- [Configuration reference](../reference/configuration.md#downloads)
