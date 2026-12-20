# Contributing to Mariner documentation

If you got stuck, tell us the page, the step and what you saw. [Open a documentation issue](https://github.com/mariner-hq/mariner-docs/issues/new/choose) or send a small correction directly.

## Make a change

1. Branch from `main`. Put tasks in `docs/guide/`, product behaviour in `docs/features/` and exact settings or contracts in `docs/reference/`.
2. Check claims against the released version. Label release candidates and planned features explicitly. Use examples with no private paths, credentials or media details.
3. Link to existing explanations using relative Markdown links. Preserve published headings and URLs. Add new pages to `docs/.vitepress/config.mts`.
4. For API updates, run `pnpm docs:sync-api` with the matching server checkout at `../mariner-server`. Do not edit the generated specification by hand.

## Check your work

```sh
pnpm install --frozen-lockfile
pnpm docs:dev
```

Read the page in light and dark mode, follow the steps and check its links. Stop the dev server and run `pnpm docs:build`. In your pull request, name the affected page and the version you checked.

[Community guidelines](https://github.com/mariner-hq/.github/blob/main/CODE_OF_CONDUCT.md) · [Support](https://github.com/mariner-hq/.github/blob/main/SUPPORT.md) · [Security](https://github.com/mariner-hq/.github/blob/main/SECURITY.md)
