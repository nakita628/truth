import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

import { afterAll, describe, expect, it } from 'vite-plus/test'

import { makeAdapter } from '../adapter/index.js'
import { makeParametersDeclarations } from '../generator/components/parameters.js'
import { parseOpenAPI } from '../openapi/index.js'
import type { OpenAPI, Parameter } from '../openapi/index.js'
import { resolveParameter } from './parameter.js'

const limit: Parameter = {
  name: 'limit',
  in: 'query',
  required: true,
  schema: { type: 'integer', minimum: 1 },
}

const document: OpenAPI = {
  openapi: '3.1.0',
  info: { title: 'Items', version: '1' },
  paths: { '/items': { get: { parameters: [limit] } } },
  components: {
    parameters: {
      Limit: limit,
      Alias: { $ref: '#/components/parameters/Limit', description: 'Page size' },
      Again: { $ref: '#/components/parameters/Alias' },
      'Page Size/Limit~': limit,
      Loop: { $ref: '#/components/parameters/Back' },
      Back: { $ref: '#/components/parameters/Loop' },
      Nameless: { in: 'query', schema: { type: 'integer' } } as never,
    },
  },
}

describe('resolveParameter', () => {
  it('hands back a parameter that is no reference, the object the document holds', () => {
    const result = resolveParameter(limit, document)
    expect(result.ok && result.value).toBe(limit)
  })

  it('reads a reference to a parameter as the parameter it names', () => {
    const result = resolveParameter({ $ref: '#/components/parameters/Limit' }, document)
    expect(result.ok && result.value).toBe(limit)
  })

  it('follows an alias to the parameter it names, with the alias description (#642)', () => {
    expect(resolveParameter({ $ref: '#/components/parameters/Alias' }, document)).toStrictEqual({
      ok: true,
      value: { ...limit, description: 'Page size' },
    })
    expect(resolveParameter({ $ref: '#/components/parameters/Again' }, document)).toStrictEqual({
      ok: true,
      value: { ...limit, description: 'Page size' },
    })
  })

  it('takes the description of the reference nearest the parameter', () => {
    expect(
      resolveParameter({ $ref: '#/components/parameters/Alias', description: 'Nearest' }, document),
    ).toStrictEqual({ ok: true, value: { ...limit, description: 'Nearest' } })
  })

  it('reads a reference into paths, as the bundle writes a parameter used twice', () => {
    const result = resolveParameter({ $ref: '#/paths/~1items/get/parameters/0' } as never, document)
    expect(result.ok && result.value).toBe(limit)
  })

  it('reads a percent-encoded name, and ~1 and ~0 as / and ~', () => {
    const result = resolveParameter(
      { $ref: '#/components/parameters/Page%20Size~1Limit~0' },
      document,
    )
    expect(result.ok && result.value).toBe(limit)
  })

  it.each([
    [
      '#/components/parameters/Missing',
      'Unresolved parameter reference: #/components/parameters/Missing',
    ],
    [
      'other.yaml#/components/parameters/Limit',
      'Unresolved parameter reference: other.yaml#/components/parameters/Limit',
    ],
    ['#/info', 'Not a Parameter Object: #/info'],
    [
      '#/components/parameters/Nameless',
      'Not a Parameter Object: #/components/parameters/Nameless',
    ],
    [
      '#/components/parameters/Loop',
      'Cyclic parameter reference: #/components/parameters/Loop -> #/components/parameters/Back -> #/components/parameters/Loop',
    ],
  ])('reports %s instead of a parameter', (ref, error) => {
    expect(resolveParameter({ $ref: ref } as never, document)).toStrictEqual({ ok: false, error })
  })
})

/** The issue's document, its operation's parameter given as the parameter `parameter` names. */
function yaml(parameter: string) {
  return `openapi: 3.1.0
info: { title: Example, version: '1' }
paths:
  /items:
    get:
      parameters:
        - $ref: '#/components/parameters/${parameter}'
      responses:
        '204': { description: ok }
components:
  parameters:
    Limit:
      name: limit
      in: query
      required: true
      schema: { type: integer, minimum: 1 }
    Bare:
      $ref: '#/components/parameters/Limit'
    Alias:
      $ref: '#/components/parameters/Limit'
      description: Page size
`
}

// The issue's document, through the bundle and a query validator emitted from the parameter it
// resolves to, as a host merges an operation's parameters by location and name.
describe('resolveParameter on a described alias (#642)', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'oas-truth-parameter-'))
  fs.symlinkSync(
    path.resolve(import.meta.dirname, '../../node_modules'),
    path.join(dir, 'node_modules'),
    'dir',
  )
  afterAll(() => {
    fs.rmSync(dir, { recursive: true, force: true })
  })

  it.each(['Limit', 'Bare', 'Alias'])(
    'a query given as %s refuses a missing limit and limit=0, and takes limit=1',
    async (name) => {
      const file = path.join(dir, `${name}.yaml`)
      fs.writeFileSync(file, yaml(name))
      const parsed = await parseOpenAPI(file as `${string}.yaml`)
      if (!parsed.ok) throw new Error(parsed.error)
      const entry = parsed.value.paths?.['/items']?.get?.parameters?.[0]
      if (entry === undefined) throw new Error('no parameter')
      const resolved = resolveParameter(entry, parsed.value)
      if (!resolved.ok) throw new Error(resolved.error)
      const { name: key, in: location, required, schema } = resolved.value
      if (schema === undefined) throw new Error('no schema')
      const adapter = makeAdapter('zod')
      const value = adapter.toExpression(schema, location)
      const module = path.join(dir, `${name}.mjs`)
      fs.writeFileSync(
        module,
        `${adapter.renderImport()}\nexport const Query=z.object({${key}:${required === true ? value : `${value}.optional()`}})\n`,
      )
      const { Query } = await import(pathToFileURL(module).href)
      expect([
        Query.safeParse({}).success,
        Query.safeParse({ limit: '0' }).success,
        Query.safeParse({ limit: '1' }).success,
      ]).toStrictEqual([false, false, true])
      expect(
        makeParametersDeclarations(parsed.value.components ?? {}, adapter).map((d) => d.name),
      ).toStrictEqual(['Limit', 'Bare', 'Alias'])
    },
  )
})
