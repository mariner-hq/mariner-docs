#!/usr/bin/env node
// Copy the server's generated OpenAPI document into the docs site and
// normalize typographic dashes. Public docs keep to plain punctuation.
//
// Usage:
//   node scripts/sync-api.mjs [path-to-spec.json]
//
// Default: ../mariner-server/openapi/spec.json (the sibling repository).

import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const source = resolve(process.argv[2] ?? '../mariner-server/openapi/spec.json')
const target = resolve('docs/public/openapi/spec.json')

const raw = JSON.parse(readFileSync(source, 'utf8'))
raw.info = {
  ...raw.info,
  title: 'Mariner API',
  description:
    'REST API for Mariner. Every endpoint is authenticated with a session cookie unless noted otherwise.',
}

function clean(value) {
  if (typeof value === 'string') {
    return value.replace(/\s*\u2014\s*/g, ', ').replace(/\u2013/g, '-')
  }
  if (Array.isArray(value)) return value.map(clean)
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, clean(item)]))
  }
  return value
}

writeFileSync(target, `${JSON.stringify(clean(raw), null, 2)}\n`)
console.log(`Synced ${source} -> ${target}`)
