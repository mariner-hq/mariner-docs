# Observability

Mariner is quiet by default. It writes logs to stderr, exposes health and
metrics endpoints, and records activity in the admin panel. Nothing leaves the
server unless you configure a webhook or build with OpenTelemetry support.

## Logs

```toml
[logging]
format = "text"          # or "json"
# file = "/var/log/mariner/mariner.log"
```

- `text` is human-readable and uses ANSI colours on a terminal.
- `json` writes one object per line and is the right choice for Docker and log
  collectors.
- `file` also writes to a daily-rotated file. The parent directory is created
  if missing.

The log level is `trace`, `debug`, `info`, `warn`, or `error`. The default is
`info`. The level can be changed at runtime from the admin settings, and from
`log_level` in the config or `MARINER_LOG_LEVEL`.

Request logs carry a request id and, when tracing is enabled, trace and span
ids. Cookies, authorization headers, session ids, share tokens, query strings,
and request bodies are never logged.

## Health and readiness

| Endpoint | Meaning |
|---|---|
| `GET /api/v1/health` | Process is up |
| `GET /api/v1/health/live` | Liveness, no dependencies |
| `GET /api/v1/health/ready` | Database ping, migrations, ffmpeg, and ffprobe |
| `GET /api/v1/metrics` | Prometheus text exposition |

Use `/health/ready` for container and load-balancer checks. It returns `503`
with a reason when a dependency is missing, which is exactly what you want a
deploy system to see.

## Metrics

`/api/v1/metrics` is always on and needs no configuration. It uses route
templates, not raw paths, so cardinality stays bounded. It exposes request
counts and durations by method, route, and status, plus process and job
counters.

Example Prometheus scrape config:

```yaml
scrape_configs:
  - job_name: mariner
    metrics_path: /api/v1/metrics
    static_configs:
      - targets: ["mariner:7797"]
```

The endpoint requires admin authentication. Put it behind the same proxy and
credentials as the rest of the admin surface, or scrape it over the loopback
interface.

## Activity feed and webhooks

The activity feed is the human-readable record in **Admin → Overview**. It
records scans, enrichment, streams, downloads, backups, settings changes, and
session events. Retention defaults to 30 days and 10,000 rows, and both are
editable.

Webhooks deliver the same terminal events to an HTTP endpoint. Create one under
**Admin → Webhooks**, then use **Send test** to confirm delivery. Transient
progress events are coalesced; only terminal transitions are delivered, so a
progress tick cannot flood the endpoint.

## OpenTelemetry

OTLP trace export is an optional compile-time feature. The default binary and
the Docker image do not include it.

Build from source to enable it:

```bash
cargo build --release -p mariner --features telemetry
```

```toml
[telemetry]
enabled = true
otlp_endpoint = "http://127.0.0.1:4318/v1/traces"
service_name = "mariner"
sample_ratio = 1.0
```

What is exported:

- One server span per HTTP request, named `METHOD route-template`.
- `http.method`, `http.route`, `http.status_code`, and `otel.kind`.
- W3C `traceparent` propagation from an inbound request.
- Span status `OK` below 500 and `ERROR` for 5xx.

Not covered yet:

- Database queries and ffmpeg child processes are not spanned.
- Outbound provider calls do not inject `traceparent`.
- Logs are not exported over OTLP.
- No exemplars or OpenMetrics.

The exporter batches spans (1024 queued, 256 per export, every 5 seconds), so
a collector that is down costs a bounded queue, not memory growth. A feature
build with `enabled = false` creates no exporter and no background thread.

## Related

- [Realtime events](../reference/events.md): the client-facing SSE stream.
- [Admin and jobs](../features/admin.md): queue and scheduled-task visibility.
- [Troubleshooting](./troubleshooting.md): what to check first.
