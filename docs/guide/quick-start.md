# Quick start

This gets a Mariner server running with Docker, an admin account created, a
library scanned, and a file playing. It takes about five minutes plus however
long the first scan needs.

## 1. Start the container

Create a `compose.yaml`:

```yaml
services:
  mariner:
    image: ghcr.io/mariner-hq/mariner-app:0.4.0
    container_name: mariner
    ports:
      - "7797:7797"
    environment:
      MARINER_SERVER__BIND_ADDRESS: "0.0.0.0"
      MARINER_LOGGING__FORMAT: "json"
    volumes:
      - /srv/media:/media:ro
      - mariner-data:/app/data
    restart: unless-stopped

volumes:
  mariner-data:
```

Change `/srv/media` to the host directory that holds your movies, TV, and
music. The mount is read-only on purpose: Mariner never writes into a
library.

```bash
docker compose up -d
docker compose logs -f mariner
```

Wait for `listening on 0.0.0.0:7797`, then check health:

```bash
curl http://127.0.0.1:7797/api/v1/health
# {"status":"ok"}
```

## 2. Create the admin account

Open `http://<server-ip>:7797`. On a fresh install Mariner redirects to the
setup flow. The first account you register becomes the administrator. Use a
password of at least 8 characters.

Registration is only open while no users exist. Once the first account
exists, the endpoint returns `403` and further users are created by an admin.

## 3. Add a library

The setup wizard lists candidate media folders under `/media`, `/mnt`, and
`/srv/media`, plus any library roots you configured. Pick one, choose its type,
and start the scan. If your files are not detected, add a library manually under
**Admin → Libraries** and point it at the mounted path.

Scanning finds your files. Probing and metadata matching continue in the
background, so titles can appear before their artwork. Progress is visible in the admin panel and over the
`/api/v1/events` stream.

## 4. Play something

Open the home page, pick a title, and press play. The player chooses direct
play, remux, or HLS automatically. If a file stutters, the first thing to check
is whether the server is transcoding; the admin session list shows active
streams and the reason for each.

## 5. Put it on the network

The quick start only listens on plain HTTP. For access from other devices and
for secure cookies, put a reverse proxy in front of Mariner and set
`MARINER_SERVER__TRUSTED_PROXIES` and `MARINER_SERVER__PUBLIC_URL`. See
[Remote access](./remote-access.md).

## Next steps

- [Watch on iPhone](./iphone.md): connect the v1 release candidate.

- [Configuration](./configuration.md): environment variables, TOML, and
  admin settings.
- [Libraries and scanning](./libraries.md): naming, matching, rescans, and
  schedules.
- [Hardware transcoding](./docker.md#hardware-transcoding): pass a GPU into
  the container.
- [Backups](./backups.md): create and verify a backup before you need it.
