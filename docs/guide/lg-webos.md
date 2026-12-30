# Install the LG webOS preview

You need a computer on the same network as the TV, an LG Developer account
and a [compatible server](../reference/tv-compatibility.md). This is a
Developer Mode installation. Keep your developer keys private.

1. Install the [webOS CLI](https://webostv.developer.lge.com/develop/tools/cli-installation)
   and run `ares-config --profile tv`. Follow the [TV source build](https://github.com/mariner-hq/mariner-tv-web-clients#build-from-source)
   through verification, then run `pnpm package:webos` in the checkout.
   Find the resulting `.ipk` in `dist/`.
2. Install LG's [Developer Mode app](https://webostv.developer.lge.com/develop/getting-started/developer-mode-app)
   on the TV. Sign in, enable Developer Mode and reboot.
3. Run `ares-setup-device` on the computer. Add the TV as `tv` using
   its IP address, port `9922` and SSH user `prisoner`. Enable **Key Server**
   in the TV app. Run `ares-novacom --device tv --getkey` and enter the
   passphrase displayed on the TV.
4. Replace `PACKAGE.ipk` with the generated file path and run:

```sh
ares-install --device tv PACKAGE.ipk
ares-launch --device tv blue.mariner.tv
```

[Sign in and start watching](./smart-tv.md#signing-in). If installation times
out, check the TV is awake, its address still matches and the developer session
is active. Extend the session before expiry. Disabling Developer Mode removes
development apps.

To update, build and install the newer IPK with the same app ID. To remove
Mariner, sign out and run `ares-install --device tv --remove blue.mariner.tv`.
