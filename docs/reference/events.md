# Realtime events

Mariner exposes server-sent events for live updates. Events are invalidation
hints, not a durable log. After a reconnect, refetch the REST snapshot for the
data you display. A missed event costs latency, not correctness.

## Streams

| Stream | Endpoint | Audience |
|---|---|---|
| Viewer events | `GET /api/v1/events` | Signed-in users, filtered per event |
| Party room | `GET /api/v1/parties/{id}/events` | Members of that party |

Both use `text/event-stream`. There is no client-to-server message channel.
Commands stay on the REST API. A client that cannot consume SSE can poll the
REST endpoints instead.

## The contract

- Each frame is `event: <name>` and `data: <json>`.
- The JSON repeats the name under `"event"` so it is self-describing in logs.
- The server may close a stream after a lag error. Reconnect and refetch.
- There is no `Last-Event-ID` replay. Do not assume gap-free delivery.
- The viewer stream admits at most 64 subscribers and 8 per account. Beyond
  that it returns `503` with `Retry-After: 5`.
- A party room connection is the seat's liveness signal. Closing it starts the
  disconnect grace. Reconnect the stream; do not POST join again.

## Audience

Every event has a server-side audience, and the server filters per connection:

| Audience | Delivered to |
|---|---|
| Admin | Administrators only |
| Authenticated | Any signed-in user |
| User(id) | That account only |
| Party(id) | Only the party room channel |

Most domain events are admin-only. `party.created` and `party.ended` are
authenticated. `download.updated` is scoped to the account that owns the
download.

Presence events deliberately omit the item id, so a user who cannot see an item
does not learn about it from an event. The grant-filtered REST list remains the
only source of item identity.

## Event catalog

Viewer stream:

| Event | Audience | Meaning |
|---|---|---|
| `scan.started`, `scan.walk_progress`, `scan.completed` | Admin | Scan lifecycle |
| `probe.batch_progress`, `enrichment.progress` | Admin | Background pool progress |
| `trickplay.generated`, `trickplay.failed`, `trickplay.batch_progress` | Admin | Preview generation |
| `item.metadata_updated` | Admin | Metadata changed |
| `download.updated` | Download owner | Download state changed |
| `library.scanned` | Admin | Scan summary |
| `settings.updated`, `scan_schedule.updated`, `scheduled_task.updated` | Admin | Admin state changed |
| `job.updated` | Admin | Queue lifecycle and progress |
| `session.revoked`, `backup.created`, `backup.restored`, `stream.started` | Admin | Operations audit |
| `party.created`, `party.ended` | Authenticated | Party discovery and teardown |

Party room channel:

| Event | Meaning |
|---|---|
| `party.updated` | Seats, state, or transport changed |
| `party.transport` | Playback timeline or session changed |
| `party.live` | The party started |
| `party.chat` | Chat message or reaction |
| `party.ended` | The room ended |

## Client guidance

| Platform | Suggested client |
|---|---|
| Browser, Electron, Tauri | Native `EventSource` |
| Android and Android TV | OkHttp `okhttp-sse` |
| Apple platforms | `URLSession.bytes` plus a small SSE parser |
| Roku 16+ | `roUrlTransfer.AsyncGetSSEvents` |
| Constrained clients | Poll the REST endpoints |

SSE is ordinary HTTP and inherits HTTP/2 multiplexing. Over HTTP/1.1, browsers
cap connections per origin at six, so share one `EventSource` per tab rather
than one per component.

## Proxies

A proxy in front of Mariner must not buffer `text/event-stream`. nginx needs
`proxy_buffering off`. Caddy and Traefik handle SSE by default. Keep-alive
comments every 15 seconds prevent idle proxy timeouts.

## Why SSE

The product needs server-to-client hints only. SSE gives HTTP authentication,
proxy compatibility, automatic reconnect, and a simpler contract than a custom
WebSocket protocol. A WebSocket gateway would still need per-viewer
authorization, reconnect, and backpressure.

## Related

- [API reference](./api.md)
- [Watch together](../features/watch-together.md)
- [Remote access](../guide/remote-access.md)
