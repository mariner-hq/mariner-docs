# Single binary

The single binary is the minimal-footprint path: one Linux executable plus the
web client, with one external requirement: ffmpeg and ffprobe must be on
`PATH`.

## What you get

A release tarball named like:

```
mariner-v0.4.0-x86_64-linux-gnu.tar.gz
```

Artifact names drop the Rust vendor component, so `x86_64-unknown-linux-gnu`
packages as `x86_64-linux-gnu`.

It contains:

- `mariner`, the server binary.
- `web/dist/`, the built web client. It is served at `/` when it sits next to
  the binary.
- `openapi/spec.json`, the API contract.
- `README.txt` with the quick start and the ffmpeg requirement.
- `LICENSE-MIT` and `LICENSE-APACHE`.

Verify the checksum before running it:

```bash
curl -LO https://github.com/mariner-hq/mariner/releases/download/v0.4.0/mariner-v0.4.0-x86_64-linux-gnu.tar.gz
curl -LO https://github.com/mariner-hq/mariner/releases/download/v0.4.0/mariner-v0.4.0-x86_64-linux-gnu.tar.gz.sha256
sha256sum -c mariner-v0.4.0-x86_64-linux-gnu.tar.gz.sha256
```

Each artifact also has a sidecar `.sha256` file.

## Install ffmpeg

Mariner does not bundle ffmpeg in the single binary. At startup it checks that
`ffmpeg` and `ffprobe` resolve on `PATH`. If either is missing it prints a
plain-language banner and exits non-zero, rather than failing later on the first
probe or transcode.

Debian and Ubuntu:

```bash
sudo apt install ffmpeg
```

On other systems, use the builds linked from
[ffmpeg.org/download.html](https://ffmpeg.org/download.html). The `ffprobe`
binary ships with ffmpeg on Debian-family systems.

The binary needs ffmpeg for probing, software transcoding, subtitle extraction,
and HLS segmentation. Hardware encoding also needs the matching ffmpeg
encoders in your build: `h264_nvenc`, `h264_vaapi`, `h264_qsv`, and so on.

## Supported targets

| Artifact label | Rust target | Type | Notes |
|---|---|---|---|
| `x86_64-linux-gnu` | `x86_64-unknown-linux-gnu` | dynamic | Published Linux release build; same target as the Docker image |
| `x86_64-linux-musl` | `x86_64-unknown-linux-musl` | static | Built when a musl toolchain is available |
| `aarch64-linux-gnu` | `aarch64-unknown-linux-gnu` | dynamic | ARM64 Linux with glibc |
| `aarch64-linux-musl` | `aarch64-unknown-linux-musl` | static | ARM64, built when a musl cross toolchain is available |
| `x86_64-apple-darwin` | `x86_64-apple-darwin` | dynamic | macOS, built on a macOS host |
| `aarch64-apple-darwin` | `aarch64-apple-darwin` | dynamic | Apple Silicon, built on a macOS host |

The [v0.4.0 release](https://github.com/mariner-hq/mariner/releases/tag/v0.4.0)
provides `x86_64-linux-gnu`. The table lists build targets, not six downloads
for this release. For Linux ARM64, use [Docker](./docker.md) or build from source.

## Run it

```bash
tar xzf mariner-v0.4.0-x86_64-linux-gnu.tar.gz
cd mariner-v0.4.0-x86_64-linux-gnu
./mariner
```

By default the server reads `./mariner.toml` if present and listens on
`127.0.0.1:7797`. Pass a config path explicitly:

```bash
./mariner /etc/mariner/mariner.toml
```

The web client is served automatically when `web/dist/` is next to the binary.
If it is missing, the server logs a warning and `/` returns `404`.

## Configuration

The binary reads the same three layers as the Docker image: defaults, then
`mariner.toml`, then `MARINER_*` environment variables. A minimal config:

```toml
libraries = ["/srv/media/movies", "/srv/media/tv"]
log_level = "info"

[server]
bind_address = "0.0.0.0"
port = 7797

[database]
path = "/var/lib/mariner/mariner.db"
backups_dir = "/var/lib/mariner/backups"
```

All writable paths need to be writable by the user that runs the service.
See the [configuration reference](../reference/configuration.md).

## Run as a service

A minimal systemd unit:

```ini
[Unit]
Description=Mariner media server
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=mariner
Group=mariner
ExecStart=/opt/mariner/mariner /etc/mariner/mariner.toml
Restart=on-failure
RestartSec=5
Environment=MALLOC_ARENA_MAX=2

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl enable --now mariner
curl http://127.0.0.1:7797/api/v1/health/ready
```

Use a dedicated user. The server does not need root and should not run as
root.

## Upgrading

1. Create a backup from the admin panel.
2. Download and verify the new tarball.
3. Stop the service.
4. Replace the binary and `web/dist/`.
5. Start the service and check readiness.

There is no auto-update and no package-manager distribution. The database
migrations are forward-only; to roll back, restore the pre-upgrade backup with
the previous binary. See [Backups and recovery](./backups.md).
