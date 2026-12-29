import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { Effect } from 'effect'
import { fmt, parseSchemaFile, schemaToEffect } from 'schema-truth'
import type { GenerateOptions } from 'schema-truth'
import { describe, expect, it } from 'vite-plus/test'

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
  'wire-allof-member-checks': { paramIn: 'query' },
  'wire-default-reader': { paramIn: 'query' },
  'wire-checks': { paramIn: 'query' },
  'wire-union-keywords': { paramIn: 'query' },
  'wire-union-bigint-default': { paramIn: 'query' },
  'wire-enum-int64': { paramIn: 'query' },
  'wire-const-union': { paramIn: 'query' },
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
  .filter(
    (d) =>
      d.isDirectory() &&
      d.name !== 'src' &&
      d.name !== 'node_modules' &&
      !SPLIT_FIXTURES.includes(d.name) &&
      !READONLY_FIXTURES.includes(d.name),
  )
  .map((d) => d.name)

describe('schemaToEffect fixtures', () => {
  it.each(fixtures)('%s', async (name) => {
    const dir = join(fixturesDir, name)
    const input = JSON.parse(readFileSync(join(dir, 'input.json'), 'utf-8'))
    const expected = readFileSync(join(dir, 'output.ts'), 'utf-8')
    expect(await Effect.runPromise(fmt(schemaToEffect(input, PARAM_FIXTURES[name])))).toBe(expected)
  })
})

describe('schemaToEffect readonly fixtures', () => {
  it.each(READONLY_FIXTURES)('%s', async (name) => {
    const dir = join(fixturesDir, name)
    const input = JSON.parse(readFileSync(join(dir, 'input.json'), 'utf-8'))
    const expected = readFileSync(join(dir, 'output.ts'), 'utf-8')
    expect(await Effect.runPromise(fmt(schemaToEffect(input, { readonly: true })))).toBe(expected)
  })
})

describe('schemaToEffect split fixtures (parseSchemaFile + schemaToEffect)', () => {
  it.each(SPLIT_FIXTURES)('%s', async (name) => {
    const dir = join(fixturesDir, name)
    const inputPath = join(dir, 'input.json')
    const expected = readFileSync(join(dir, 'output.ts'), 'utf-8')
    const schema = await Effect.runPromise(parseSchemaFile(inputPath))
    expect(await Effect.runPromise(fmt(schemaToEffect(schema)))).toBe(expected)
  })
})
