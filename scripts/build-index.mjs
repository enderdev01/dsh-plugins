#!/usr/bin/env node
/**
 * Generates `index.json`, the plugin market index (format 1) that DSH reads
 * from the Plugins → Discover tab.
 *
 * Display metadata lives in `plugins.json`; versions, publish timestamps and
 * the icon URLs come from the npm registry, so the index lists what actually
 * exists.
 *
 *   node scripts/build-index.mjs           # rewrite index.json (hits the registry)
 *   node scripts/build-index.mjs --check   # validate the committed file (offline)
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseMarketIndex } from '@deepseek-ai/dsh-plugin-market-index'

/** The URL the index is served from; relative icons and validation resolve against it. */
const INDEX_URL = 'https://raw.githubusercontent.com/enderdev01/dsh-plugins/main/index.json'
const REGISTRY = 'https://registry.npmjs.org'
const CHECK = process.argv.includes('--check')

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const source = JSON.parse(readFileSync(join(root, 'plugins.json'), 'utf8'))
const target = join(root, 'index.json')

/**
 * Validate what is committed without touching the network.
 *
 * A rebuild-and-compare check goes red whenever someone publishes to the
 * registry between the build and CI: the committed index names yesterday's
 * versions while a fresh build names today's. Freshness is the refresh
 * workflow's job; this check owns structure and parity with `plugins.json`.
 */
function check() {
  const current = parseMarketIndex(JSON.parse(readFileSync(target, 'utf8')), INDEX_URL)
  const declared = source.plugins.map((entry) => entry.name)
  const listed = current.plugins.map((entry) => entry.name)

  const missing = declared.filter((name) => !listed.includes(name))
  const unknown = listed.filter((name) => !declared.includes(name))
  if (missing.length > 0 || unknown.length > 0) {
    console.error('index.json does not match plugins.json')
    if (missing.length > 0) console.error(`  missing from index.json: ${missing.join(', ')}`)
    if (unknown.length > 0) console.error(`  not declared in plugins.json: ${unknown.join(', ')}`)
    console.error('run `npm run build` and commit the result.')
    process.exit(1)
  }

  console.log(`index.json is valid: ${current.plugins.length} plugin(s)`)
}

async function registryDocument(name) {
  // The full document, not the abbreviated `application/vnd.npm.install-v1+json`
  // form: only the full one carries `time` and the staged-publish `stub` flag.
  const response = await fetch(`${REGISTRY}/${name.replace('/', '%2F')}`, {
    headers: { accept: 'application/json' },
  })
  if (!response.ok) throw new Error(`${name}: the registry answered ${response.status}`)
  return response.json()
}

function versionsOf(name, document) {
  const times = document.time ?? {}
  const versions = []
  for (const [version, manifest] of Object.entries(document.versions ?? {})) {
    // npm stages brand-new packages behind a 0.0.0-stage placeholder until its
    // review clears; a placeholder is not installable.
    if (manifest.stub === true) continue
    const published = times[version]
    if (!published) continue
    versions.push({
      version,
      publishTimestamp: Math.floor(Date.parse(published) / 1000),
      source: { type: 'npm' },
    })
  }
  if (versions.length === 0) {
    throw new Error(`${name}: the registry lists no installable version yet (still under review?)`)
  }
  return versions
}

function pluginEntry(entry, document) {
  const out = { name: entry.name }
  for (const key of ['title', 'description', 'icon', 'author', 'homepage', 'repository']) {
    if (entry[key] !== undefined) out[key] = entry[key]
  }
  out.metadata = {
    category: entry.metadata.category,
    keywords: entry.metadata.keywords ?? [],
    labels: entry.metadata.labels ?? [],
  }
  out.versions = versionsOf(entry.name, document)
  return out
}

async function build() {
  const documents = await Promise.all(source.plugins.map((entry) => registryDocument(entry.name)))
  const draft = {
    format: 1,
    title: source.index.title,
    description: source.index.description,
    metadata: {
      categories: source.index.categories,
      labels: source.index.labels,
      sortKeys: source.index.sortKeys ?? {},
    },
    plugins: source.plugins.map((entry, position) => pluginEntry(entry, documents[position])),
  }

  // The validator is the same code the Harness runs, so a successful parse here
  // is the strongest guarantee available without installing the index into DSH.
  const parsed = parseMarketIndex(draft, INDEX_URL)
  writeFileSync(target, `${JSON.stringify(parsed, null, 2)}\n`)
  console.log(`index.json written: ${parsed.plugins.length} plugin(s)`)
}

if (CHECK) check()
else await build()
