<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/public/logo.svg">
    <img src="docs/public/logo-light.svg" width="96" alt="Port Light, the Mariner lighthouse">
  </picture>
</p>
<h1 align="center">Mariner Documentation</h1>

<p align="center"><strong>Your media. Your server. Your rules, forever.</strong></p>
<p align="center"><a href="https://github.com/mariner-hq">Mariner</a> · <a href="https://github.com/mariner-hq/mariner-docs">Documentation</a> · <a href="https://github.com/mariner-hq/mariner/releases">Releases</a> · <a href="https://github.com/mariner-hq/mariner-docs/blob/main/docs/roadmap.md">Roadmap</a></p>

Everything you need to install, configure and use Mariner, from your first library to running a server for an entire household.

**Current documentation:** Server v0.5.0 · iPhone v1 RC

## Where would you like to start?

| | |
|---|---|
| **I'm new to Mariner** | [Introduction](docs/guide/introduction.md) · [Quick start](docs/guide/quick-start.md) · [First run](docs/guide/first-run.md) |
| **I'm setting up a server** | [Docker](docs/guide/docker.md) · [Standalone binary](docs/guide/binary.md) · [Configuration](docs/guide/configuration.md) |
| **I'm organising my library** | [Libraries](docs/guide/libraries.md) · [Metadata](docs/reference/metadata.md) · [Supported media](docs/reference/media.md) |
| **I want to watch** | [Playback](docs/features/playback.md) · [iPhone](docs/guide/iphone.md) · [Samsung and LG TVs](docs/guide/smart-tv.md) · [Downloads](docs/features/downloads.md) · [Watch together](docs/features/watch-together.md) |
| **I'm maintaining a server** | [Remote access](docs/guide/remote-access.md) · [Backups](docs/guide/backups.md) · [Troubleshooting](docs/guide/troubleshooting.md) |
| **I'm building something** | [API reference](docs/reference/api.md) · [OpenAPI](docs/public/openapi/spec.json) · [Realtime events](docs/reference/events.md) |

[What's new](docs/guide/release.md) · [Mariner Server](https://github.com/mariner-hq/mariner) · [Apple clients](https://github.com/mariner-hq/mariner-apple-clients)

## Working on the documentation

The documentation site is built with [VitePress](https://vitepress.dev).

```sh
pnpm install --frozen-lockfile
pnpm docs:dev
```

Build and preview the production site:

```sh
pnpm docs:build
pnpm docs:preview
```

The API reference is generated from the server's OpenAPI specification. Run `pnpm docs:sync-api` to refresh it from a neighbouring server checkout.

## Help us improve it

If a guide leaves you wondering what to do next, that's a documentation problem worth fixing. Corrections, clearer explanations and contributions from first-time users are especially welcome. [How to contribute](CONTRIBUTING.md)

---

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/public/logo.svg">
    <img src="docs/public/logo-light.svg" width="40" alt="">
  </picture>
</p>
<p align="center"><strong>Built by one Mariner, for the rest of us.</strong></p>
<p align="center"><a href="https://github.com/mariner-hq#behind-the-lighthouse">Behind the Lighthouse</a> · <a href="https://github.com/mariner-hq/.github/blob/main/CONTRIBUTING.md">Contribute</a> · <a href="https://github.com/sponsors/mariner-hq">Support Mariner</a> · <a href="https://github.com/mariner-hq/.github/blob/main/SECURITY.md">Security</a></p>
