# Your data on a shared TV

The packaged Mariner app connects to the server address you enter. Use a
server you trust and check the address before signing in. Use HTTPS:
plain HTTP can expose passwords, session tokens and viewing activity to
others on the network.

## What stays on the TV

**Stay signed in on this TV** is on by default. It saves the server
address, account ID and a session token in the app’s local storage.
Anyone who opens the app can use that session. Turn the option off before
signing in on a shared TV. The app does not save your password.

The larger text setting is local to the TV and can remain enabled after
sign-out. The app uses memory for recently viewed pages, artwork and
playback buffers. It does not offer offline downloads.

On servers with device pairing, the app generates a QR code locally.
It contains the server’s connection page address. The private code used
to check for approval stays in memory during pairing. Only approve a
code you can see on your own TV.

## What others can see

- **Your server** receives sign-in requests, searches, media requests,
  playback progress and changes to your profile, preferences and lists.
  Like other web services it can see connection details such as your IP
  address. The TV app has no separate analytics service.
- **Watch Together** can show your display name, avatar and chosen title
  in the room directory when you host. Participants can see who is in the
  room, readiness, playback changes, messages and reactions. People joining
  later can see recent messages.
- **Subtitle providers** can receive requests from the server when you
  search for external subtitles or preview a result. The preview does
  not add a subtitle file to the library.

## Leaving the TV

Choose **Sign out** in your account menu before handing the TV to someone
else. Closing the app keeps a remembered session. If the TV is unavailable
or sign-out fails, open **Sessions** on another signed-in device and revoke
the TV session. Signing out does not delete your server account or history.

Ask the person operating your server about logging, retention, configured
providers and deletion of server data. Your TV’s own services and keyboard
may have separate privacy settings.
