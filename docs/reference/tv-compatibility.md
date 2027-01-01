# TV compatibility

The [TV preview](../guide/smart-tv.md) targets Samsung Tizen 4.0 and LG webOS
4.x or newer (2018 onward). Model year alone cannot establish compatibility.
Check the installed OS and the server's features before installing.

| Platform | Evidence for the development preview |
| --- | --- |
| [LG webOS](../guide/lg-webos.md) | LG 65UR73006LA, SDK 10.3.2: 1080p H.264 and short 1080p and 4K HEVC Main 10 streams played on the TV. |
| [Samsung Tizen](../guide/samsung-tizen.md) | Emulator package built and tested in desktop Chrome. Emulator execution and physical TV checks are pending. |

The [device results](https://github.com/mariner-hq/mariner-tv-web-clients/blob/main/docs/platforms.md#physical-tv-results)
describe specific builds. HDR panel activation, surround sound output and
long sessions need separate testing. **Device information** reports formats
the player advertises; actual files can have different profiles and bitrates.

## Server access

The TV needs an account, access to a library and an HTTPS server address
it can reach directly. Use a trusted certificate and the final address
without a path or redirect. The packaged apps use bearer authentication.
If the TV enforces cross-origin restrictions, the deployment must permit
the app's actual origin and authorization preflight requests. A `null`
origin can represent many unrelated apps. Never trust it as proof of identity.
See [deployment checks](https://github.com/mariner-hq/mariner-tv-web-clients/blob/main/docs/platforms.md#connecting-to-a-server).

## Playback and optional features

The preview streams movies and episodes via HLS and requires Media Source
Extensions. Development builds can also use Direct Play or MP4 remux
for compatible solo titles over HTTPS. Offline downloads and parental PIN unlocking are
unavailable. The server enforces the profile's rating limit.

| When the server lacks… | What happens on TV |
| --- | --- |
| Device pairing | Use your username and password. |
| Playback grants or versioned playback sync | Solo playback uses HLS. |
| HLS audio selection | Playback uses the default audio track. |
| HDR output | Playback stays in SDR. |
| Ranked recommendations | The TV looks for titles in the same genre when possible. |
| Artwork thumbnails | The TV can use original artwork. |
| Versioned playback sync | Resume uses the older progress service with fewer safeguards against competing saves. |

See [playback controls](../guide/smart-tv.md#playback) and
[privacy on a shared TV](./tv-privacy.md).
