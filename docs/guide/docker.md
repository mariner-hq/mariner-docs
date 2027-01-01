# Docker

The Docker image is the batteries-included path. It contains the server, the
web client, and a dynamically linked ffmpeg and ffprobe build, so there is
nothing else to install on the host.

The image is published as:

```
ghcr.io/mariner-hq/mariner-app
```

Pin a release tag such as `0.5.0` in production. The `latest` tag follows
stable releases. Development builds use commit tags.

## What is in the image

- The `mariner` server binary, with SQLite linked in.
- The built web client, served at `/`.
- ffmpeg and ffprobe with libx264, libx265, libaom-av1, NVENC, QSV, VAAPI,
  V4L2-M2M, and the libass subtitle filters.
- The VAAPI, QSV, and VA-API runtime libraries. NVIDIA needs the host driver.
- A non-root `mariner` user (uid 1000).
- A health check against `/api/v1/health`.

Docker selects `linux/amd64` or `linux/arm64` for your host. Intel QSV is
available only in the amd64 image.

## Compose

```yaml
services:
  mariner:
    image: ghcr.io/mariner-hq/mariner-app:0.5.0
    container_name: mariner
    ports:
      - "7797:7797"
    environment:
      MARINER_SERVER__BIND_ADDRESS: "0.0.0.0"
      MARINER_SERVER__TRUSTED_PROXIES: "172.17.0.1"
      MARINER_SERVER__PUBLIC_URL: "https://media.example.com"
      MARINER_LIBRARIES: "/media/movies;/media/tv"
      MARINER_LOGGING__FORMAT: "json"
    volumes:
      - /srv/media:/media:ro
      - mariner-data:/app/data
    restart: unless-stopped

volumes:
  mariner-data:
```

`MARINER_SERVER__BIND_ADDRESS=0.0.0.0` is required for the published port to
be reachable. `TRUSTED_PROXIES` and `PUBLIC_URL` are only needed behind a
proxy; see [Remote access](./remote-access.md).

## Volumes

| Mount | Container path | Purpose |
|---|---|---|
| Media | `/media`, or the paths in `MARINER_LIBRARIES` | Scanned read-only |
| Data | `/app/data` | Database, backups, subtitle, HLS, remux, trickplay, download, and image caches |

All writable defaults already live under `/app/data`, so one volume is enough.
If you move an individual cache with an environment variable, mount that path
too.

### Permissions

The server runs as uid 1000. A named volume needs no preparation. A bind mount
must be writable by uid 1000:

```bash
sudo chown -R 1000:1000 ./data
```

Media mounts can stay read-only and owned by anyone the server can read.

## Configuration

The container uses the same three-layer configuration as a host install:
built-in defaults, then `mariner.toml`, then `MARINER_*` environment
variables. Admin settings saved in the database sit on top for editable keys.

Mount a config file at `/app/mariner.toml` or pass an explicit path:

```bash
docker run -d \
  -v /srv/mariner.toml:/app/mariner.toml:ro \
  -v /srv/media:/media:ro \
  -v mariner-data:/app/data \
  ghcr.io/mariner-hq/mariner-app:0.5.0
```

An explicit path must exist. The default `/app/mariner.toml` is optional.

### Common environment variables

| Variable | Default | Purpose |
|---|---|---|
| `MARINER_SERVER__BIND_ADDRESS` | `127.0.0.1` | Set to `0.0.0.0` in a container |
| `MARINER_SERVER__PORT` | `7797` | HTTP port |
| `MARINER_SERVER__TRUSTED_PROXIES` | empty | Proxy IPs whose forwarded headers are trusted |
| `MARINER_SERVER__PUBLIC_URL` | none | External base URL for absolute links |
| `MARINER_LIBRARIES` | empty | Semicolon-separated library roots |
| `MARINER_DATABASE__PATH` | `./data/mariner.db` | Main SQLite file |
| `MARINER_LOGGING__FORMAT` | `text` | Use `json` for container logs |
| `MARINER_PROVIDERS__TMDB__KEY` | none | TMDb API Read Access Token (v4 Bearer token) |
| `MARINER_PROVIDERS__TVDB__KEY` | none | TVDb v4 project API key |
| `MALLOC_ARENA_MAX` | `2` | glibc arena cap, clamped to 2 to 8 |

The full list is in the [configuration reference](../reference/configuration.md).

## Hardware transcoding

Software transcoding works in every container. Hardware transcoding needs the
host to expose a GPU and the container to receive it.

### NVIDIA (NVENC and NVDEC)

Requirements:

1. An NVIDIA GPU with NVENC support.
2. The NVIDIA Container Toolkit installed on the host.
3. The GPU passed to the container with the `video` and `compute`
   capabilities.
4. A host driver of 530.41.03 or newer. A lower driver disables every NVENC
   codec, not only AV1.

Compose:

```yaml
services:
  mariner:
    image: ghcr.io/mariner-hq/mariner-app:0.5.0
    deploy:
      resources:
        reservations:
          devices:
            - driver: nvidia
              count: all
              capabilities: [gpu, video]
```

Or with `docker run`:

```bash
docker run -d --gpus all --env NVIDIA_DRIVER_CAPABILITIES=video,compute ...
```

Verify with a real encode, not just an encoder listing:

```bash
docker exec mariner ffmpeg -f lavfi -i testsrc=duration=0.2:size=320x180:rate=30 \
  -pix_fmt yuv420p -c:v h264_nvenc -frames:v 1 -f null -
```

Exit code 0 means the path works. GPU fans staying idle is normal for NVENC;
it is a separate encoder block and often sits below the fan curve.

### AMD or Intel (VAAPI)

Pass the render node and join its group. The node is group-writable, so the
container also needs the group id:

```yaml
services:
  mariner:
    image: ghcr.io/mariner-hq/mariner-app:0.5.0
    devices:
      - /dev/dri:/dev/dri
    group_add:
      - "44"    # video
      - "993"   # render, usually the one VAAPI needs
    environment:
      MARINER_HARDWARE__ENCODING__DEVICE: "vaapi:0"
```

Verify with a real encode:

```bash
docker exec mariner ffmpeg -hide_banner -loglevel error \
  -vaapi_device /dev/dri/renderD128 \
  -f lavfi -i testsrc=duration=0.2:size=320x180:rate=30 \
  -vf format=nv12,hwupload -c:v h264_vaapi -frames:v 1 -f null -
```

The group id for `render` is not the same on every distribution. Check it with
`getent group render`.

### Choosing a device

Leave `[hardware.encoding] device = "none"` to let Mariner probe the available
mechanisms at startup. Mariner tries VAAPI first, then NVENC, and uses the first
one that encodes a real frame. The admin Hardware card lists detected devices
by name and writes the selected id back to the config. Hardware settings apply
after a restart.

If the startup probe fails, Mariner logs the reason and falls back to software.
It does not fail the whole server because a GPU is misconfigured.

## Health check

The image defines:

```
curl -fsS http://127.0.0.1:7797/api/v1/health
```

For readiness, including ffmpeg and ffprobe, use:

```
curl -fsS http://127.0.0.1:7797/api/v1/health/ready
```

## Upgrading

1. Create a backup from **Admin → Backups**.
2. Set `image: ghcr.io/mariner-hq/mariner-app:0.5.0` and run `docker compose pull`.
3. Recreate the container with `docker compose up -d`.
4. Confirm `/api/v1/health/ready`.

Migrations run automatically at startup. They are forward-only. To roll back,
run the previous image and restore the backup you took before upgrading. See
[Backups and recovery](./backups.md).
