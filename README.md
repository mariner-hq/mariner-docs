# mariner-docs

The Mariner documentation site, built with [VitePress](https://vitepress.dev).

## Development

```bash
pnpm install
pnpm docs:dev      # http://localhost:5173
```

## Build

```bash
pnpm docs:build    # docs/.vitepress/dist
pnpm docs:preview
```

## Structure

- `docs/guide/` install, configuration, and operation guides
- `docs/features/` what the product does
- `docs/reference/` configuration, media, metadata, API, and events
- `docs/.vitepress/` site config, theme, and the Scalar API component
- `docs/public/` logos, theme screenshots, examples, and the OpenAPI document

## API reference

`docs/reference/api.md` is the hand-written overview. The full interactive
reference is a standalone page at `docs/public/api.html`, so it opens outside
the docs chrome and keeps the Markdown journey intact. It reads
`docs/public/openapi/spec.json`, which is copied from the server repository.
Refresh it after an API change:

```bash
node scripts/sync-api.mjs
```

The script also normalizes typographic dashes so public pages stay in plain
punctuation.

`docs/public/scalar/scalar-api-reference.js` is the vendored Scalar API
reference browser bundle (MIT licensed, https://github.com/scalar/scalar). It
is served from the docs origin so the standalone reference needs no CDN at
runtime. The rest of the site does not load Scalar at all.

## Relationship to the server repository

Code-coupled documentation stays in `mariner-server`: architecture, testing,
benchmarks, chaos testing, and the threat model. Everything a user or operator
reads lives here.
