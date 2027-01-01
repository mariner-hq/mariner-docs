# Watch together

For remote controls and shared subtitles, see [Watch Together on TV](../guide/smart-tv.md#watch-together).

Watch together is a server-authoritative party. Everyone watches the same
stream at the same position, and anyone can pause, resume, or seek. There is no
host role: the party itself is the source of truth.

## Start a party

Open an item and choose **Watch together**. The lobby opens with you in it.

- Invite people by sharing the party link or letting them find it on the item
  page.
- Everyone marks themselves **Ready**.
- Start needs at least two people who are present and ready.
- When the room starts, every member is taken to the player.

If a room already exists for the item, **Watch together** joins it instead of
creating a second one. The item page shows **Join, N watching** while a room is
live.

## How synchronization works

A client never sends its position. It sends an intent: play, pause, or seek.
The server updates the shared timeline and broadcasts it to the room.

After reconnecting, the Web player checks the current room state. If that
request fails temporarily, it retries after 1, 2, 4 and 8 seconds. This lets
the player catch a missed pause even when nobody presses another control.
Leaving the room cancels recovery.

- While playing, the server sends a heartbeat once per second. A client only
  corrects itself when it drifts more than 2.5 seconds from the shared
  position.
- A pause or seek re-anchors everyone immediately. While paused, clients snap
  to the same frame rather than tolerating a visible offset.
- A far seek that falls outside the prepared stream makes the server mint a new
  session at that position, and every client reattaches.
- A party ends when the last member leaves, not when the file finishes. If the
  transcode completes, the room keeps playing its tail from disk and dissolves
  when the seats empty.

The UI names the actor when the room is paused, for example "paused by Sam",
so a pause is never anonymous.

## Playback history

Playback status is recorded server-side for every connected seat from the party
timeline. Position and completion are checkpointed about every 10 seconds while
the room plays, and snapshotted on pause, seek, leave, and disconnect. The party
player never writes playback state from the browser. Starting a party does not
clear an existing completed status or play count, and solo playback persistence
is unchanged.

## Presence and the disconnect grace

A member is counted as watching only while their player is connected. The
connection itself is the liveness signal.

- A browser tab that closes or loses its connection starts a 30-second grace.
- Reconnecting inside the grace restores the seat with no action.
- After the grace, the seat is removed.
- A member parked on the lobby of an already-live room is not counted as a
  watcher and does not keep the room alive.

A party supports one seat per account. A second device gets an
"already in this party" message.

## Chat and reactions

A live room has a chat channel and a fixed set of quick reactions. Messages are
in-memory only and disappear with the room. Reactions appear over the video and
also land as a chat line, so the record is accessible and readable.

Chat is not persisted, searchable, or moderated beyond length and rate limits.

## Joining late

A late joiner lands at the current position, including when the room is paused.
The player attaches to the shared session and does not mint its own.

If a member is removed or loses access to the item, their seat is removed and
their stream stops. Membership checks run per request, so access changes take
effect on the next request, not on bytes already sent.

## What is not included

- Multi-item queues. A party is one item.
- Guest participation through share links.
- Host controls or moderator powers.
- Device handoff or casting.
- Persistence across a server restart. Rooms are in memory.

## Requirements

- Everyone must be signed in with access to the item.
- Parental controls are checked at join and for the whole session. A PIN
  override in one browser does not raise the shared room's ceiling.
- The server must have a free transcode slot. A party uses one HLS session.

## Related

- [Playback and streaming](./playback.md)
- [Users and profiles](./users.md)
- [Realtime events](../reference/events.md)
