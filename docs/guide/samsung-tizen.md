# Install the Samsung Tizen preview

The Samsung client is a development preview. Physical Samsung testing is
pending. Check [compatibility](../reference/tv-compatibility.md) first.

## On a TV

1. Install Tizen Studio with the TV Extension and Samsung Certificate
   Extension. Follow the [TV source build](https://github.com/mariner-hq/mariner-tv-web-clients#build-from-source)
   through verification. The project is in `dist/tizen`.
2. Follow [Samsung's TV connection guide](https://developer.samsung.com/smarttv/develop/getting-started/using-sdk/tv-device.html).
   Open Apps, enter `12345`, enable Developer Mode, enter the computer's IP
   and restart the TV. Connect from Device Manager on the same network.
3. Create a [Samsung certificate profile](https://developer.samsung.com/smarttv/develop/getting-started/setting-up-sdk/creating-certificates.html)
   with an author certificate and a distributor certificate covering your
   TV's device ID (DUID). Back up the author certificate privately for updates.
   Choose **Permit to install applications** for your TV in Device Manager.
4. Follow the [signing and installation commands](https://github.com/mariner-hq/mariner-tv-web-clients/blob/main/docs/platforms.md#samsung-tizen)
   with your profile and target. Open Mariner and [sign in](./smart-tv.md#signing-in).

If the TV rejects the package, check the distributor certificate includes
this TV and the profile is selected. An emulator-signed WGT cannot be used
on a physical TV. For updates, reuse the author certificate and application
ID. To remove the app, sign out and delete Mariner from the TV's Apps menu.

## In the emulator

Start a [TV emulator](https://developer.samsung.com/smarttv/develop/getting-started/using-sdk/tv-emulator.html)
in Tizen Studio. Use the SDK emulator profile to package `dist/tizen`
and install the WGT on the emulator target. Use a disposable account.
Emulation cannot confirm playback performance on your TV.
