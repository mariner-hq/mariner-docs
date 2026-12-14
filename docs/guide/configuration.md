# Configuration

Mariner has one configuration model for Docker, the binary, and the admin UI.
Values are layered. Later layers override earlier ones:

1. **Built-in defaults.**
2. **`mariner.toml`**, if present.
3. **`MARINER_*` environment variables.**
4. **Admin settings** saved to the database.

The admin UI shows the effective value and its source (`default`, `file`,
`env`, or `db`), so you can always tell why a setting has a particular value.

## TOML

```toml
libraries = ["/srv/media/movies", "/srv/media/tv"]
log_level = "info"

[server]
bind_address = "0.0.0.0"
port = 7797

[database]
path = "/var/lib/mariner/mariner.db"
backups_dir = "/var/lib/mariner/backups"

[providers.tvmaze]
enabled = false

[providers.movie]
match_providers = [{ name = "tmdb", key = "your-tmdb-read-access-token" }]

[hardware.encoding]
enabled = true
device = "none"
```

Two rules matter:

- **Top-level keys must come before the first `[section]`.** TOML assigns
  everything after a header to that section. A misplaced top-level key is
  ignored.
- **Unknown keys are ignored.** A typo does not fail startup, so check the
  effective value in the admin UI after editing.

The complete example lives in
[`mariner.toml.example`](https://github.com/mariner-hq/mariner/blob/main/mariner.toml.example)
in the server repository.

## Environment variables

Every setting has an environment variable:

```
MARINER_<SECTION>__<FIELD>
```

Nested sections add another double underscore:

```bash
MARINER_SERVER__BIND_ADDRESS=0.0.0.0
MARINER_DATABASE__PATH=/var/lib/mariner/mariner.db
MARINER_HARDWARE__ENCODING__DEVICE=vaapi:0
MARINER_PROVIDERS__TMDB__KEY=your-key
```

Two fields use a compact form because they are lists:

- `MARINER_LIBRARIES` is semicolon-separated: `/media/movies;/media/tv`.
- `MARINER_SERVER__TRUSTED_PROXIES` is comma-separated.

Boolean values accept `true` and `false`. Numbers are parsed as numbers.

## Provider keys

TMDb and TVDb require a key. TMDb expects the **API Read Access Token (v4)**
sent as a Bearer token; TVDb expects a **v4 project API key**. MusicBrainz,
iTunes, and Wikipedia are keyless. TVmaze is keyless, TV-only, and off by
default; enable it with `[providers.tvmaze] enabled = true` and it is tried
last for TV shows only, never for movies.

```toml
[providers.tvmaze]
enabled = false

[providers.movie]
match_providers = [{ name = "tmdb", key = "..." }, { name = "tvdb" }]
field_enrichers = [{ name = "wikipedia" }]

[providers.tv]
match_providers = [{ name = "tvdb", key = "..." }, { name = "tmdb" }]
field_enrichers = [{ name = "wikipedia" }]

[providers.music]
match_providers = [{ name = "musicbrainz" }, { name = "itunes" }]
field_enrichers = [{ name = "wikipedia" }]
```

Keys are secrets. They are never returned by the API. They are stored in the
server database when set through the admin UI, so restrict access to the data
directory and its backups. Saving a provider key validates it first: a rejected
key returns `422` and is not stored, while a transient failure stores the key
and logs a warning for retry.

## What applies immediately

Most settings apply as soon as they are saved, including provider keys and
provider enabled toggles (the metadata gateway is rebuilt and swapped without a
restart). These are read once at startup and need a restart:

- Database paths and pool sizes.
- Hardware acceleration toggles and device selection.
- HLS concurrency and codec selection.
- Remux and download concurrency.
- Metadata language.
- The telemetry section.
- OIDC configuration.

The admin settings card shows a **Restart required** badge only after you save
one of those options.

## Settings that are safe to change often

| Setting | Where | Effect |
|---|---|---|
| Server name | Settings → General | Shown in the UI and API |
| Session expiry | Settings → Session | New sessions use the new duration |
| Log level | Settings → Logging | Applied without a restart |
| Activity feed retention | Settings → Events | Applied on the next prune |
| Download TTL | Settings → Downloads | Applies to new and existing rows |
| Trickplay quality and toggle | Settings → Playback | Applies to the next generation job |
| Metadata language | Settings → Enrichment | Applies to the next enrichment |
| Theme activation | Appearance | Applies on the next page load |

## Related

- [Configuration reference](/reference/configuration): every section, field,
  default, and environment variable.
- [Remote access](/guide/remote-access): `trusted_proxies` and `public_url`.
- [Docker](/guide/docker): container-specific settings.
