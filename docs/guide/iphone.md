# Watch on iPhone

The **iOS v1 release candidate** plays movies and TV shows from your Mariner
server. You need iOS 18 or later, a server account with a password and a
library you can access. These instructions use server v0.4.0.

## Get the app

If you already have the release candidate, go straight to sign-in. To build
from source on a Mac, follow the
[Xcode instructions](https://github.com/mariner-hq/mariner-apple-clients#run-mariner).
The native Mac and Apple TV clients are planned.

## Connect to your library

1. Open your server in Safari on the phone first. If you haven't set up a
   server yet, follow the [quick start](./quick-start.md).
2. In Mariner, enter the same base address, such as `https://media.example.com`.
   Leave off `/api/v1` and any page path. On a physical phone, `localhost`
   means the phone itself. In the simulator, `http://localhost:7797` reaches
   Mariner running on the same Mac.
3. Sign in with your server username and password. The app keeps the session
   in Keychain. It does not save your password.
4. Open **Libraries**, choose a movie or episode and tap **Play**. When you
   return, look for it in **Continue Watching** on Home.

If Safari cannot reach the server, check the address and
[network settings](./remote-access.md) before trying another password.
Use the web app for OIDC sign-in, guest links, music and server administration.

## Watch away from home

For streaming, use your server's HTTPS address. The player can switch from
direct play to an adaptive stream. You can also use Picture in Picture,
AirPlay or a [watch party](../features/watch-together.md).

For a trip without a connection, open a title and choose **Download**.
Wait for the copy to finish, then open it from **Downloads** in airplane
mode before leaving. Offline progress stays with that copy on the phone.
**Signing out removes that account's offline copies.**

[Report an iPhone issue](https://github.com/mariner-hq/mariner-apple-clients/issues/new?template=bug_report.yml)
