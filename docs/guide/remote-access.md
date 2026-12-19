# Remote access

Mariner binds to `127.0.0.1` by default. To reach it from a phone, a TV, or
outside the house, you need three things: a reachable address, TLS, and the
right proxy trust settings.

Mariner does not implement direct TLS yet. The `tls_cert_path` and
`tls_key_path` fields are reserved and currently fail startup if set. Terminate
TLS at a reverse proxy or a tunnel.

## Pick a path

```
Can you open a port on your router?

  Yes, and you want automatic HTTPS
    -> Caddy, or Traefik if you already run Docker

  Yes, and you have certificates already
    -> nginx

  No, because of CGNAT or an ISP block
    -> Cloudflare Tunnel

  Already on Tailscale or WireGuard
    -> No proxy needed; bind to 0.0.0.0 and use the VPN address
```

## Trusted proxies

Mariner ignores forwarded headers unless the request comes from a trusted
proxy. Without that trust, every client appears to have the proxy's IP
address, and secure cookies and absolute URLs can be wrong.

| Setup | `trusted_proxies` |
|---|---|
| Proxy on the same host | Usually not needed |
| Docker bridge network | `["172.17.0.1"]` |
| Cloudflare Tunnel in Docker | `["172.17.0.1"]`, or the cloudflared container IP |
| Tailscale or WireGuard | Not needed |

```toml
[server]
bind_address = "0.0.0.0"
trusted_proxies = ["172.17.0.1"]
public_url = "https://media.example.com"
```

`public_url` is the external base URL. Mariner uses it for absolute links and
for OIDC redirects. Set it whenever the server is reached through a proxy.

## Caddy

Caddy fetches and renews certificates automatically.

```
media.example.com {
    reverse_proxy 127.0.0.1:7797
}
```

Set `bind_address = "0.0.0.0"` and leave `trusted_proxies` empty when Caddy
runs on the same host.

## Traefik

Traefik fits Docker and Dokploy installations. It discovers the container from
labels:

```yaml
services:
  mariner:
    image: ghcr.io/mariner-hq/mariner-app:0.4.0
    environment:
      MARINER_SERVER__BIND_ADDRESS: "0.0.0.0"
      MARINER_SERVER__TRUSTED_PROXIES: "172.17.0.1"
      MARINER_SERVER__PUBLIC_URL: "https://media.example.com"
    labels:
      - "traefik.enable=true"
      - "traefik.http.routers.mariner.rule=Host(`media.example.com`)"
      - "traefik.http.routers.mariner.entrypoints=websecure"
      - "traefik.http.routers.mariner.tls.certresolver=letsencrypt"
```

A complete example is in
[`traefik.example`](https://github.com/mariner-hq/mariner-docs/blob/main/docs/public/examples/traefik.example).

## nginx

nginx needs TLS certificates, typically from certbot:

```nginx
server {
    listen 443 ssl;
    server_name media.example.com;

    ssl_certificate     /etc/letsencrypt/live/media.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/media.example.com/privkey.pem;

    client_max_body_size 0;

    location / {
        proxy_pass http://127.0.0.1:7797;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_buffering off;
        proxy_request_buffering off;
        proxy_read_timeout 3600s;
    }
}
```

`proxy_buffering off` matters for two things: range requests and the
server-sent event stream. The full server block is in
[`nginx.example`](https://github.com/mariner-hq/mariner-docs/blob/main/docs/public/examples/nginx.example).

## Cloudflare Tunnel

A tunnel works behind CGNAT and needs no port forwarding. Cloudflare terminates
TLS at its edge and `cloudflared` connects outbound to Mariner over HTTP.

1. Create a tunnel in Cloudflare Zero Trust under **Networks → Tunnels**.
2. Add a public hostname, for example `media.example.com`, with the service
   `http://mariner:7797` for Docker or `http://127.0.0.1:7797` for a host
   install.
3. Run `cloudflared` with the tunnel token.

Compose:

```yaml
services:
  mariner:
    image: ghcr.io/mariner-hq/mariner-app:0.4.0
    environment:
      MARINER_SERVER__BIND_ADDRESS: "0.0.0.0"
      MARINER_SERVER__TRUSTED_PROXIES: "172.17.0.1"
      MARINER_SERVER__PUBLIC_URL: "https://media.example.com"
    volumes:
      - /srv/media:/media:ro
      - mariner-data:/app/data

  cloudflared:
    image: cloudflare/cloudflared:latest
    command: tunnel run mariner
    environment:
      TUNNEL_TOKEN: ${CF_TUNNEL_TOKEN}
    restart: unless-stopped
```

Set Cloudflare's SSL/TLS mode to **Full** or **Full (Strict)**. Flexible mode
causes redirect loops.

## Test it

From a device outside the network:

```bash
curl https://media.example.com/api/v1/health
# {"status":"ok"}
```

Then sign in. If login succeeds but the browser drops the session, the cookie
is not travelling over HTTPS correctly. Check `public_url`, the proxy's
`X-Forwarded-Proto`, and `trusted_proxies`.

## Limits in front of the app

Mariner caps request bodies at 2 MiB and admits at most 64 concurrent SSE
subscribers. Connection limits, header limits, slow-client timeouts, and
per-IP rate limiting belong to the reverse proxy. The example configs include
starting points.

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| `502 Bad Gateway` | The proxy cannot reach Mariner. Check the port and `bind_address = "0.0.0.0"`. In Docker use the service name, not `127.0.0.1`. |
| Every client shows `172.17.0.1` | `trusted_proxies` is missing the Docker gateway. |
| Too many redirects | Cloudflare SSL mode is Flexible. Use Full or Full (Strict). |
| The event stream stalls | The proxy is buffering `text/event-stream`. Disable buffering. |
| Login works, session does not persist | The cookie is marked `Secure`, so the browser is not on HTTPS. |
| Video seeks stall | Range requests are buffered or blocked by the proxy. |
