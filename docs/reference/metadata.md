# Metadata providers

Mariner matches items against external catalogues to get titles, descriptions,
genres, cast, ratings, and artwork. Providers are configured per library type,
so movies can prefer TMDb while TV prefers TVDb.

## How matching works

1. **Parse the filename** for a title, year, season, and episode.
2. **Check for a local NFO file.** If one exists, it wins.
3. **Try each match provider in order.** The first successful match wins.
   The chain stops on a miss or an empty result, not on a provider error or a
   rate limit, so a temporary failure does not silently mislabel an item.
4. **Run field enrichers.** These add fields that a match provider did not have,
   such as an overview or an alternate language.
5. **Download artwork** into the local cache.

Every item records its provider, provider id, match confidence, and whether
the title came from a filename fallback. Items with a weak or missing match land
in **Admin → Health → Needs review**, where you can search manually.

## Providers

| Provider | Library types | Key | Role |
|---|---|---|---|
| TMDb | Movie, TV | Yes | Primary movie catalogue, TV fallback |
| TVDb | TV, Movie | Yes | Primary TV catalogue, extended seasons and cast |
| MusicBrainz | Music | No | Primary music catalogue |
| iTunes Search | Music | No | Music fallback and artwork |
| Wikipedia | Movie, TV, Music | No | Overview and multilingual fallback |
| NFO | All | No | Local file, zero network |
| ffprobe | All | No | Technical metadata, not a catalogue |

### TMDb

A free key is available from a TMDb account. TMDb asks clients to respect its
rate limits and `429` responses. The API is documented at
[developer.themoviedb.org](https://developer.themoviedb.org/docs).

### TVDb

TVDb offers free keys for small projects and paid tiers above its revenue
threshold. Attribution is required. See
[thetvdb.com/api-information](https://thetvdb.com/api-information).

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

Keys can also be set from the admin Enrichment card. A key is never returned by
the API; the UI reports only whether one is set.

## Language

`enrichment.metadata_language` controls the language of titles, overviews,
genres, and cast names. It uses BCP 47 tags such as `en-US`, `fr-FR`, or
`de-DE`. The default is `en-US`.

The setting applies to the next enrichment, not to items that are already
matched.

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
instance is offline. The cache has a size budget and is evicted oldest first.

## Planned providers

Other catalogues have been evaluated, including Trakt, Discogs, Last.fm, and
Open Library. None are integrated yet. The project does not ship shared API
keys, so a new keyed provider needs a user-supplied key.

## Related

- [Libraries and scanning](/guide/libraries)
- [Configuration reference](/reference/configuration#providers)
- [Admin and jobs](/features/admin)
