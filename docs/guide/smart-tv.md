# Watch on Samsung and LG TVs

The Mariner TV development preview plays movies and episodes from your own
server. It requires a computer for installation. Neither app is in a TV store.

1. Check [TV and server compatibility](../reference/tv-compatibility.md).
2. Install the preview for [LG webOS](./lg-webos.md) or [Samsung Tizen](./samsung-tizen.md).
3. Enter the server address, including `https://` and any port. Use the
   address of the server itself, without a path. Sign in, open a library
   on Home and choose a movie to play.

Use the directional pad to move, OK or Enter to select, and Back to close
a menu or return to the previous screen. At the root, Back asks before exiting.
On a shared TV, review [what stays signed in](../reference/tv-privacy.md).

## Signing in

Use your Mariner username and password. The interface follows the TV language
unless you choose a profile language. On servers with device pairing, choose
**Connect a device**. Scan the QR code or open the displayed address on
your phone. Sign in, enter the TV code and approve the connection within
five minutes. The QR code contains only the address. Password sign-in
remains available. Use **Sessions** in your profile to sign out another session.
Open your account menu to switch between dark and high contrast or sign out.
**Stay signed in** is on by default in the TV packages. Turn it off on a
shared TV. The app saves an origin-bound session token in local storage and
never stores passwords. Exiting keeps
a remembered session. If sign-out or switching accounts warns that this
TV may sign in again, revoke the TV session from another device.

## Home and libraries

Browse libraries and
collections, search by title, open movies and episodes, and add or remove
favorites. Back returns to the selected card even when its row has changed.

Home features a title from Continue Watching or Up Next, then falls back
to a daily selection of featured movies and shows. The highlighted title
stays in its original row. Move along the top Continue Watching or Up Next
row to preview a title. Press Up to reach its playback controls. Back from
a Home row returns to the navigation bar. When you return to Home after
the app was in the background, the rows refresh to reflect recent viewing
on other devices. Returning to a movie or episode’s details also refreshes
its resume point and watched status. Series and season pages check which
episode to play next on return or when you select **Refresh**.

Open a library directly from Home to search
within it. Page Up and Page Down move between result pages on keyboards.

## Search and organization

Use the shortcuts in Search to find recently added, highly rated or
unwatched titles. Search by title or person, browse genres, and follow cast and crew credits
to other titles. Filter People by role or sort by name, credit count or
latest credit. Movies and series show related titles ranked by the server, with a
genre fallback on older servers. **Media info** shows the source format,
resolution, audio tracks and embedded subtitles when available. Subtitle
rows include the title, format and any Forced or SDH (subtitles for deaf
and hard-of-hearing viewers) labels supplied by the server.
Filter libraries by year, watch status or favorites. Switching tabs
keeps your place during the session. Select the current tab to return to
its first screen.

Use **Collections** to group movies, shows and episodes or create a smart
playlist. Set rules for watch status, year, genre, title or days since a
title was added. Match all or any rules. Playlists with rules the TV
cannot edit remain available to browse. If a rule is incomplete, saving
returns focus to that rule.

## Playback

In development builds, the TV can play compatible SDR movies and episodes
directly. If the TV supports the video and audio but needs a different
container, Mariner can repackage them as MP4 without re-encoding. Both
options require HTTPS, playback grants and versioned playback sync.
Older servers and Watch Together use HLS. If native delivery fails, the
TV can switch to HLS at your current position.

Press Up from the
player controls to scrub, Left or Right to preview a position, and Select
to jump. The timeline shows buffered video, chapter names and preview images
when available. A centered Mariner lighthouse appears while video loads
or buffers, including in Watch Together. If playback stalls for eight seconds, **Try again** lets you
restart the stream. If a jump fails before playback resumes, retry returns
to the requested time. Pressing Pause or Play/Pause while the stream loads or leaving
the app keeps the video paused until you press Play. Seeking, selecting
a chapter or skipping an intro while paused also preserves the pause.
Forward and Rewind move ten seconds per press. The TV uses buffered
video first. For longer jumps it can fetch segments
from the same stream. A jump outside the available stream can take longer.
While paused, the app checks in with the server to keep the stream available.
After sleep, press Play once to continue. If the TV lost the stream, the app
tries to reconnect at your last position. Playback can take a few seconds
to resume. **Try again** is available if recovery fails or stalls.

Press Down from the playback buttons to change speed or choose
from the stream's available quality levels. Auto lets the player adjust
quality as bandwidth changes. Back closes an open menu or stops playback.

### Subtitles

Choose a text subtitle track and adjust size, color and timing for the
current video. To change the preferred language across devices, open
your profile, select the current **Subtitle language**, choose a language
from the grid and select **Save**. Back closes the grid without selecting.
Selecting a supported bitmap track restarts
the stream at the current position with subtitles burned into the video.
Changing audio or subtitles while paused keeps the video paused.

In **Subtitles**, choose **Find subtitles for this playback only** to
search the providers configured on your server. Select a result to try it
with the video. The TV keeps one preview in memory until you leave the
title. It does not add a track to the library. You can switch back to
an existing track or **Off**. If provider search is disabled on the server,
the existing tracks still work.

### Episodes and autoplay

Chapters, Skip intro, Skip credits and Next episode appear when available.
The **Start over** preference also applies to the next episode, including autoplay.
With **Ask**, opening a series episode or advancing to a partially watched
episode offers Resume and Start over. Selecting an explicit Resume or
Start over button on Home or in details goes straight to playback.
Series and season pages offer the matching episode
from Continue Watching or Up Next, falling back to the first available
episode for a new series.

In your profile, **Autoplay next episode** controls whether the next
episode starts automatically. Set **Countdown** to 0–30 seconds. Zero
starts the next episode immediately. Otherwise the bar fills as the seconds
count down. Press Back, Pause or Play/Pause to cancel. When autoplay is
off or no next episode is available, **When playback ends without autoplay**
lets you stay on the end screen, return Home or open details.

## Profiles

If your profile has a **Rating limit**, the TV displays it in your profile.
Your server enforces the limit. The TV does not offer a PIN override because
the current server unlocks the whole session, which can stay signed in
across app restarts.

Open your profile to change your avatar, display name, theme or password, manage linked devices,
review your playback activity, see viewing statistics or
change playback, subtitle and Home preferences. Choose English, Spanish,
French, German, Portuguese or Arabic. Save each changed setting individually.
Back discards the unsaved change on the focused setting.
Reset restores the server default for that setting across devices.
Open **TV guide** in your profile for remote shortcuts. **Easy reading**
enlarges titles, descriptions and profile text on this TV. The setting
applies to everyone using the TV and stays local.

In **Theme**, press Up or Down to compare color samples. The sailboat
illustration changes with the highlighted theme. Press Select to save
it to your profile or Back to cancel. Custom server themes
use Mariner Dark on the TV. Playback and Watch Together keep their own
colors and support high contrast.

## Watch Together

Choose **Watch Together** in the top navigation. Select **Create party**
to pick from Home, browse movies and series, or search for a title.
You can also create a party from a movie or episode’s details.

If you're already in the room on a computer, select the same room on
the TV without leaving on the computer first. Both devices share one
seat, so you still need another account to start. Leaving the room on
the computer can remove that shared seat. Back on the TV disconnects
only the TV when it joined through an existing seat.

Ask friends on the same server to open **Watch Together** and select
**Join** on your room. The directory checks for new rooms every 15 seconds
while visible. The lobby shows who’s connected. Each viewer selects **Ready**.
Once at least two viewers are present and everyone is ready, select **Start**.
Play, pause and seeking affect the group. Text subtitles are local to your TV.
When a title has image-based subtitles, **Subtitles for everyone** changes
the video stream for the whole room. Choose **Off** there to remove them.
Use **Only me** to adjust your own text subtitles independently.
If the video ends early or keeps buffering for eight seconds, **Try again**
reconnects your TV to the shared stream without pausing or seeking for
anyone else.
Open **Chat** during playback to send a message or reaction. Back closes
chat and keeps an unsent draft. When controls are hidden, press an arrow
to reveal them or Select to pause. Press Back from the controls to leave.

When the TV backgrounds the app, it disconnects from the room without
pausing everyone else. On return it checks membership and the current
playback position before loading video. If the server has released your
seat, open Watch Together again to join an available room.

## Server capabilities

Playback requires Media Source Extensions and a
server capable of starting HLS sessions. In solo playback, **Audio**
appears for titles with multiple tracks on servers that advertise HLS
audio selection. Changing tracks restarts the stream at your current position.

Solo playback starts in SDR. For HDR sources, **HDR** appears when the
server can provide HEVC and the TV reports both a high dynamic range display
and HEVC Main 10 playback support. Select it to request HDR for this playback.
The label reports the server's output, including SDR if the server falls back.
Select it again to return to SDR. If the stream fails, choose **SDR** to
recover at the current position. The label cannot confirm the panel mode.

On servers with playback sync, **Clear viewing progress** removes a movie
or episode's resume point and watched status while keeping lifetime statistics.
On servers with playback sync, an older player stops
saving progress when a newer session takes over. If a save loses its
connection, the TV confirms that save on the next attempt before sending
a newer position. If you leave during an outage, the TV retries an unconfirmed
save when you reopen the title in the same app session. Closing the app or
signing out clears local retries.

## Troubleshooting

- **Cannot connect:** Open the same HTTPS address on a phone on the TV's
  network. If it works there, ask the host to check the certificate chain,
  redirects and [access for packaged TV apps](../reference/tv-compatibility.md#server-access).
- **Missing Audio or HDR control:** Check **Media info** for source tracks
  and **Device information** on the sign-in screen for decoder reports.
  See [server capabilities](#server-capabilities) for the other requirements.
- **Playback stalls:** Choose **Try again**. If the problem recurs, lower
  quality when multiple levels are available. For HDR failures, choose **SDR**.
- **Still stuck:** [Report a TV issue](https://github.com/mariner-hq/mariner-tv-web-clients/issues/new/choose)
  with the model, OS, server and app versions, and steps to reproduce.
  Remove server addresses, account details and private media from screenshots.
