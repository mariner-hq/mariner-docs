# Roadmap

Mariner is built in five lanes. A lane is a direction, not a release date.
Shipped work stays in the story instead of being re-listed as upcoming.

## Table stakes

**Goal:** Mariner should never lose a basic comparison with the established
media servers.

**Shipped:** scanning and metadata, direct play, remux, software and hardware
transcoding, subtitles, adaptive HLS, trickplay, downloads, resume, smart
playlists, skip intro and credits, backup and restore, scheduled jobs, guided
provider setup, TVmaze fallback, scheduled metadata and artwork refresh, a
one-click setup flow, watch stats, duplicate review, onboarding, and themes.

**Next:** multi-language UI with locale detection, a Plex, Jellyfin, and Emby
import wizard, bulk metadata editing, per-profile audio track choice and
memory, a custom home row builder, a configurable continue-watching floor, a
WebM remux target, next and previous episode controls, an episode list in the
player, and mark-watched.

## Trust and transparency

**Goal:** show what the server is doing instead of hiding behind a spinner.

**Shipped:** open-source licensing, public API documentation, technical info
with real codec and profile data, an honest memory audit, transcode reasons,
metadata match confidence, and provider attribution.

**Next:** a live transcode dashboard, two-factor authentication, and
notifications.

## Together

**Goal:** watching together should be easy without sharing files across
accounts.

**Shipped:** accounts, roles, parental controls, remote access, time-limited
guest links, server-authoritative watch parties, a zero-setup guest page, and
the one-button server invite.

**Next:** household presence, a kid-safe policy, screen-time limits, device
pairing, handoff, casting, and richer client device management.

## Local intelligence

**Goal:** features that run on the household's own data, on the household's own
hardware, with nothing to sell.

**Shipped:** nothing yet.

**Next:** autoplay decisions with a stated reason, a personal archive for home
video, a weekly digest, on-device bitmap subtitle OCR, find-my-movie, a
pre-resume summary, and recommendation work.

## Platform maturity

**Goal:** the long investments that separate a project from a server you trust
with years of media.

**Shipped:** the provider gateway, hot provider configuration, Docker and
single-binary packaging, webhooks and the activity feed, the HLS session lifecycle, the browse query engine, full
text search, metadata editing, duplicate review, device management, the job
queue, the downloads overhaul, and user profiles.

**Next:** HDR tone mapping, a plugin SDK, managed profiles and access schedules,
per-library metadata language, alternate-title search, subtitle provider
verification, live library watching, ASS subtitle burn-in, local media assets,
music depth, notifications, power profiles, AirPlay, live TV and DVR, deeper
backup and restore, hardware probe recovery, and native clients.

## How to follow along

- Releases and notes: [github.com/mariner-hq/mariner/releases](https://github.com/mariner-hq/mariner/releases)
- Source and issues: [github.com/mariner-hq/mariner](https://github.com/mariner-hq/mariner)
- The changelog ships with the repository.
