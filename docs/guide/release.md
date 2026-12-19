# What's new in Mariner v0.4.0

Already running Mariner? [Back up your database](./backups.md) before
upgrading. Follow the [Docker upgrade steps](./docker.md#upgrading) or
install the [Linux binary](./binary.md). Migrations run at startup.
Check `/api/v1/health/ready` and play a familiar title after the upgrade.

## For viewers

- **Hearth** brings a new Home screen, palette themes and a guided tour.
  The web interface supports English, French, German, Arabic, Spanish and
  Portuguese. Arabic reads right to left. A profile choice takes priority
  over browser language, then the server default.
- **[HDR playback](../features/playback.md#hdr-and-sdr)** maps HDR video to SDR
  by default when transcoding. The player shows the delivered range.
- **[Bitmap subtitles](../features/subtitles.md)** let you watch a disc copy
  with its original subtitle artwork, including in watch parties.
- **[iPhone](./iphone.md)** has its own v1 release candidate. Connect with
  your server account to watch, join a room or save a film for later.

## For server owners

- Docker now publishes Linux images for both amd64 and arm64. The
  [v0.4.0 release](https://github.com/mariner-hq/mariner/releases/tag/v0.4.0)
  includes a standalone x86_64 Linux GNU build.
- [Libraries](./libraries.md) can have separate content and metadata languages.
  Scans report conflicting episode numbers and gaps, and can reconnect moved
  files to their watch history.
- [Streaming settings](../reference/configuration.md#streaming) control how
  long a stream can wait for a slot or stall. HLS can reuse completed output
  and limit disk use per session and across the cache.
- [Native clients](../reference/api.md#using-the-session) can send bearer
  tokens. If sign-in fails behind a proxy, check the public URL and
  [HTTPS configuration](./remote-access.md).
