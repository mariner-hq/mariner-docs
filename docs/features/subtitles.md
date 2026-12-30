# Subtitles

On Samsung and LG TVs, see [choosing and previewing subtitles](../guide/smart-tv.md#subtitles).

Mariner finds subtitles inside your files and beside them, converts text
formats to WebVTT, and can search public providers when a track is missing.

## Where tracks come from

| Source | How it is found |
|---|---|
| Embedded | ffprobe reports the subtitle streams, their language, title, forced and default flags, and hearing-impaired disposition |
| Sidecar | A file next to the media file with the same stem, for example `Movie.en.srt` or `Movie.en.forced.srt` |
| Provider | Downloaded by a user from an enabled subtitle provider |

Sidecar language detection is best effort. A recognized ISO 639-1 or 639-2
suffix sets the language; anything else is stored as unknown rather than
guessed.

The subtitle list for an item is available at:

```
GET /api/v1/items/{id}/subtitles
```

Each track includes `servable`, so a client does not have to infer playability
from the format.

## Formats

| Format | Served as | Notes |
|---|---|---|
| SRT and `mov_text` | WebVTT | Converted once, then cached |
| ASS and SSA | WebVTT | Styling is lossy |
| WebVTT | WebVTT | Served as-is |
| Embedded PGS and DVD (VobSub) | Burn-in | Requires video encoding |

Select an eligible bitmap track to burn the subtitle images into the video.
Mariner overlays the images on the CPU and can still encode with the GPU.
Burn-in works for adaptive streams, guest playback, watch parties and prepared
downloads. A watch party shares the same burned-in track. For adjustable text,
choose a text track instead.

## Conversion and caching

Text tracks are converted to WebVTT with a single ffmpeg pass and cached under
`subtitle.cache_dir`. Embedded tracks are pre-extracted in the background after
probing when `[subtitles] pre_extract` is true, which is the default. The first
request for a large track is then a cache read instead of a multi-second
conversion.

The cache is never written into the media directory. Sidecar files stay where
they are.

## Provider search and download

Provider search is off by default. Enable a provider and set its key under
`[subtitles.download]`:

```toml
[subtitles.download]
languages = ["en", "fr"]

[subtitles.download.opensubtitles]
enabled = true
api_key = "..."

[subtitles.download.subdl]
enabled = true
api_key = "..."
```

| Provider | Key | Notes |
|---|---|---|
| OpenSubtitles | Required | Download counts, uploader, FPS, SDH and forced flags |
| SubDL | Required | Free keys allow 2,000 requests per day; fewer metadata fields |
| Podnapisi | Keyless | Disabled and not built; unverified against the live service |

When more than one provider is enabled, a search queries them concurrently and
returns the union, deduplicated and ranked by download count. Downloads go to
the provider that supplied the candidate.

Episode searches use the show title, year, provider ids, season, and episode
number. Searching by the episode title alone is not useful to providers and is
not done.

Downloaded tracks can be deleted:

```
DELETE /api/v1/items/{id}/subtitles/{track_id}
```

Embedded and sidecar tracks cannot be deleted this way. They are owned by the
probe and scanner.

## Player behaviour

The player renders tracks as native WebVTT overlays and lets the viewer pick a
track from the settings panel. Profile preferences choose the initial track:

| Preference | Default | Effect |
|---|---|---|
| `subtitles.default_mode` | `always` | `off`, `always`, or `foreign_audio` |
| `subtitles.preferred_language` | empty | ISO 639-1 language |
| `subtitles.prefer_forced` | `false` | Prefer forced tracks |

The player selects the track client-side from the available list. If no track
matches, no subtitle is shown.

## Safety

- Provider download links are fetched only over HTTP or HTTPS, with redirects
  and proxies disabled.
- Private, loopback, link-local, and CGNAT addresses are rejected.
- Payloads are capped at 10 MiB and the format is sniffed server-side.
- Downloads are deduplicated per item and provider file, and one item is
  capped at 25 provider tracks.
- API keys are never logged, and provider errors have their URLs stripped
  before logging.

API keys are stored in the server database when set through the admin UI.
Restrict access to the data directory and its backups.

## Limits

- No bitmap OCR. The subtitle images cannot become editable text.
- ASS styling is not preserved through WebVTT conversion.
- There is no automatic download. A user searches and picks a track.
- Provider search results are not ranked by language preference.
- Subtitle provider verification is manual. Podnapisi remains disabled until
  it has been checked against the live service.

## Related

- [Configuration reference](../reference/configuration.md#subtitles)
- [Playback and streaming](./playback.md)
- [Users and profiles](./users.md)
