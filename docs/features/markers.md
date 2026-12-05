# Intro and credits markers

Mariner can show a **Skip Intro** or **Skip Credits** button when it knows
where the intro or credits are. It never guesses: the button exists only when
a marker exists.

## What the button does

- **Intro:** the button appears a few seconds before the intro and stays
  visible until the intro ends. Pressing it seeks to the end of the intro.
- **Credits:** the button appears 30 seconds before the credits and stays
  visible through them. Pressing it seeks to the end, one second before the
  file ends so the final frame still plays.

The button never auto-skips. It hides when the playhead leaves the marker, and
reappears if you seek back into it. The keyboard shortcut is `s`.

Only the player shows the button after the stream is ready. It does not appear
while a session is loading or buffering.

## Where markers come from

Mariner uses three layers, highest priority first:

| Source | How it is produced |
|---|---|
| Manual | An admin sets the marker explicitly |
| Detection | Cross-episode audio analysis and per-episode black-frame analysis |
| Embedded | Chapter titles in the file that clearly mean intro or credits |

A manual marker replaces the detected marker for that kind. Clearing it brings
the lower layer back.

### Embedded chapters

During probing, ffprobe reports chapter titles. Mariner classifies a chapter as
intro or credits only when the title is unambiguous. A chapter called
"Chapter 1" is not an intro.

### Detection

Detection is designed to be precise rather than eager:

- **Intro:** Mariner compares the audio of episodes in the same season. A
  recurring segment that appears in enough episodes becomes an intro marker.
  A musical sting that appears in a few episodes is not an intro.
- **Credits:** Mariner scans the end of each episode for a sustained black or
  near-black run. It prefers the run that ends nearest the file end, so a dark
  scene does not outvote the real credits.
- **Fusion:** when audio and black-frame evidence both exist, overlapping
  ranges are merged and otherwise the longer range wins.

A season needs at least three episodes for cross-episode analysis. The analysis
runs on demand when an item's markers are first requested, and can be started
manually for a library.

Detection is intentionally conservative. A season without a clear shared intro
gets no button, which is preferable to a button that skips the wrong scene.

## Chapters

Embedded chapters also power a **Chapters** tab in the player settings. The tab
lists every chapter in order, highlights the current one, and seeks when you
click. Chapter browsing and skip markers are independent: a chapter list does
not imply a skip button.

## Manual override

An admin can set a marker directly:

```
PUT /api/v1/items/{id}/markers
```

A manual marker survives re-analysis. Clearing it removes only the manual
layer. The web admin UI for editing markers is not part of the first release;
the API is available now.

## Configuration

Markers are on by default:

```toml
[markers]
enabled = true
auto_detect = true
auto_detect_structural = true
max_concurrent = 2
min_episodes_for_detection = 3
```

The full set of tuning values is in the
[configuration reference](/reference/configuration#markers). Most installations
should leave them alone.

Turning `auto_detect` off leaves only embedded chapters and manual markers.
Turning `enabled` off makes the markers endpoints return `503` and removes the
player feature.

## Status and limits

- Detection quality depends on the source. Heavily re-edited episodes, cold
  opens, and shows with no consistent intro may produce no marker.
- Analysis is per season. A single episode cannot be compared with anything.
- Marker analysis shares the job queue with probing and trickplay, so a busy
  first scan delays it.
- No marker is ever generated across shows or seasons.

## Related

- [Trickplay previews](/features/trickplay)
- [Playback and streaming](/features/playback)
- [Configuration reference](/reference/configuration#markers)
