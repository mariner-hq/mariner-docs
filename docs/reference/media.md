# Supported media

Mariner handles the formats most self-hosted libraries contain: H.264 and HEVC
video in MP4 and Matroska, AV1 and VP9 in WebM, and AAC, AC-3, MP3, and Opus
audio. This page explains what plays directly, what is remuxed, what is
transcoded, and what is not supported yet.

## Video

| Codec | Decode | Notes |
|---|---|---|
| H.264 | Software and hardware | The safest output codec; always available |
| HEVC (H.265) | Software and hardware | 8-bit direct plays where the browser supports it; 10-bit transcodes |
| AV1 | Software, or hardware on supported GPUs | 8-bit direct plays in modern browsers; 10-bit transcodes |
| VP9 | Software and hardware | Direct plays in WebM |
| MPEG-4 Part 2 (DivX, Xvid) | Software | Transcoded |
| MPEG-2, VC-1, WMV3, VP8 | Software | Transcoded |

### Bit depth and HDR

- Every 10-bit or 12-bit source is transcoded. Browsers render high-bit-depth
  video unreliably, and the HLS path always outputs 8-bit.
- HDR10 and Dolby Vision files are detected and transcoded, but tone mapping is
  not implemented. They may look washed out on an SDR display.
- HLG and 12-bit sources are gated by bit depth where possible. Some paths are
  untested.

## Containers

| Container | Support |
|---|---|
| MP4, M4V, MOV | Direct play or transcode |
| Matroska (MKV) | Remux or transcode |
| WebM | Direct play |
| AVI | Transcode |
| FLV | Remux or transcode |
| MPEG-TS, M2TS, VOB | Transcode; untested end to end |
| Ogg, RMVB, WMV/ASF | Transcode; untested end to end |

The container extension is not the whole story. A `.mkv` file containing
H.264 and AAC is remuxed, while the same extension with DTS audio is
transcoded. Mariner decides from probe data, not the extension.

## Audio

| Codec | HLS output | Notes |
|---|---|---|
| AAC | Re-encoded or copied | The default output |
| AC-3, E-AC-3 | Copy when enabled | Only where the client supports it; desktop Chrome does not |
| MP3 | AAC | |
| Opus | AAC, or copied in WebM | |
| DTS, TrueHD | AAC | Browsers cannot decode the source |
| FLAC, ALAC, PCM | AAC | |
| Vorbis | AAC | |

Six-channel output is normalized to 5.1. More than six channels is downmixed
to 5.1. Stereo is preserved.

## Subtitles

| Format | Support |
|---|---|
| SRT, `mov_text` | Converted to WebVTT and cached |
| ASS, SSA | Converted to WebVTT; styling is lost |
| WebVTT | Served as-is |
| PGS, VobSub | Listed but not served |

## The playback decision

| Source | Result |
|---|---|
| MP4, H.264, AAC, 8-bit | Direct play |
| MP4, H.264, AC-3 or E-AC-3 | Direct play on Chrome, Edge, and Safari; HLS on Firefox |
| MP4, AV1, AAC | Direct play in modern browsers |
| MP4, HEVC, 8-bit | Direct play on Safari and some platforms; HLS elsewhere |
| WebM, AV1 or VP9, Opus | Direct play |
| MKV, H.264, AAC or MP3 | Remux |
| MKV, HEVC, AAC, 8-bit | Remux where HEVC is playable |
| MKV, VP9, Opus | Remux |
| FLV, H.264, AAC | Remux |
| MKV, H.264 or HEVC, AC-3 or E-AC-3 | HLS, with optional audio passthrough |
| AVI, MPEG-4 | HLS with software decode |
| Any container, 10-bit video | HLS |
| MKV, DTS, TrueHD, or Vorbis | HLS with AAC audio |

## Hardware

| Codec | Software | VAAPI | NVIDIA | QSV |
|---|---|---|---|---|
| H.264 | Yes | Yes | Yes | Yes |
| HEVC | Yes | Yes, including Main 10 | Yes | Yes |
| AV1 | Yes | Device dependent | Turing and newer | Device dependent |
| VP9 | Yes | Yes | Yes | Yes |
| MPEG-4 | Yes | No | Legacy only | No |
| MPEG-2, VC-1, WMV3, VP8 | Yes | Yes | Yes | Yes |

Encoding availability depends on the ffmpeg build and the host driver. The
Docker image includes VAAPI, NVENC, QSV, and V4L2-M2M encoders for H.264 and
HEVC, plus AV1 on hardware that supports it. Mariner probes each selected
mechanism at startup and falls back to software when the probe fails.

NVENC needs a host driver of 530.41.03 or newer. A lower driver disables every
NVENC codec, not only AV1.

## Output codecs

The HLS ladder defaults to H.264. `hls.output_video_codec` can be set to `hevc`
or `av1` on hardware that can encode it. Each codec is probed at startup, and a
device that cannot encode the selected codec falls back to the H.264 ladder.

The download path uses the same encoder choice and falls back per codec.

## Not supported

- Bitmap subtitle OCR or burn-in.
- HDR tone mapping.
- VP8 or VP9 encoding. These formats can be played, not produced.
- ProRes, DNxHD, and other editing codecs. They fall through to software
  transcode or fail.
- Audio-only transcoding. The HLS ladder is built for video, and music playback
  is file-based.
- Dolby Vision dynamic metadata. The file is treated as HDR10 or transcoded
  without tone mapping.

## Related

- [Playback and streaming](/features/playback)
- [Subtitles](/features/subtitles)
- [Hardware transcoding](/guide/docker#hardware-transcoding)
