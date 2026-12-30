# What's new in Mariner v0.5.0

Already running Mariner? [Back up your database](./backups.md) and save a copy of your configuration before
upgrading. Follow the [Docker upgrade steps](./docker.md#upgrading) or
install the [Linux or macOS binary](./binary.md). Migrations run at startup.
Check `/api/v1/health/ready` and play a familiar title after the upgrade.

## For viewers

- **[Playback](../features/playback.md)** keeps progress in sync across devices.
  Resetting progress preserves your lifetime play count. Finishing a rewatch adds a play.
- **Recommendations** show related movies and series across libraries you can
  access. Different editions of a film share one spot.
- **[Watch parties](../features/watch-together.md)** retry missed room updates
  after reconnecting. If the retries fail, you can retry manually while watching.
- **[Downloads](../features/downloads.md)** can resume after a server restart
  on clients that renew authorization and verify that the file is unchanged.

## For server owners

- [Replacing a metadata match](../features/admin.md) clears old provider
  details and preserves local edits, favorites and playback history.
- Monthly play totals reconstructed from older history are approximate.
- Docker’s `latest` tag follows stable releases. Pin `0.5.0` to choose when to upgrade.
- The [release page](https://github.com/mariner-hq/mariner/releases/tag/v0.5.0)
  includes six standalone builds, checksums, signatures and a software bill of materials.
