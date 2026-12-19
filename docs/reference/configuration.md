# Configuration reference

Every setting can be set in `mariner.toml` or with an environment variable.
The environment variable is derived from the section and field:

```
MARINER_<SECTION>__<FIELD>
```

Nested sections add another `__`. For example, `[hardware.encoding] device`
becomes `MARINER_HARDWARE__ENCODING__DEVICE`.

The canonical example is
[`mariner.toml.example`](https://github.com/mariner-hq/mariner/blob/main/mariner.toml.example).
This page lists the fields and defaults you are most likely to change.

::: tip Wide tables
Drag the divider between two column headings to rebalance widths. The table
stays inside the content column.
:::

## Precedence

Built-in defaults, then `mariner.toml`, then environment variables, then
admin settings saved in the database. The admin UI shows the effective value and
its source.

## Top level

Top-level keys must appear before the first `[section]` header.

| Field | Default | Env | Meaning |
|---|---|---|---|
| `libraries` | empty | `MARINER_LIBRARIES` | Library roots, semicolon-separated in the env var |
| `log_level` | `info` | `MARINER_LOG_LEVEL` | `trace`, `debug`, `info`, `warn`, `error` |

## Server

| Field | Default | Env | Meaning |
|---|---|---|---|
| `default_language` | `en` | `MARINER_SERVER__DEFAULT_LANGUAGE` | Interface fallback after profile and browser language |
| `bind_address` | `127.0.0.1` | `MARINER_SERVER__BIND_ADDRESS` | Address to listen on. Use `0.0.0.0` for Docker or remote access |
| `port` | `7797` | `MARINER_SERVER__PORT` | HTTP port |
| `name` | `Mariner` | `MARINER_SERVER__NAME` | Display name |
| `tls_cert_path` | none | `MARINER_SERVER__TLS_CERT_PATH` | Reserved. Direct TLS is not implemented; setting it fails startup |
| `tls_key_path` | none | `MARINER_SERVER__TLS_KEY_PATH` | Reserved |
| `trusted_proxies` | empty | `MARINER_SERVER__TRUSTED_PROXIES` | Proxy IPs whose forwarded headers are trusted, comma-separated |
| `public_url` | none | `MARINER_SERVER__PUBLIC_URL` | External base URL for absolute links and OIDC |

## Database

| Field | Default | Env | Meaning |
|---|---|---|---|
| `path` | `./data/mariner.db` | `MARINER_DATABASE__PATH` | Main SQLite file |
| `events_path` | `./data/events.db` | `MARINER_DATABASE__EVENTS_PATH` | Activity and event database |
| `backups_dir` | `./data/backups` | `MARINER_DATABASE__BACKUPS_DIR` | Backup directory |
| `max_connections` | `4` | `MARINER_DATABASE__MAX_CONNECTIONS` | Read pool size; writes use one writer |
| `events_max_connections` | `2` | `MARINER_DATABASE__EVENTS_MAX_CONNECTIONS` | Event database pool |
| `idle_timeout_seconds` | `90` | `MARINER_DATABASE__IDLE_TIMEOUT_SECONDS` | Close idle connections |
| `acquire_timeout_seconds` | `5` | `MARINER_DATABASE__ACQUIRE_TIMEOUT_SECONDS` | Fail fast instead of queuing |

## Logging

| Field | Default | Env | Meaning |
|---|---|---|---|
| `format` | `text` | `MARINER_LOGGING__FORMAT` | `text` or `json` |
| `file` | none | `MARINER_LOGGING__FILE` | Also write a daily-rotated log file |

## Telemetry

Requires a binary built with the `telemetry` feature.

| Field | Default | Env | Meaning |
|---|---|---|---|
| `enabled` | `false` | `MARINER_TELEMETRY__ENABLED` | Master switch |
| `otlp_endpoint` | `http://127.0.0.1:4318/v1/traces` | `MARINER_TELEMETRY__OTLP_ENDPOINT` | OTLP/HTTP traces endpoint |
| `service_name` | `mariner` | `MARINER_TELEMETRY__SERVICE_NAME` | OpenTelemetry service name |
| `sample_ratio` | `1.0` | `MARINER_TELEMETRY__SAMPLE_RATIO` | Fraction of root traces to sample |

## Providers

Providers are configured per library type:

```toml
[providers.tvmaze]
enabled = false

[providers.movie]
match_providers = [{ name = "tmdb", key = "..." }, { name = "tvdb" }]
field_enrichers = [{ name = "wikipedia" }]

[providers.tv]
match_providers = [{ name = "tvdb", key = "..." }, { name = "tmdb" }]
field_enrichers = [{ name = "wikipedia" }]

[providers.music]
match_providers = [{ name = "musicbrainz" }, { name = "itunes" }]
field_enrichers = [{ name = "wikipedia" }]
```

`match_providers` are tried in order. The first confident match wins, and the
next provider is tried on a miss or an empty result. A `429` rate limit cools
that provider down for about 60 seconds and falls through instead of aborting
the resolve; a provider error or invalid credentials still aborts it.
`field_enrichers` always run and merge fields.

| Field | Default | Meaning |
|---|---|---|
| `providers.tvmaze.enabled` | `false` | Opt-in keyless TV-only fallback, always appended last to the TV chain and never to the movie chain |

TMDb expects an API Read Access Token (v4 Bearer token); TVDb expects a v4
project API key; a TVDb subscriber PIN is not supported yet. Provider keys can
also be set with `MARINER_PROVIDERS__<NAME>__KEY`. Provider keys and enabled
toggles are hot and apply without a restart. Saving a key validates it first:
a rejected key returns `422` and is not stored, while a transient validation
failure stores the key and logs a warning for retry. Keys are write-only: the
API never returns them, the UI reports only whether one is set, and logs and
events redact them.

## Subtitles

| Field | Default | Env | Meaning |
|---|---|---|---|
| `cache_dir` | `./data/subtitles` | `MARINER_SUBTITLES__CACHE_DIR` | Converted WebVTT cache |
| `pre_extract` | `true` | `MARINER_SUBTITLES__PRE_EXTRACT` | Convert embedded text tracks in the background |

### Subtitle download

| Field | Default | Env | Meaning |
|---|---|---|---|
| `languages` | empty | `MARINER_SUBTITLES__DOWNLOAD__LANGUAGES` | Preferred ISO 639-1 languages |
| `opensubtitles.enabled` | `false` | `MARINER_SUBTITLES__DOWNLOAD__ENABLED` | OpenSubtitles provider |
| `opensubtitles.api_key` | empty | `MARINER_SUBTITLES__DOWNLOAD__API_KEY` | OpenSubtitles key |
| `opensubtitles.base_url` | provider default | `MARINER_SUBTITLES__DOWNLOAD__BASE_URL` | Base URL override |
| `subdl.enabled` | `false` | `MARINER_SUBTITLES__DOWNLOAD__SUBDL__ENABLED` | SubDL provider |
| `subdl.api_key` | empty | `MARINER_SUBTITLES__DOWNLOAD__SUBDL__API_KEY` | SubDL key |
| `subdl.base_url` | provider default | `MARINER_SUBTITLES__DOWNLOAD__SUBDL__BASE_URL` | Base URL override |

## Streaming

Set these values under `[streaming]` and restart the server.

| Key | Default | Environment variable | Purpose |
|---|---|---|---|
| `acquire_timeout_seconds` | `15` | `MARINER_STREAMING__ACQUIRE_TIMEOUT_SECONDS` | Wait for a slot before returning 503 (1 to 60 seconds) |
| `startup_timeout_seconds` | `10` | `MARINER_STREAMING__STARTUP_TIMEOUT_SECONDS` | Wait for the playlist or first output byte (1 to 60 seconds) |
| `producer_stall_timeout_seconds` | `300` | `MARINER_STREAMING__PRODUCER_STALL_TIMEOUT_SECONDS` | Stop jobs with neither output nor CPU progress (30 to 3600 seconds) |
| `direct_transcode_max_concurrent` | `2` | `MARINER_STREAMING__DIRECT_TRANSCODE_MAX_CONCURRENT` | Direct HTTP transcodes only (1 to 64) |
| `tonemap_enabled` | `true` | `MARINER_STREAMING__TONEMAP_ENABLED` | Tone-map HDR to SDR by default. Disabling also turns off HDR output options. |

## HLS

| Field | Default | Env | Meaning |
|---|---|---|---|
| `cache_dir` | `./data/hls` | `MARINER_HLS__CACHE_DIR` | Segment and playlist cache |
| `segment_ttl_seconds` | `3600` | `MARINER_HLS__SEGMENT_TTL_SECONDS` | Idle session lifetime |
| `pause_grace_seconds` | `20` | `MARINER_HLS__PAUSE_GRACE_SECONDS` | Suspend a paused transcode after this |
| `teardown_grace_seconds` | `180` | `MARINER_HLS__TEARDOWN_GRACE_SECONDS` | Kill an abandoned session after this |
| `lookahead_limit_seconds` | `0` | `MARINER_HLS__LOOKAHEAD_LIMIT_SECONDS` | Lead over the slowest reader, 0 disables pacing, otherwise at least 60 |
| `seek_back_grace_seconds` | `0` | `MARINER_HLS__SEEK_BACK_GRACE_SECONDS` | History behind the slowest reader, 0 or at least 60 |
| `max_session_bytes` | `0` | `MARINER_HLS__MAX_SESSION_BYTES` | Per-session disk budget, 0 disables eviction by this limit |
| `max_cache_bytes` | `0` | `MARINER_HLS__MAX_CACHE_BYTES` | Total HLS disk budget, 0 disables global eviction |
| `hdr_output_video_codec` | `auto` | `MARINER_HLS__HDR_OUTPUT_VIDEO_CODEC` | Hardware HDR: `auto`, `hevc`, `av1` or `off`. Restart after changing. |
| `full_gpu_ladder` | `true` | `MARINER_HLS__FULL_GPU_LADDER` | Keep decode and scale on the GPU on VAAPI |
| `max_concurrent_sessions` | `1` | `MARINER_HLS__MAX_CONCURRENT_SESSIONS` | Global HLS transcode cap |
| `max_sessions_per_user` | `1` | `MARINER_HLS__MAX_SESSIONS_PER_USER` | Per-account cap |
| `audio_passthrough_codecs` | empty | `MARINER_HLS__AUDIO_PASSTHROUGH_CODECS` | Copy AC-3 or E-AC-3 instead of re-encoding |
| `output_video_codec` | `h264` | `MARINER_HLS__OUTPUT_VIDEO_CODEC` | `h264`, `hevc`, or `av1` where hardware supports it |

## Remux

| Field | Default | Env | Meaning |
|---|---|---|---|
| `cache_dir` | `./data/remux` | `MARINER_REMUX__CACHE_DIR` | Fragmented MP4 cache |
| `max_concurrent` | `2` | `MARINER_REMUX__MAX_CONCURRENT` | Parallel remux jobs |
| `ttl_seconds` | `604800` | `MARINER_REMUX__TTL_SECONDS` | Cache lifetime, seven days |

## Downloads

| Field | Default | Env | Meaning |
|---|---|---|---|
| `cache_dir` | `./data/downloads` | `MARINER_DOWNLOADS__CACHE_DIR` | Prepared copy cache |
| `ttl_seconds` | `86400` | `MARINER_DOWNLOADS__TTL_SECONDS` | Ready copy lifetime |
| `max_concurrent` | `1` | `MARINER_DOWNLOADS__MAX_CONCURRENT` | Concurrent encodes |
| `max_in_flight_per_user` | `4` | `MARINER_DOWNLOADS__MAX_IN_FLIGHT_PER_USER` | Queued or preparing copies per account |
| `threads` | `0` | `MARINER_DOWNLOADS__THREADS` | ffmpeg threads, 0 for auto |
| `max_bytes_per_user` | `53687091200` | `MARINER_DOWNLOADS__MAX_BYTES_PER_USER` | Per-account byte cap, 50 GiB |
| `min_free_bytes` | `2147483648` | `MARINER_DOWNLOADS__MIN_FREE_BYTES` | Free-space floor, 2 GiB |
| `max_cache_bytes` | `107374182400` | `MARINER_DOWNLOADS__MAX_CACHE_BYTES` | Global cache budget, 100 GiB |

## Images

| Field | Default | Env | Meaning |
|---|---|---|---|
| `cache_dir` | `./data/images` | `MARINER_IMAGES__CACHE_DIR` | Artwork cache |
| `enabled` | `true` | `MARINER_IMAGES__ENABLED` | When false, artwork URLs stay hotlinked |
| `max_concurrent_downloads` | `8` | `MARINER_IMAGES__MAX_CONCURRENT_DOWNLOADS` | Concurrent origin fetches |
| `max_cache_mb` | `2048` | `MARINER_IMAGES__MAX_CACHE_MB` | Cache size budget |
| `prefetch` | `true` | `MARINER_IMAGES__PREFETCH` | Fetch poster and backdrop after enrichment |

## Trickplay

| Field | Default | Env | Meaning |
|---|---|---|---|
| `cache_dir` | `./data/trickplay` | `MARINER_TRICKPLAY__CACHE_DIR` | Sprite cache |
| `interval_seconds` | `10` | `MARINER_TRICKPLAY__INTERVAL_SECONDS` | Seconds between frames |
| `thumb_width` | `320` | `MARINER_TRICKPLAY__THUMB_WIDTH` | Tile width |
| `thumb_height` | `180` | `MARINER_TRICKPLAY__THUMB_HEIGHT` | Tile height |
| `tile_columns` | `10` | `MARINER_TRICKPLAY__TILE_COLUMNS` | Tiles per row |
| `jpeg_quality` | `3` | `MARINER_TRICKPLAY__JPEG_QUALITY` | 2 (best) to 31 (worst) |
| `max_concurrent` | `2` | `MARINER_TRICKPLAY__MAX_CONCURRENT` | Parallel jobs |
| `ffmpeg_threads` | `0` | `MARINER_TRICKPLAY__FFMPEG_THREADS` | 0 for auto |
| `filter_threads` | `0` | `MARINER_TRICKPLAY__FILTER_THREADS` | 0 for auto |
| `enabled` | `true` | `MARINER_TRICKPLAY__ENABLED` | Global toggle |
| `hwaccel_time_budget_secs` | `60` | `MARINER_TRICKPLAY__HWACCEL_TIME_BUDGET_SECS` | Degrade to software past this |
| `hwaccel_recovery_grace_secs` | `900` | `MARINER_TRICKPLAY__HWACCEL_RECOVERY_GRACE_SECS` | Re-probe hardware after this |

## Markers

| Field | Default | Env | Meaning |
|---|---|---|---|
| `enabled` | `true` | `MARINER_MARKERS__ENABLED` | Global toggle |
| `auto_detect` | `true` | `MARINER_MARKERS__AUTO_DETECT` | Cross-episode audio analysis |
| `auto_detect_structural` | `true` | `MARINER_MARKERS__AUTO_DETECT_STRUCTURAL` | Per-episode black-frame analysis |
| `max_concurrent` | `2` | `MARINER_MARKERS__MAX_CONCURRENT` | Parallel analysis jobs |
| `intro_scan_window_seconds` | `600` | `MARINER_MARKERS__INTRO_SCAN_WINDOW_SECONDS` | Intro search window |
| `credits_scan_window_seconds` | `300` | `MARINER_MARKERS__CREDITS_SCAN_WINDOW_SECONDS` | Credits search window |
| `min_episodes_for_detection` | `3` | `MARINER_MARKERS__MIN_EPISODES_FOR_DETECTION` | Season minimum |
| `consensus_ratio` | `0.5` | `MARINER_MARKERS__CONSENSUS_RATIO` | Agreement required |
| `fingerprint_tolerance` | `12` | `MARINER_MARKERS__FINGERPRINT_TOLERANCE` | Audio match tolerance |
| `min_season_coverage` | `0.5` | `MARINER_MARKERS__MIN_SEASON_COVERAGE` | Season coverage required |
| `max_analysis_attempts` | `5` | `MARINER_MARKERS__MAX_ANALYSIS_ATTEMPTS` | Retry ceiling |
| `analysis_backoff_base_seconds` | `3600` | `MARINER_MARKERS__ANALYSIS_BACKOFF_BASE_SECONDS` | Backoff base |
| `structural_min_run_seconds` | `25` | `MARINER_MARKERS__STRUCTURAL_MIN_RUN_SECONDS` | Minimum black run |
| `structural_end_anchor_seconds` | `120` | `MARINER_MARKERS__STRUCTURAL_END_ANCHOR_SECONDS` | Distance from file end |
| `structural_scan_fps` | `1.0` | `MARINER_MARKERS__STRUCTURAL_SCAN_FPS` | Sampling rate |
| `structural_use_silence_hint` | `false` | `MARINER_MARKERS__STRUCTURAL_USE_SILENCE_HINT` | Narrow the search with silence |
| `blackdetect_pic_th` | `0.9` | `MARINER_MARKERS__BLACKDETECT_PIC_TH` | Black-frame ratio |
| `blackdetect_refine_pic_th` | `0.9` | `MARINER_MARKERS__BLACKDETECT_REFINE_PIC_TH` | Refinement ratio |
| `blackdetect_pix_th` | `0.1` | `MARINER_MARKERS__BLACKDETECT_PIX_TH` | Per-pixel threshold |

## Hardware

| Field | Default | Env | Meaning |
|---|---|---|---|
| `probe` | `true` | `MARINER_HARDWARE__PROBE` | Probe selected mechanisms at startup |
| `encoding.enabled` | `true` | `MARINER_HARDWARE__ENCODING__ENABLED` | Hardware encode |
| `encoding.device` | `none` | `MARINER_HARDWARE__ENCODING__DEVICE` | `none` for auto, or `nvenc:0`, `vaapi:0`, `qsv:0` |
| `decoding.enabled` | `true` | `MARINER_HARDWARE__DECODING__ENABLED` | Hardware decode |
| `decoding.device` | `none` | `MARINER_HARDWARE__DECODING__DEVICE` | `none` for auto, or a detected device id |

Hardware settings are read at startup. Changing them needs a restart.

## Enrichment

| Field | Default | Env | Meaning |
|---|---|---|---|
| `max_concurrent` | `1` | `MARINER_ENRICHMENT__MAX_CONCURRENT` | Items enriched in parallel |
| `per_item_timeout_seconds` | `120` | `MARINER_ENRICHMENT__PER_ITEM_TIMEOUT_SECONDS` | Provider timeout per item |
| `probe_max_concurrent` | `8` | `MARINER_ENRICHMENT__PROBE_MAX_CONCURRENT` | Parallel ffprobe processes |
| `probe_timeout_seconds` | `30` | `MARINER_ENRICHMENT__PROBE_TIMEOUT_SECONDS` | ffprobe timeout |
| `probe_enabled` | `true` | `MARINER_ENRICHMENT__PROBE_ENABLED` | Run technical probing |
| `metadata_language` | `en-US` | `MARINER_ENRICHMENT__METADATA_LANGUAGE` | BCP 47 language for provider calls |

`metadata_language` is read at startup; changing it needs a restart. Provider
keys and provider enabled toggles apply immediately without a restart.

## Metadata refresh

| Field | Default | Env | Meaning |
|---|---|---|---|
| `[metadata_refresh] enabled` | `true` | `MARINER_METADATA_REFRESH__ENABLED` | Master switch for the scheduled refresh task |
| `tmdb_max_age_days` | `150` | `MARINER_METADATA_REFRESH__TMDB_MAX_AGE_DAYS` | Refresh TMDb rows older than this many days; `0` disables, maximum `180` |
| `tvdb_max_age_days` | `0` | `MARINER_METADATA_REFRESH__TVDB_MAX_AGE_DAYS` | Refresh TVDb rows older than this many days; `0` disables |
| `tvmaze_max_age_days` | `0` | `MARINER_METADATA_REFRESH__TVMAZE_MAX_AGE_DAYS` | Refresh TVmaze rows older than this many days; `0` disables |
| `batch_size` | `100` | `MARINER_METADATA_REFRESH__BATCH_SIZE` | Rows fetched per database page, 1 to 1000 |

The refresh settings are read at startup from `mariner.toml` or the
environment and are never clamped. An out-of-range `tmdb_max_age_days` (above
`180`), a `batch_size` outside `1` to `1000`, a negative value, or a
non-numeric value is rejected: the server prints a config error and exits
instead of starting. The TVDb and TVmaze ages accept any non-negative day
count, and `0` disables a provider's refresh. The `metadata_refresh` task
schedule (seeded daily at 03:00 UTC) is edited on **Admin → Scheduled tasks**.
TMDb's API terms limit caching to six months, so `tmdb_max_age_days` is
bounded at 180. Cached artwork for a provider with a configured max age is
evicted past that age.

## Scheduler and jobs

| Field | Default | Env | Meaning |
|---|---|---|---|
| `[scheduler] max_concurrent_jobs` | `2` | `MARINER_SCHEDULER__MAX_CONCURRENT_JOBS` | Concurrent scheduled tasks, 1 to 8 |
| `[jobs] max_concurrent` | `8` | `MARINER_JOBS__MAX_CONCURRENT` | Concurrent on-demand jobs |

## Auth

| Field | Default | Env | Meaning |
|---|---|---|---|
| `session_expiry_hours` | `72` | `MARINER_AUTH__SESSION_EXPIRY_HOURS` | Session lifetime |

## Activity feed

| Field | Default | Env | Meaning |
|---|---|---|---|
| `retention_days` | `30` | `MARINER_ACTIVITY_FEED__RETENTION_DAYS` | Retention window, 1 to 365 |
| `max_rows` | `10000` | `MARINER_ACTIVITY_FEED__MAX_ROWS` | Row cap, 100 to 1,000,000 |

## OIDC

| Field | Default | Env | Meaning |
|---|---|---|---|
| `issuer_url` | none | `MARINER_OIDC__ISSUER_URL` | OIDC issuer. Enables the flow |
| `client_id` | none | `MARINER_OIDC__CLIENT_ID` | Required when the issuer is set |
| `client_secret` | none | `MARINER_OIDC__CLIENT_SECRET` | Client secret |
| `redirect_uri` | none | `MARINER_OIDC__REDIRECT_URI` | Callback URL |
| `auto_provision` | `false` | `MARINER_OIDC__AUTO_PROVISION` | Create users on first login |

## Related

- [Configuration](../guide/configuration.md): precedence and common settings.
- [Docker](../guide/docker.md): container environment.
- [Remote access](../guide/remote-access.md): trusted proxies and public URL.
