# Contributing

Thanks for adding a plugin. The index is a JSON file generated from `plugins.json`; you never edit `index.json` by hand.

## 1. Check your package is indexable

Your plugin must be installable by DSH:

- Published to npm, **or** hosted in a public Git repository (the index pins a commit).
- `package.json` declares a bundle patch:

  ```json
  { "dsh": { "bundle": { "patch": "./cordis.patch.yml" } } }
  ```

- The package resolves from the registry you name; the build reads `https://registry.npmjs.org`.
- A README that says what the plugin does and what it needs (credentials, services, slots).

## 2. Add an entry

Edit `plugins.json` and append to `plugins`:

```json
{
  "name": "your-package-name",
  "title": { "en": "Short name", "es": "Nombre corto" },
  "description": { "en": "One line, no marketing.", "es": "Una línea, sin marketing." },
  "icon": "icons/your-package-name.svg",
  "author": "your-npm-or-github-handle",
  "homepage": "https://www.npmjs.com/package/your-package-name",
  "metadata": {
    "category": "usage",
    "keywords": ["one", "two"],
    "labels": ["community"]
  }
}
```

Field notes:

| Field | Required | Rules |
|---|---|---|
| `name` | yes | npm package name; also the version source |
| `title` | recommended | object keyed by language, **`en` is mandatory** |
| `description` | recommended | same rule; one sentence |
| `icon` | optional | path relative to the index, an HTTPS URL, or a base64 data URL under 32 KiB |
| `author` | optional | string |
| `homepage` | optional | absolute `http(s)` URL |
| `metadata.category` | optional | one id declared under `index.categories` |
| `metadata.keywords` | optional | list of strings |
| `metadata.labels` | optional | list of ids declared under `index.labels`, no duplicates |

Drop an SVG or PNG under `icons/` and reference it by that path; the build turns it into an absolute URL.

## 3. Generate and commit

```bash
npm install      # once
npm run build    # rewrites index.json from the registry
```

Commit `plugins.json`, `index.json` and the icon. CI runs `npm run check` and fails if `index.json` is stale.

## Review criteria

- The plugin works with a current DSH release; `engines.dsh` is set when it needs a minimum.
- It does not exfiltrate prompts, credentials or files. Credentials are read through the Harness credential store, never copied into configuration or the browser.
- Display metadata is accurate: no impersonation of official packages, no unrelated keywords for ranking.
- The icon is yours or licensed for redistribution.

Entries that stop installing (unpublished, broken, or missing its bundle patch) are removed in the next index rebuild.

## Removing a plugin

Open a pull request that deletes its entry from `plugins.json`, run `npm run build`, and commit both files.
