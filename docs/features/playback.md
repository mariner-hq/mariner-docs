# Playback and streaming

Using a Samsung or LG TV? See [TV playback controls](../guide/smart-tv.md#playback)
and [TV compatibility](../reference/tv-compatibility.md) for the HLS preview.

The Mariner player tries the cheapest path that works and never asks you to
choose a quality profile. This page explains what it does with a file and why,
so you can predict the behaviour and diagnose the rare case where it goes
wrong.

## Resume across devices

**Since v0.5.0.** Opening a title does not take over progress from
another device. Once the newer player saves progress, the older player can
keep playing but its saves no longer move your resume point. Pressing Play
after a pause starts a new viewing session. Reconnecting leaves the playhead
where it is. An offline save is discarded if the server progress has changed.
If you open a title while offline, retry after reconnecting to start playback.
Resuming near the credits after another device has finished the title keeps
that completion. Restart the title to begin a rewatch.

Progress saves start at 5%. At 95%, Mariner counts a completed play.
Resetting progress removes the resume point and completion mark while keeping
your watch statistics. A rewatch can appear in Continue Watching and adds
another play when you finish it.

## Watch party synchronization

**Since v0.5.0.** If the web player loses contact with the room, it
tries to reconnect automatically. If you see a warning that playback may be
out of sync, select **Try again** to refresh the room. You can keep watching
while the player checks.

## The three paths

| Path | What happens | Server cost |
|---|---|---|
| Direct play | The original file is served with HTTP range support | Almost none |
| Remux | The file is repackaged into fragmented MP4 without re-encoding | Disk I/O only |
| HLS transcode | Video is encoded at multiple qualities; compatible audio can pass through | CPU or GPU |

### Direct play

When the browser reports that it can play the source container and codecs, the
player requests the original file. Seeking uses HTTP range requests. There is
no probe penalty after the first scan and no transcode process.

If the probe is still pending, the web player waits for the result. Check
[technical info](#technical-info) if playback does not start.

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

The web player routes high-bit-depth video through HLS.

## HDR and SDR

By default, Mariner tone-maps HDR sources to BT.709 SDR during HLS encoding,
direct transcoding and prepared downloads. Direct play leaves the file alone.

A client can request HDR with `hdr=true`. For streaming, the server needs a
10-bit hardware encoder. In automatic mode it tries HEVC, then AV1. If neither
can deliver HDR, the stream falls back to SDR. Check the player’s quality
indicator for the range actually delivered. See [HLS settings](../reference/configuration.md#hls).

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
[Supported media](../reference/media.md).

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

Completed output can serve another viewer without restarting the encoder.
If a disk budget evicts an older segment, the web player can request a new
stream at the current position. [Streaming limits](../reference/configuration.md#streaming)
control how long Mariner waits for a slot, first output or stalled encoder.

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

Authenticate every playlist and segment request with a [session cookie or bearer token](../reference/api.md#using-the-session).

## Technical info

Every item exposes the probe data the player uses:

```
GET /api/v1/items/{id}/technical-info
```

It includes container, video and audio codecs, resolution, bit depth, HDR
metadata, audio channels and sample rate, subtitle tracks, and the decision
reason. It also reports the probe verdict as `probe_state` and `probe_attempts`,
with the raw `probe_error` shown to admins only. When a probe is still pending
the player waits up to a minute and then shows the failure reason; a terminal
probe failure is not re-queued on later reads. This is the first place to look
when a file behaves unexpectedly.

## Limits

- The HLS ladder is fixed. There is no per-title bitrate editor.
- Music playback is file-based and does not use the video HLS ladder.
  Audio-only edge cases have had less validation than video.

## Related

- [Subtitles](./subtitles.md)
- [Trickplay previews](./trickplay.md)
- [Supported media](../reference/media.md)
- [API reference](../reference/api.md)
