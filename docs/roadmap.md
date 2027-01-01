# Roadmap

[Server v0.5.0](./guide/release.md) is available. The [iPhone app](./guide/iphone.md)
is a v1 release candidate. Mac and Apple TV clients are planned. The items below
are priorities, not release dates.

[Samsung Tizen and LG webOS clients](./guide/smart-tv.md) are in development preview.

## Table stakes

**Goal:** get from a folder of media to a film playing on your screen.

**Shipped:** scanning and metadata, direct play, remux, software and hardware
transcoding, subtitles, adaptive HLS, trickplay, downloads, resume, smart
playlists, skip intro and credits, backup and restore, scheduled jobs, guided
provider setup, TVmaze fallback, scheduled metadata and artwork refresh, a
one-click setup flow, watch stats, duplicate review, onboarding, palette themes, and a six-language web interface.

**Next:** a library import wizard, bulk metadata editing, per-profile audio track choice and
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
queue, downloads, user profiles, HDR tone mapping, bitmap subtitle burn-in,
per-library metadata language, alternate-title search and bearer authentication.

**Next:** a plugin SDK, managed profiles and access schedules,
subtitle provider
verification, live library watching, ASS subtitle burn-in, local media assets,
music depth, notifications, power profiles, live TV and DVR, deeper
backup and restore, and hardware probe recovery.

## How to follow along

- Releases and notes: [github.com/mariner-hq/mariner/releases](https://github.com/mariner-hq/mariner/releases)
- Source and issues: [github.com/mariner-hq/mariner](https://github.com/mariner-hq/mariner)
- The changelog ships with the repository.
