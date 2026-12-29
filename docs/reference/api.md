# API overview

Mariner exposes a versioned REST API at `/api/v1`. It is the same API the web
client uses, so anything the UI can do is available to a script, a mobile app,
or a TV client.

<div class="api-launch">
  <div>
    <strong>Interactive API reference</strong>
    <p>Every endpoint, schema, and response, with a request console. Opens in a new tab.</p>
  </div>
  <a href="/api.html" target="_blank" rel="noopener">Open the reference</a>
</div>

| Resource | Where |
|---|---|
| Interactive reference | `/api.html` on this site, or `/api/v1/docs` on your server |
| OpenAPI 3.1 document | `/openapi/spec.json` on this site, or `/api/v1/openapi.json` on your server |
| Server health | `GET /api/v1/health` returns `{"status":"ok"}` |
| Readiness | `GET /api/v1/health/ready` checks the database and ffmpeg |
| Prometheus metrics | `GET /api/v1/metrics`, admin only |

## Authentication

Browser sessions use an `HttpOnly`, `SameSite=Lax` cookie. Mariner sets
`Secure` for HTTPS requests or an HTTPS `public_url`. Native clients can
use bearer tokens.

### First-run registration

When no users exist, register the administrator:

```http
POST /api/v1/auth/register
Content-Type: application/json

{
  "username": "admin",
  "password": "a-long-password",
  "display_name": "Admin"
}
```

The response is `201` with an `AuthResponse` and a `Set-Cookie:
mariner_session=...` header. After the first account exists, this endpoint
returns `403`.

### Login

```http
POST /api/v1/auth/login
Content-Type: application/json

{
  "username": "admin",
  "password": "a-long-password"
}
```

The response is `200` with the same shape and a session cookie.

### Using the session

Send the session cookie or use the login response’s `token` as a bearer token.
If both are present the bearer token takes precedence.

```http
Authorization: Bearer <token>
```

Login also sets `mariner_device`, a long-lived cookie that groups sessions from
one browser or app installation. It is not a credential. Native clients can
send the same value as the `X-Mariner-Device` header.

### Logout

```http
POST /api/v1/auth/logout
Cookie: mariner_session=<token>
```

This destroys the session immediately.

### 401 and 403

- `401` means there is no valid session, or the session expired.
- `403` means the caller is authenticated but not allowed to do this, for
  example a standard user listing all users or a guest token leaving its scope.

### OIDC

`GET /api/v1/auth/oidc/login` starts a browser redirect flow and
`GET /api/v1/auth/oidc/callback` handles the code. Non-browser clients should
use username and password.

## Pagination

Item listings share one contract:

| Parameter | Type | Default | Range |
|---|---|---|---|
| `offset` | integer | `0` | 0 or more |
| `limit` | integer | `20` | 1 to 100 |

Responses include `total`, `offset`, and `limit`:

```json
{
  "items": [],
  "total": 142,
  "offset": 0,
  "limit": 20
}
```

The same shape applies to libraries, genres, people, shows, music, favorites,
collections, playlists, search, and guest shares.

## Walkthrough

All requests below assume the session cookie from login.

### List libraries

```http
GET /api/v1/libraries
```

Create one when the list is empty:

```http
POST /api/v1/libraries
Content-Type: application/json

{
  "name": "Movies",
  "type": "movie",
  "path": "/media/movies"
}
```

The path must exist and be a directory. A duplicate name returns `409`.

### Scan

```http
POST /api/v1/libraries/{id}/scan
```

The call returns `202` immediately. Progress arrives over
`GET /api/v1/events` as `scan.started`, `scan.walk_progress`,
`probe.batch_progress`, `enrichment.progress`, and `scan.completed`. A second
start while a scan runs returns `409`.

### Browse

```http
GET /api/v1/libraries/{id}/items?offset=0&limit=20&sort=title
```

Each entry is tagged with `kind`:

- `movie` or `music`: the playable item in `item`.
- `tv`: a show in `show`, with `seasons` and each season's `episodes`.

`sort` accepts `title`, `added`, and `year`. `added` is the source for a
recently added row.

For compound queries, use `POST /api/v1/browse` with a scope, sort list, and
filter tree. Scopes are `library`, `genre`, `person`, `collection`,
`favorites`, and `all`.

### Item detail

```http
GET /api/v1/items/{id}
```

This returns metadata, cast, crew, genres, artwork, and technical info.

### Stream

Direct play:

```http
GET /api/v1/items/{id}/stream
```

The response supports HTTP `Range` for seeking. `HEAD` returns headers without
a body.

Remux or transcode:

```http
GET /api/v1/items/{id}/stream?container=mp4&video_codec=h264&audio_codec=aac
```

When the source codecs are playable but the container is not, the same route
serves a fragmented MP4 produced by a stream copy. The first play streams the
growing file; when the job finishes, the URL flips to full range support.

HLS:

```http
GET /api/v1/items/{id}/hls?start_seconds=0
```

The response includes `session_id`, `master_playlist_url`, `active_tiers`, and
`duration_seconds`. The playlist grows as the lazy transcode progresses.

Send the session cookie or bearer token on every HLS request, including
playlists and segments. Only forward credentials to your own server.

### Resume

```http
GET /api/v1/items/{id}/playback-state
```

Returns `{position_seconds, duration_seconds, completed}` or `404` if the item
has never been played.

```http
PUT /api/v1/items/{id}/playback-state
Content-Type: application/json

{
  "position_seconds": 124.5,
  "duration_seconds": 8880.0
}
```

The response is `204`. Positions below 5 percent are ignored.

## IDs

Every entity id is a UUID v7 string. Treat ids as opaque: never parse them,
assume ordering, or predict the next value.

## Errors

Errors use one envelope:

```json
{
  "code": "not_found",
  "message": "item not found"
}
```

`code` is stable. `message` is for humans and may change.

## Versioning

- Additive changes are allowed without a version bump: new endpoints, new
  optional fields, and new query parameters.
- Breaking changes require `/api/v2`. That includes removing an endpoint,
  removing or renaming a field, changing a type or meaning, or making an
  optional parameter required.
- The error envelope is stable. New codes can appear; existing codes keep their
  meaning.
- Streaming URLs are stable in shape, but the internal transcode pipeline may
  change. Do not depend on undocumented ffmpeg flags or segment names.

## Client notes

- Send a stable `client_session_id` per browser tab or device. Starting a
  session replaces only that client's previous session.
- HLS concurrency is capped globally and per account. A request beyond the cap
  returns `503`; retry with backoff.
- Use `GET /api/v1/events` for live invalidation hints. See
  [Realtime events](./events.md).
- Use `GET /api/v1/items/{id}/technical-info` to see the same probe data the
  player uses.

## Related series

`GET /api/v1/shows/{id}/related` returns up to 20 show summaries in relevance
order. Use the parent show ID for seasons and episodes. The response excludes
the current series, duplicate provider matches and titles outside the viewer's
access. An empty array indicates no qualifying matches.

## Artwork thumbnails

Starting in 0.5.0, signed-in clients can append `?size=thumb` to item, show,
season and person image requests. For example, `GET /api/v1/items/{id}/images/poster?size=thumb`
returns a JPEG that fits within 320 × 480 pixels. Headshots fit within 192 × 288,
and stills and backdrops within 640 × 360. Mariner preserves proportions and
never enlarges the source.

Thumbnail requests use locally available JPEG or PNG artwork. They return 404
when unavailable, 503 when busy and 400 for an unknown size. Omit `size` for
the original behavior. Older servers may ignore the parameter and return a
full image or redirect, so clients should still enforce download limits and
avoid forwarding credentials to other origins.

## Related

- [Realtime events](./events.md)
- [Playback and streaming](../features/playback.md)
- [Guest sharing](../features/guest-sharing.md)
