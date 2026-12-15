# Metadata providers

Mariner matches items against external catalogues to get titles, descriptions,
genres, cast, ratings, and artwork. Providers are configured per library type,
so movies can prefer TMDb while TV prefers TVDb.

## How matching works

1. **Parse the filename** for a title, year, season, and episode.
2. **Check for a local NFO file.** If one exists, it wins.
3. **Try each match provider in order.** The first confident match wins. A
   miss or an empty result falls through to the next provider. A `429` or rate
   limit cools that provider down for about 60 seconds and falls through
   instead of aborting the resolve; a provider error or invalid credentials
   still aborts the resolve.
4. **Run field enrichers.** These add fields that a match provider did not have,
   such as an overview or an alternate language.
5. **Download artwork** into the local cache.

Every item records its provider, provider id, match confidence, and whether
the title came from a filename fallback. Items with a weak or missing match land
in **Admin → Health → Needs review**, and items with no provider match and no
artwork land in **Unmatched without artwork**, where you can search manually.

## Providers

| Provider | Library types | Key | Role |
|---|---|---|---|
| TMDb | Movie, TV | Yes | Primary movie catalogue, TV fallback |
| TVDb | TV, Movie | Yes | Primary TV catalogue, extended seasons and cast |
| TVmaze | TV | No | Opt-in last TV fallback; never movies |
| MusicBrainz | Music | No | Primary music catalogue |
| iTunes Search | Music | No | Music fallback and artwork |
| Wikipedia | Movie, TV, Music | No | Overview and multilingual fallback |
| NFO | All | No | Local file, zero network |
| ffprobe | All | No | Technical metadata, not a catalogue |

### TMDb

A free API Read Access Token is available from a TMDb account. Use the **API
Read Access Token (v4)** from your account API settings, sent as a Bearer
token; the legacy v3 `api_key` is not the credential Mariner asks for. Generate
one at [themoviedb.org/settings/api](https://www.themoviedb.org/settings/api).
TMDb asks clients to respect its rate limits (around 40 requests per second)
and `429` responses. The API is documented at
[developer.themoviedb.org](https://developer.themoviedb.org/docs); the API
terms are at [themoviedb.org/api-terms-of-use](https://www.themoviedb.org/api-terms-of-use).

### TVDb

TVDb v4 API keys are project-scoped: apply for a key as a project and use that
project's API key. If your TVDb project uses end-user subscriptions, each user
also needs a subscriber PIN, which Mariner does not support yet. Setup presents
TVDb as an advanced option. Attribution is required. See
[thetvdb.com/api-information](https://thetvdb.com/api-information) and
[thetvdb.com/tos](https://thetvdb.com/tos).

### TVmaze

Keyless, TV-only, and off by default. Enable it with
`[providers.tvmaze] enabled = true` or the Enrichment toggle. When enabled it
is always tried last in the TV chain and never for movies, so a configured
TMDb or TVDb key wins. It adds show, season, episode, cast, and poster data,
and supplies TVDb and IMDb ids for the identity registry. The API allows at
least 20 calls per 10 seconds per IP; a `429` cools it down and falls through.
TVmaze data is licensed under CC BY-SA 4.0: attribution appears on the About
page and the toggle notes the license. See
[www.tvmaze.com/api](https://www.tvmaze.com/api).

### MusicBrainz and iTunes

Both are keyless. MusicBrainz asks for a descriptive user agent and limits
clients to one request per second. iTunes Search is free and needs no
registration.

### Wikipedia

Used as a field enricher, not a primary match. It is especially useful when a
title in a non-Latin script is missing from TMDb's Latin-script search.

### NFO

An NFO file beside the media file is imported before any network call. It is
the right choice for a curated library or an offline installation. Mariner can
also export NFO files.

## Configuration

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

Environment variables follow the same pattern:

```
MARINER_PROVIDERS__TMDB__KEY
MARINER_PROVIDERS__TVDB__KEY
```

TMDb expects an API Read Access Token (v4 Bearer token); TVDb expects a v4
project API key. Keys can also be set from the admin Enrichment card, where
each key field has a **Test key** button. A key is never returned by the API;
the UI reports only whether one is set. Saving a rejected key returns `422`
and does not store it; a transient validation failure stores the key and logs a
warning for retry. Provider keys and provider enabled toggles apply immediately
without a restart.

## No-key installs

Without provider keys, scanned movies and shows still appear in library
browse, search, and detail with filename-derived titles, and they play. Show
detail renders the real seasons and episodes, with unnamed episodes shown as
"Episode N". The home screen keeps its artwork gate and explains when items
exist but nothing is ready to show. Use the **Unmatched without artwork** filter
in browse or search, or **Admin → Health → Unmatched without artwork**, to find
items that still need a match or artwork.

## Language

`enrichment.metadata_language` controls the language of titles, overviews,
genres, and cast names. It uses BCP 47 tags such as `en-US`, `fr-FR`, or
`de-DE`. The default is `en-US`.

The setting applies to the next enrichment, not to items that are already
matched. Changing it requires a server restart.

## Scheduled refresh

Matched movies and shows are refreshed on the `metadata_refresh` scheduled
task (seeded daily at 03:00 UTC; editable in **Admin → Scheduled tasks**).
A refresh re-resolves each due row by its stored provider id and updates
provider-sourced fields and artwork. Local metadata overrides and NFO rows or
sidecars are preserved, and failures are logged and retried with capped
exponential backoff (1, 2, 4, 8, then every 16 hours).

| Provider | Default max age |
|---|---|
| TMDb | 150 days (maximum 180, matching TMDb's six-month caching limit) |
| TVDb | Disabled (`0`) |
| TVmaze | Disabled (`0`) |

Set the ages under `[metadata_refresh]` in `mariner.toml` or the
`MARINER_METADATA_REFRESH__*` environment variables; see the
[configuration reference](/reference/configuration#metadata-refresh).
`GET /api/v1/admin/metadata/refresh/status` (admin only) reports recent
refreshes and failures.

## Manual matching

If the automatic match is wrong:

1. Open **Admin → Health → Needs review**.
2. Search by title or paste a provider id.
3. Pick the correct result and apply it.

A manual match is stored separately from the automatic one and survives a
rescan. Clearing it returns the item to automatic matching.

## Artwork

Poster and backdrop URLs come from the provider. By default, the server caches
the image locally, so the UI keeps working when the provider CDN is slow or the
instance is offline. The cache has a size budget and is evicted oldest first. Artwork for a provider
with a configured refresh max age is also evicted past that age.

## Attribution

The **About & Credits** page at `/about` (linked from the account menu and the
sign-in screen, and public) lists every metadata and subtitle source with the
required notices: the TMDb notice and logo, the TVDb notice and link, the
TVmaze CC BY-SA 4.0 credit, and subtitle provider credits. The same notices
ship in the repository `NOTICE` file and in every release tarball.

## Planned providers

Other catalogues have been evaluated, including Trakt, Discogs, Last.fm, and
Open Library. None are integrated yet. The project does not ship shared API
keys, so a new keyed provider needs a user-supplied key.

## Related

- [Libraries and scanning](/guide/libraries)
- [Configuration reference](/reference/configuration#providers)
- [Admin and jobs](/features/admin)
