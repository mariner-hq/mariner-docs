# Playback and streaming

The Mariner player tries the cheapest path that works and never asks you to
choose a quality profile. This page explains what it does with a file and why,
so you can predict the behaviour and diagnose the rare case where it goes
wrong.

## Start from Home

Home brings together the next video you can watch and watch rooms.
When there is no video to resume or play next, Home picks a featured title
from across your libraries for the day. The pick rotates at midnight UTC.
Other featured titles stay available under **More to discover**.
Select **Resume** to return to a video or
**Details** to see its available actions. **Open room** opens the
[watch-together lobby](./watch-together); it doesn't start playback.

On desktop, **Movies** and **TV** each show all accessible libraries of that
type. Use **Filters → Library** to narrow the results to specific libraries.
Choose **Libraries** beside the item count to switch between individual libraries.

## The three paths

| Path | What happens | Server cost |
|---|---|---|
| Direct play | The original file is served with HTTP range support | Almost none |
| Remux | The file is repackaged into fragmented MP4 without re-encoding | Disk I/O only |
| HLS transcode | Video and audio are re-encoded into an adaptive ladder | CPU or GPU |

### Direct play

When the browser reports that it can play the source container and codecs, the
player requests the original file. Seeking uses HTTP range requests. There is
no probe penalty after the first scan and no transcode process.

Direct play is also the server-side default when an item has no probe data, so
an unprobed file is still playable.

### Remux

Some files have codecs the browser can decode but a container it cannot, most
often H.264 and AAC inside Matroska. Mariner copies the streams into a
fragmented MP4 instead of re-encoding them.

The first play starts as the file is being produced, which means seeking is
disabled for roughly a minute. When the remux finishes, the same URL flips to
full range support and later plays are instant. The cached remux is keyed by
the source file and expires on a configurable TTL.

### HLS transcode

HLS is the universal fallback. Mariner builds a ladder from the source
resolution:

- 1080p, 720p, and 480p variants, with an SD passthrough tier when the source
  is small.
- H.264 by default. HEVC or AV1 can be selected on hardware that supports the
  encoder; otherwise the ladder stays H.264.
- AAC audio by default. AC-3 and E-AC-3 can be passed through on clients that
  support them.

Every 10-bit or 12-bit source goes straight to HLS. Native high-bit-depth
decode is unreliable in browsers, and the HLS path always outputs 8-bit.

## What is playable

| Source | Typical behaviour |
|---|---|
| MP4 or M4V, H.264, AAC, 8-bit | Direct play |
| MP4, H.264, AC-3 or E-AC-3 | Direct play on Chrome, Edge, and Safari; HLS on Firefox |
| WebM, AV1 or VP9, Opus | Direct play |
| MKV, H.264, AAC or MP3, 8-bit | Remux |
| MKV, HEVC, AAC, 8-bit | Remux where the browser plays HEVC |
| FLV, H.264, AAC | Remux |
| Any container, 10-bit HEVC, AV1, or H.264 | HLS |
| AVI, MPEG-4 | HLS with software decode |
| MKV with DTS, TrueHD, or Vorbis | HLS, audio re-encoded to AAC |

The full matrix, including hardware decode support, is in
[Supported media](/reference/media).

## Audio

- AAC is the default output for HLS.
- AC-3 and E-AC-3 can be copied into every variant when
  `[hls] audio_passthrough_codecs` is set and the client supports the codec.
  Desktop Chrome does not, so leave the list empty unless your clients need
  it.
- 6-channel AAC output is normalized to a 5.1 layout so hls.js can parse it.
- More than 6 channels is downmixed to 5.1.
- DTS and TrueHD always become AAC because browsers cannot decode them.

## Concurrency

- `[hls] max_concurrent_sessions` defaults to 1. Each session is one ffmpeg
  process encoding the full ladder.
- `[hls] max_sessions_per_user` defaults to 1, so one account cannot occupy
  every slot with tabs or devices.
- A request beyond the cap returns `503` and the official client retries with
  backoff.
- Completed sessions release their slot. A paused session is suspended after
  the pause grace and resumes on play.

## Hardware acceleration

Encoding and decoding are separate switches in `[hardware]`:

```toml
[hardware]
probe = true

[hardware.encoding]
enabled = true
device = "none"

[hardware.decoding]
enabled = true
device = "none"
```

`device = "none"` auto-detects. Mariner probes a real encode and decode at
startup and fails closed to software if the probe fails. The admin Hardware
card lists the devices it detects and resolves the index for you; use
`vaapi:0`, `nvenc:0`, or `qsv:0` only when you want to pin a device.

The HLS ladder keeps frames on the GPU end-to-end on VAAPI when
`[hls] full_gpu_ladder` is true. If that fails, it falls back to the CPU chain
and then to software.

## Client support

The web client is the reference implementation. It uses the browser's own
codec support to choose direct play or remux, then falls back to HLS. Native
players can use the same API:

- `GET /api/v1/items/{id}/stream` for direct play and remux.
- `GET /api/v1/items/{id}/hls` to mint an HLS session.
- `GET /api/v1/hls/{session_id}/{path}` for playlists and segments.

HLS segments require the session cookie. A native player that does not share
cookies must attach `mariner_session` to playlist and segment requests, or the
request returns `401`.

## Technical info

Every item exposes the probe data the player uses:

```
GET /api/v1/items/{id}/technical-info
```

It includes container, video and audio codecs, resolution, bit depth, HDR
metadata, audio channels and sample rate, subtitle tracks, and the decision
reason. This is the first place to look when a file behaves unexpectedly.

## Limits

- HDR tone mapping is not implemented. HDR files play where the client supports
  them, otherwise they are transcoded without tone mapping and may look
  washed out.
- Bitmap subtitles are not burned in or converted.
- The HLS ladder is fixed. There is no per-title bitrate editor.
- Music playback is file-based and does not use the video HLS ladder.
  Audio-only edge cases have had less validation than video.

## Related

- [Subtitles](/features/subtitles)
- [Trickplay previews](/features/trickplay)
- [Supported media](/reference/media)
- [API reference](/reference/api)
