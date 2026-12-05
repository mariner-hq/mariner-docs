---
layout: home

hero:
  name: Mariner
  text: Your media. Your server. Your rules.
  tagline: A self-hosted media server for movies, TV, and music. Point it at your folders. It scans, matches metadata, and streams to every screen in the house, with no vendor login and no subscription.
  image:
    src: /logo-mark.svg
    alt: Mariner
  actions:
    - theme: brand
      text: Get started
      link: /guide/introduction
    - theme: alt
      text: Feature guides
      link: /features/playback

features:
  - title: Direct play first
    details: Mariner serves the original file whenever the player can take it. Remux and HLS are fallbacks that keep their cost visible, not the default.
  - title: Real transcoding when needed
    details: Software and hardware encoding through VAAPI, QSV, and NVENC, with an adaptive HLS ladder, subtitle tracks, and seek previews.
  - title: Built for a household
    details: Separate profiles, parental controls, screen-time aware personas, guest links, and watch parties that never share files between accounts.
  - title: Yours to run
    details: Docker or a single binary. SQLite, no external services, and no telemetry by default. The library stays on your disk.
  - title: A documented API
    details: A REST API with an interactive reference, server-sent events, and an OpenAPI 3.1 document you can generate clients from.
  - title: Open source
    details: MIT and Apache-2.0. No paid tier holding features back, and a roadmap written in public.
---

## Start here

- **[Quick start](/guide/quick-start)** gets a server running with Docker in a few minutes.
- **[Install](/guide/docker)** covers Docker and the single binary in detail.
- **[Features](/features/playback)** explains playback, subtitles, downloads, users, sharing, and more.
- **[API reference](/reference/api)** is the full interactive endpoint catalogue.
- **[Remote access](/guide/remote-access)** covers reverse proxies, Cloudflare Tunnel, and secure cookies.
- **[Roadmap](/roadmap)** shows what is next and what is already shipped.
