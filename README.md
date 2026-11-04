# DSH Community Plugins

An index of plugins for [DeepSeek Harness](https://github.com/deepseek-ai) (DSH), published in the plugin market format the Harness reads from **Plugins → Discover**.

Adding it takes one URL — no clone, no local path:

```
https://raw.githubusercontent.com/enderdev01/dsh-plugins/main/index.json
```

## Add the index to DSH

1. Open **Plugins** in the sidebar and select **Discover**.
2. Select **Add index source** (or **Manage index sources…** in the market menu).
3. Paste the URL above and confirm. The market becomes the selected source.

Entries then install with the normal flow: open a card, choose a version, **Install**, then **Enable now**.

## Plugins

| Plugin | What it does | Category | Source |
|---|---|---|---|
| [`dsh-nan-plan`](https://www.npmjs.com/package/dsh-nan-plan) | Shows how many tokens of your NaN inference plan are left this period, under the chat composer. | Usage & cost | npm |

## Submit a plugin

Requirements:

- It is installable from npm, or from a public Git repository pinned to a commit.
- Its `package.json` declares a bundle patch: `"dsh": { "bundle": { "patch": "./cordis.patch.yml" } }`.
- It ships a README explaining what it does, and it does not read or transmit credentials it was not given.
- Display metadata is honest: a real title, a one-line description, and an icon you have the right to redistribute.

Steps:

1. Add an entry to [`plugins.json`](plugins.json) under `plugins`.
2. Run `npm install` once, then `npm run build` — this fetches the published versions from the registry and rewrites `index.json`.
3. Commit both files and open a pull request. CI runs `npm run check` and fails when `index.json` does not match `plugins.json`.

See [CONTRIBUTING.md](CONTRIBUTING.md) for the field reference and review criteria.

## How it works

`index.json` is a [plugin market index, format 1](https://www.npmjs.com/package/@deepseek-ai/dsh-plugin-market-index). Display fields live in `plugins.json`; versions, publish timestamps and icon URLs are read from the npm registry at build time, so the index cannot advertise a version that does not exist. The build validates its own output with the same parser the Harness uses.

Because `index.json` is served from the default branch over HTTPS, `raw.githubusercontent.com` is enough — no Pages deployment, no server, no build step for consumers.

## Security

A plugin runs with the privileges of your Harness: it can call your model provider, read the files your agents can read, and render UI inside your session. This index is a discovery list, not an endorsement — read the source of anything before you enable it. Index sources are third-party content; the Harness shows the same warning when you add one.

## License

MIT
