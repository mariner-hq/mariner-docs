# Parental controls

A parental control is a maximum content rating on an account. It is enforced
at the query layer, so restricted content does not appear in listings, search,
or playback, not only in the UI.

## Rating scale

Mariner maps the common US systems onto five levels:

| Level | MPAA movies | US TV |
|---|---|---|
| 1 | G | TV-Y, TV-Y7, TV-G |
| 2 | PG | TV-PG |
| 3 | PG-13 | TV-14 |
| 4 | R | TV-MA |
| 5 | NC-17 | |

A rating outside this table is treated as exceeding any configured ceiling.
That is conservative on purpose: if Mariner cannot interpret a rating, it hides
the item.

An item with no rating data passes. Enforcement needs data, and hiding every
unenriched item would empty a restricted account during a first scan.

## TV is rated at the show level

Providers rate a series, not each episode. Mariner therefore checks both the
episode's rating and its show's rating. A restricted show cannot leak an
episode through a listing, search result, next-up card, or stream.

## Where it applies

The same rule is applied to:

- Library, genre, person, and collection listings.
- Search results and their totals.
- Favorites, continue watching, and up next.
- Shows, seasons, artists, and albums.
- Item detail, stream, HLS, subtitles, technical info, and playback state.
- The enrichment and metadata override endpoints.
- Adding an item to favorites or a collection.

Aggregate counts on list pages, such as the number of items in a library, are
not filtered. They are metadata, not content.

## Setting a ceiling

Admins set the ceiling on the user record:

```
PUT /api/v1/users/{id}
{
  "max_content_rating": "PG-13",
  "pin": "1234"
}
```

An unknown rating returns `422`. Setting `max_content_rating` to null removes
the ceiling.

## PIN override

A user with a PIN can lift the ceiling for the rest of the current session:

```
POST /api/v1/auth/pin-override
{ "pin": "1234" }
```

The override lasts until the session ends and never changes the stored
ceiling. It affects only the session that entered it. A shared watch party
enforces the stored ceiling for every member, so an override does not raise a
room's limit.

Brute-force protection: five consecutive wrong attempts lock the PIN for the
account for five minutes. The lock survives re-login. A successful entry clears
the counter.

Admins are never restricted.

## What a restricted account sees

- No matching item in any list.
- A direct request for a hidden item returns `404`, the same as a missing item.
- No next-up suggestion that would cross the ceiling.
- No stream, subtitle, or preview for a hidden item.

## Limits

- Regional rating systems are not mapped. Unknown ratings are blocked, which
  may hide content unnecessarily outside the US.
- The ceiling is per account, not per time of day.
- No screen-time limits yet.
- No separate PIN per library.

## Related

- [Users and profiles](/features/users)
- [Guest sharing](/features/guest-sharing)
- [Metadata providers](/reference/metadata)
