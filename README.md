<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/public/logo.svg">
    <img src="docs/public/logo-light.svg" width="96" alt="Port Light, the Mariner lighthouse">
  </picture>
</p>
<h1 align="center">Mariner documentation</h1>

The best test of these guides is a first movie night. Start with one folder and one film. Once it plays, invite someone to [watch with you](docs/features/watch-together.md).

## Pick up where you are

- **First install:** [Docker](docs/guide/quick-start.md) or [Linux binary](docs/guide/binary.md), then [add your library](docs/guide/libraries.md).
- **Already running Mariner:** [Server v0.4.0 changes](docs/guide/release.md) · [Backups](docs/guide/backups.md) · [Troubleshooting](docs/guide/troubleshooting.md).
- **On your phone:** [Connect the iPhone v1 release candidate](docs/guide/iphone.md) · [Remote access](docs/guide/remote-access.md).
- **Building a client:** [API overview](docs/reference/api.md) · [OpenAPI](docs/public/openapi/spec.json) · [Events](docs/reference/events.md).

[All guides](docs/guide) · [Features](docs/features) · [Reference](docs/reference) · [Roadmap](docs/roadmap.md) · [Server](https://github.com/mariner-hq/mariner)

## Edit the docs

Run `pnpm install --frozen-lockfile` and `pnpm docs:dev` for a local VitePress preview. Check links with `pnpm docs:build` and inspect the result with `pnpm docs:preview`.

Run `pnpm docs:sync-api` with the server checked out at `../mariner-server`, or pass the path to its `openapi/spec.json`. The [interactive reference](docs/public/api.html) loads the synced document and a local copy of [Scalar](https://github.com/scalar/scalar).
