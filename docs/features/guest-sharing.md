# Guest sharing

A guest link lets someone watch a library, an item, or your whole server
without an account. The link is a signed, time-limited token. It is read-only
and scoped to exactly what you shared.

## Scope

A token has one of three scopes:

| Scope | Grants |
|---|---|
| Library | Every item in one library |
| Item | Exactly one media item |
| Server | Every library, as a one-button server invite |

A library token cannot be used to open an item outside that library. An item
token cannot browse its containing library or show. A server token is the
broadest option and is intended for a household guest, not a public link.

Share links travel in the URL:

```
https://media.example.com/share/{token}
```

Request logs redact the token segment.

## Expiry and revocation

- `expires_at` sets the natural lifetime. A token without one never expires.
- `revoked_at` kills a token immediately, even if it has not expired.
- Revoking is independent of expiry, for the case where you shared the wrong
  thing.
- Deleting a token removes its row. Revoking keeps the row for the audit view.

Every guest request validates the token again. An invalid, expired, or revoked
token returns `401` with a distinct code, and the guest page explains which one
happened. Using a valid token outside its scope returns `403`.

Revoking a link also ends a live playback session on the next segment request.

## Create a link

Admin UI: **Admin → Shares → Create**, or the API:

```bash
curl -fsS -b mariner.cookies \
  -H 'content-type: application/json' \
  -d '{"scope_type":"library","scope_id":"<library-id>","expires_in_seconds":604800}' \
  http://127.0.0.1:7797/api/v1/share-tokens
```

`expires_in_seconds` must be at least 60 when present. A library or item token
requires a `scope_id` that exists. A server token omits it.

The admin panel offers **Share my server**, which creates a seven-day server
token and renders the link with a QR code.

## The guest experience

A guest sees a focused client, not the admin app:

- A library grid with title search and paging.
- Shows and seasons for a shared TV library.
- Item detail, artwork, playback, and subtitles.
- Direct play, remux, or HLS, chosen the same way as for a signed-in user.
- A clear message when a link is expired, revoked, or outside its scope.

The guest player uses the same controls as the main player. Revoking a link
during playback stops it honestly and explains why.

## What guests do not get

Guest access carries no user identity, so there is no per-user state:

- No resume position.
- No favorites, collections, or playlists.
- No next up or autoplay.
- No watch party participation.
- No downloads.
- No parental ceiling. The scope of the token is the access control.

## API

| Endpoint | Purpose |
|---|---|
| `GET /api/v1/share-tokens` | List the admin's tokens |
| `POST /api/v1/share-tokens` | Create a token |
| `DELETE /api/v1/share-tokens/{token}` | Revoke |
| `DELETE /api/v1/share-tokens/{token}/purge` | Delete the row |
| `GET /api/v1/share/{token}` | Resolve a token |
| `GET /api/v1/share/{token}/items` | Browse a library token |
| `GET /api/v1/share/{token}/items/{id}/stream` | Stream |
| `GET /api/v1/share/{token}/items/{id}/hls` | Mint an HLS session |
| `GET /api/v1/share/{token}/items/{id}/subtitles` | Subtitle tracks |

All guest routes are unauthenticated and validate the token on every request.

## Limits

- Read-only. Guests cannot change anything.
- No guest accounts and no guest chat.
- A shared item cannot be hard-deleted while a token references it. The
  scanner's missing-file state is the realistic "gone" case.
- An admin can only issue links from the web panel or the admin API.

## Related

- [Users and profiles](/features/users)
- [Watch together](/features/watch-together)
- [Remote access](/guide/remote-access)
