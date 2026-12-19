# Libraries and scanning

A library is a directory tree plus a type. Mariner supports three types:
`movie`, `tv`, and `music`. The type decides how filenames are parsed, which
metadata providers are used, and how the library is laid out in the client.

## Naming

Mariner parses filenames before it calls any provider. It strips release
groups, quality tokens, codecs, and source tags, then searches for the title
and year.

### Movies

```
Movies/
  Inception (2010)/Inception (2010).mkv
  Arrival.2016.1080p.BluRay.x264.mkv
  The.Matrix.1999.2160p.HDR.mkv
```

The parser accepts a year in parentheses or as a standalone token, and it reads
quality tokens such as `1080p`, `BluRay`, `WEB-DL`, `x265`, `HDR`, and `10bit`
without treating them as part of the title.

### TV

```
TV/
  Severance (2022)/
    Season 01/
      Severance S01E01.mkv
      Severance S01E02.mkv
  The Bear/
    Season 02/
      02x05.mkv
```

`S01E02`, `s01e02`, and `2x05` are all understood. A season folder is
optional. When the filename has no show title, the parent directory supplies
it.

### Music

```
Music/
  Artist Name/
    Album Name/
      01 Track Title.flac
      02 Another Track.mp3
```

Artist, album, and track number are read from the directory structure and the
filename.

### Local metadata

An NFO file beside the media file takes priority over network providers. NFO
import is the zero-network path and is useful for libraries that are already
curated. Mariner also writes NFO files when you export metadata.

## Creating a library

Use **Admin → Libraries → Add library**, the setup wizard, or the API:

```bash
curl -fsS -b mariner.cookies \
  -H 'content-type: application/json' \
  -d '{"name":"Movies","type":"movie","path":"/media/movies"}' \
  http://127.0.0.1:7797/api/v1/libraries
```

Requirements:

- The name is unique.
- The path must exist and be a directory readable by the server user.
- In Docker, the path is the container path, not the host path.

`GET /api/v1/libraries/detect-folders` lists candidate folders with a guessed
type, total size, and file count. The setup wizard uses it.

## Library languages

Set the content language for the media itself and the metadata language for
translated titles and descriptions. For example, a Japanese film library can
show French descriptions. Availability depends on the provider. Search also
checks alternate titles and transliterations. The interface language is a
separate [profile preference](../features/users.md).

## What a scan does

Scanning discovers files first. Probe and metadata jobs can finish after the
scan itself. You can cancel a running scan. Check Media health for conflicting
episode numbers and gaps in episode metadata.

1. **Walk.** New, changed, and missing files are identified. Unchanged files
   keep their rows.
2. **Probe.** ffprobe records codecs, container, resolution, bit depth, HDR
   metadata, audio channels, subtitle tracks, and chapters. Probe data drives
   the playback decision, so this phase matters more than it looks.
3. **Enrich.** The provider gateway matches each item, writes metadata and
   artwork URLs, and records a match confidence. A failed match lands in
   **Admin → Media health → Needs review**, where you can search a provider manually.
4. **Previews and markers.** Trickplay sprites and intro/credits markers are
   generated on demand rather than during the scan, so a first scan is not
   slowed down by sprite generation.

A scan is incremental. A second scan reuses probe data and metadata for files
whose path, size, and modification time have not changed.

## Missing files

When a file disappears, Mariner marks the item missing instead of deleting its
row. Missing items leave Continue Watching and Up Next. When Mariner matches
a moved or renamed file, it reconnects the original row. That preserves watch state and metadata if the file comes back. Missing
items are listed in **Admin → Media health**, and playback returns `404` until the
file is restored or the item is removed.

Deleting a library removes its rows and caches. Deletion does not touch the
files on disk.

## Schedules

Every library can have a scan schedule. Schedules live in **Admin → Tasks** as
`scheduled_task` rows and are also editable from the library page.

- The minimum interval is 15 minutes.
- A schedule can be enabled, disabled, and run immediately.
- Run history shows the last attempts and any failure.
- A running scan is single-flight per library. A scheduled start during a
  running scan is skipped, not queued.

## Duplicates

**Admin → Duplicates** groups items by provider identity first, then by size
and duration for unenriched files. One **Resolve** action either keeps
everything or removes the selected members. Removing a duplicate deletes its
database row and caches; the file stays on disk, and a later scan re-imports
it. Resolutions are persisted so a reviewed group does not come back.

## Music libraries

Music uses MusicBrainz and the iTunes Search API, both keyless. Artwork comes
from the provider URL and is cached locally. Playback is file-based and does
not use the video HLS ladder. Audio-only edge cases have had less validation
than video, so report anything that does not play.

## Related

- [Metadata providers](../reference/metadata.md)
- [Supported media](../reference/media.md)
- [Trickplay previews](../features/trickplay.md)
- [Intro and credits markers](../features/markers.md)
