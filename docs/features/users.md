# Users and profiles

An account is a credential. A profile is the viewer. Mariner keeps them
separate so an account can have a display name, an avatar, a persona, and
preferences without touching authentication.

## Accounts

An account owns:

- Username and password hash.
- An optional PIN hash for parental override.
- The admin flag.
- Sessions and devices.

Admins create accounts from **Admin → Users**. The first account created on a
fresh server is an administrator. There is no open registration after that.

Per-account options:

| Option | Meaning |
|---|---|
| Admin | Full access to every library and every admin page |
| Library access | Which libraries a non-admin can see |
| Content ceiling | The highest content rating the account may view |
| PIN | A 4 to 8 digit code that can lift the ceiling for one session |

## Profiles

Every account has exactly one profile, created in the same write. A profile
owns:

- Display name.
- Persona: `standard`, `kid`, or `grandparent`.
- Theme override.
- Avatar.
- Preferences.

Open the profile menu and choose **Help** to replay the quick tour on your
current page. Closing the tour returns you to the same place, including in
the admin area.

There is no profile switching. The 1:1 relationship is deliberate: content
rows are keyed by account id, and a second profile would require re-keying all
of them.

Personas change the default appearance:

| Persona | Default theme |
|---|---|
| `standard` | The server-wide active theme |
| `kid` | The Kid palette; restricted navigation and hidden ratings apply with every palette |
| `grandparent` | The server-wide active theme; Easy Reading can be enabled separately |

A user can override the theme package, but the kid persona always hides rating
text regardless of the chosen theme.

## Avatars

Avatars are built-in art, not uploads. If a profile has no avatar, the client
shows the initials of the display name. An unknown avatar key falls back to
initials.

## Preferences

| Key | Default | Meaning |
|---|---|---|
| `playback.autoplay_next` | `true` | Start the next episode automatically |
| `playback.next_up_wait` | `10` | Seconds the next-up card counts down, 0 to 30 |
| `playback.on_finish` | `stay` | `stay`, `home`, or `details` when there is no next episode |
| `playback.resume_behaviour` | `ask` | `ask`, `resume`, or `restart` |
| `playback.default_volume` | `70` | Starting volume, 0 to 100 |
| `subtitles.default_mode` | `always` | `off`, `always`, or `foreign_audio` |
| `subtitles.preferred_language` | empty | ISO 639-1 language |
| `subtitles.prefer_forced` | `false` | Prefer forced subtitle tracks |

Preferences are presentation state. They are never used for authorization.
The server validates every key and value before writing, and an unknown key or
out-of-range value returns `422`.

## Self-service

The `me` endpoints are scoped to the session and take no target id:

| Endpoint | Purpose |
|---|---|
| `GET /api/v1/auth/me` | Current user and embedded profile |
| `PUT /api/v1/me/profile` | Display name and avatar |
| `PUT /api/v1/me/password` | Change password and revoke other sessions |
| `GET/PUT/DELETE /api/v1/me/preferences[/{key}]` | Read, set, or reset preferences |
| `GET /api/v1/me/stats` | Watch totals |
| `GET/DELETE /api/v1/me/sessions[/{id}]` | List or revoke sessions |
| `PUT /api/v1/me/theme` | Choose a theme or follow the system default |

A foreign session id returns `404`, not `403`, so the endpoint does not confirm
that someone else's session exists.

## Devices

A device groups sessions from one browser or app installation. The client
stores a server-issued device token, and the device can be renamed, merged,
revoked, or signed out from **Admin → Devices** or the user's own device list.

Revoking a device removes its sessions without deleting the account.

## What is not included

- Multiple profiles per account.
- Avatar upload.
- Profile switching.
- Per-profile audio track memory.
- Screen-time scheduling.

## Related

- [Parental controls](/features/parental-controls)
- [Themes and appearance](/features/themes)
- [Guest sharing](/features/guest-sharing)
