import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { Effect } from 'effect'
import { fmt, parseSchemaFile, schemaToValibot } from 'schema-truth'
import type { GenerateOptions } from 'schema-truth'

const fixturesDir = join(import.meta.dirname, '..')

const SPLIT_FIXTURES = ['split-refs', 'split-nested']
const READONLY_FIXTURES = ['readonly']
/** Fixtures generated as an OpenAPI parameter, with the options its Parameter Object implies. */
const PARAM_FIXTURES: { readonly [name: string]: GenerateOptions } = {
  'wire-all-of-conditions': { paramIn: 'query' },
  'wire-all-of-root': { paramIn: 'query' },
  'wire-query': { paramIn: 'query' },
  'wire-number': { paramIn: 'query' },
  'wire-enum-shadowed': { paramIn: 'query' },
  'wire-allof-default': { paramIn: 'query' },
  'wire-enum-int64': { paramIn: 'query' },
  'wire-const-union': { paramIn: 'query' },
  'wire-default-reader': { paramIn: 'query' },
  'wire-checks': { paramIn: 'query' },
  'wire-union-keywords': { paramIn: 'query' },
  'wire-union-bigint-default': { paramIn: 'query' },
  'wire-union-type-default': { paramIn: 'query' },
  'wire-object-default-fields': { paramIn: 'query' },
  'wire-array-default-elements': { paramIn: 'query' },
  'wire-null-text-reader': { paramIn: 'query' },
  'wire-const-union-ref-enum': { paramIn: 'query' },
  'wire-const-union-mixed': { paramIn: 'query' },
  'param-form-no-explode': { paramIn: 'query', explode: false },
  'param-deep-object': { paramIn: 'query', style: 'deepObject' },
  'param-json-content': { paramIn: 'query', contentType: 'application/json' },
  'param-json-content-defs': { paramIn: 'query', contentType: 'application/json' },
  'param-json-content-text': { paramIn: 'query', contentType: 'application/json' },
  'param-json-content-self': { paramIn: 'query', contentType: 'application/json' },
  'param-json-content-cycle': {
    paramIn: 'query',
    properties: { filter: { contentType: 'application/json' } },
  },
  'param-json-content-empty': {
    paramIn: 'query',
    contentType: 'application/json',
    allowEmptyValue: true,
  },
  'param-json-content-property': {
    paramIn: 'query',
    properties: { filter: { contentType: 'application/json' } },
  },
  'param-header-array': { paramIn: 'header' },
}

const fixtures = readdirSync(fixturesDir, { withFileTypes: true })
  .filter((d) => d.isDirectory() && d.name !== 'src' && d.name !== 'node_modules')
  .map((d) => d.name)

for (const name of fixtures) {
  const dir = join(fixturesDir, name)
  const inputPath = join(dir, 'input.json')
  const outputPath = join(dir, 'output.ts')

  let raw: string
  if (SPLIT_FIXTURES.includes(name)) {
    raw = schemaToValibot(await Effect.runPromise(parseSchemaFile(inputPath)))
  } else if (READONLY_FIXTURES.includes(name)) {
    const input = JSON.parse(readFileSync(inputPath, 'utf-8'))
    raw = schemaToValibot(input, { readonly: true })
  } else {
    const input = JSON.parse(readFileSync(inputPath, 'utf-8'))
    raw = schemaToValibot(input, PARAM_FIXTURES[name])
  }

  writeFileSync(outputPath, await Effect.runPromise(fmt(raw)))

  console.log(`generated: ${name}/output.ts`)
}
