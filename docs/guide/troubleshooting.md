# Troubleshooting

For Samsung Tizen or LG webOS, start with [TV connection and playback issues](./smart-tv.md#troubleshooting).

Start with the three checks that answer most questions:

```bash
curl -fsS http://127.0.0.1:7797/api/v1/health
curl -fsS http://127.0.0.1:7797/api/v1/health/ready
docker compose logs --tail=200 mariner
```

`/health/ready` names the missing dependency when it returns `503`. The logs
show the startup probe result for hardware, the database path in use, and any
provider or ffmpeg failure.

## The server is not reachable

| Check | Fix |
|---|---|
| Is the process running? | `docker compose ps` or `systemctl status mariner` |
| Is it bound to the right address? | In Docker set `MARINER_SERVER__BIND_ADDRESS=0.0.0.0` |
| Is the port published? | `ports: ["7797:7797"]` |
| Is a proxy in front? | Check the proxy target and `public_url` |
| Is the browser on the right URL? | Use `https://` when a proxy terminates TLS |

If `curl` on the server works but a remote device does not, the problem is the
network or the proxy, not Mariner.

## Login works but the session does not stick

The session cookie is `HttpOnly`, `SameSite=Lax`, and marked `Secure` for HTTPS
requests or an HTTPS `public_url`. A browser will not send a `Secure` cookie over plain HTTP.

- Use HTTPS end to end.
- Set `MARINER_SERVER__PUBLIC_URL` to the external URL.
- Make sure the proxy sends `X-Forwarded-Proto: https`.
- Add the proxy IP to `trusted_proxies` so Mariner trusts that header.

## ffmpeg or ffprobe is missing

The single binary exits at startup with a banner naming the missing tools.
Install ffmpeg and ffprobe on `PATH`, then restart. The Docker image already
contains both.

`/health/ready` returns `503` with `ffmpeg` or `ffprobe` in the message when
the binary is present but not executable or not on the service user's `PATH`.
`PATH` for systemd is not the same as your shell `PATH`.

## Hardware transcoding is not used

1. Confirm the container can see the device. For NVIDIA,
   `nvidia-smi` inside the container should list the GPU. For VAAPI,
   `/dev/dri/renderD*` must exist.
2. Confirm the startup probe passed. The log says
   `hardware encoding unavailable: <reason>` when it did not.
3. Check the driver floor. NVENC needs a host driver of 530.41.03 or newer.
4. Check permissions. VAAPI needs the render group, not only the device node.
5. Restart after changing hardware settings. They are read once at boot.

A real encode is the only proof:

```bash
docker exec mariner ffmpeg -f lavfi -i testsrc=duration=0.2:size=320x180:rate=30 \
  -pix_fmt yuv420p -c:v h264_nvenc -frames:v 1 -f null -
```

## Playback stutters or buffers

- Check whether the server is transcoding. Direct play and remux use almost no
  CPU; HLS uses one core per session or a hardware encoder.
- Check the transcode concurrency. The default is one HLS session at a time,
  and one per user. A second tab waits with `503` until a slot frees.
- A 10-bit source always transcodes. That is intentional; browsers render
  high-bit-depth video unreliably.
- A slow disk or network share shows up as slow seeks and buffering. Test with
  a local file.

If hardware encoding is configured but the CPU is busy, the probe probably
failed and Mariner is using software. See the previous section.

## A file shows black video with sound

This is usually a pixel-format mismatch between the decoder and encoder.
Try [SDR output](../features/playback.md#hdr-and-sdr) first. If it happens on a specific file, note the codec, bit depth, and color
metadata from the item's technical info and check the server log for the
transcode command and encoder error.

## No subtitles appear

- Embedded PGS and DVD tracks need [burn-in](../features/subtitles.md).
  Try a text track if the player cannot start a transcode.
- Text tracks are converted to WebVTT on first use and cached. The first
  request for a large embedded track can take a few seconds.
- Sidecar files must share the media name, for example `Movie.en.srt`.
- Provider search requires at least one provider key and the provider toggle
  enabled.

## A scan finds nothing

- The library path is the path inside the container, not the host path.
- The server user can read the directory and the files.
- The library type matches the content. A movie library does not create TV
  shows.
- The files have a usable title. Numeric-only filenames are skipped.
- Check **Admin → Media health** for missing files, **Needs review**, and
  **Unmatched without artwork** for items whose metadata match failed.

## Metadata is missing or wrong

Open **Admin → Media health → Needs review**, or **Unmatched without artwork** for
items with no provider match and no artwork. Use the manual search to find the
right title or paste a provider id, then apply it. A manual match survives a
rescan. The **Unmatched without artwork** filter is also available in library
browse and search.

Common causes:

- The filename has an unusual title or a non-Latin script.
- The release year is missing and the provider returns several matches.
- The item is not enriched because no provider key is configured. Without a
  key, items still appear with filename titles and play; the home screen
  explains when items exist but nothing has artwork. Add a key under
  **Admin → Settings → Enrichment**.

## A guest link stopped working

Guest links can be expired, revoked, or deleted. The guest page distinguishes
the three. A revoked or expired token returns `401`; a token used outside its
scope returns `403`. Create a new link under **Admin → Shares**.

## Real-time updates stop

The event stream is a hint channel, not a source of truth. If it drops, the
client reconnects and refetches. A proxy that buffers `text/event-stream` will
stall it; disable buffering.

The viewer stream admits 64 connections total and 8 per account. Beyond that
it returns `503` with `Retry-After: 5`.

## The database is locked or corrupt

SQLite uses WAL mode and one writer. A long backup or restore does not block
reads. If the server reports a corrupt database, stop it and follow
[Backups and recovery](./backups.md#recover-a-corrupt-database).

Do not copy a live `mariner.db` while the server is writing. Use the backup
action, which uses SQLite's online backup API.

## Still stuck

Collect:

- The output of `/api/v1/health/ready`.
- The last 200 log lines.
- The server version and deployment method.
- The technical info of the affected item.

Open an issue at
[github.com/mariner-hq/mariner/issues](https://github.com/mariner-hq/mariner/issues).
