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

  // OpenAPI 3.1 takes a boolean as a Schema Object (#824): `true` takes any value, `false` none.
  it.each([true, false])('hands back a parameter whose schema is %s', (schema) => {
    const flag: Parameter = { name: 'flag', in: 'query', required: true, schema }
    const held: OpenAPI = {
      ...document,
      components: {
        parameters: {
          Flag: flag,
          Alias: { $ref: '#/components/parameters/Flag', description: 'A flag' },
        },
      },
    }
    const inline = resolveParameter(flag, held)
    expect(inline.ok && inline.value).toBe(flag)
    const named = resolveParameter({ $ref: '#/components/parameters/Flag' }, held)
    expect(named.ok && named.value).toBe(flag)
    expect(resolveParameter({ $ref: '#/components/parameters/Alias' }, held)).toStrictEqual({
      ok: true,
      value: { ...flag, description: 'A flag' },
    })
  })

  it.each([['true'], [1], [null], [[]]])('refuses a parameter whose schema is %j', (schema) => {
    expect(
      resolveParameter({ name: 'flag', in: 'query', schema } as never, document),
    ).toStrictEqual({ ok: false, error: 'Not a Parameter Object' })
  })
})

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'oas-truth-parameter-'))
fs.symlinkSync(
  path.resolve(import.meta.dirname, '../../node_modules'),
  path.join(dir, 'node_modules'),
  'dir',
)
afterAll(() => {
  fs.rmSync(dir, { recursive: true, force: true })
})

/**
 * The query validator a host emits from the parameters of `GET /items` in the document `source`,
 * merged by location and name, and the document's components. The document goes through the
 * bundle, and each parameter is the one it resolves to.
 */
async function queryOf(name: string, source: string) {
  const file = path.join(dir, `${name}.yaml`)
  fs.writeFileSync(file, source)
  const parsed = await parseOpenAPI(file as `${string}.yaml`)
  if (!parsed.ok) throw new Error(parsed.error)
  const adapter = makeAdapter('zod')
  const parameters = parsed.value.paths?.['/items']?.get?.parameters ?? []
  const properties = parameters.map((entry) => {
    const resolved = resolveParameter(entry, parsed.value)
    if (!resolved.ok) throw new Error(resolved.error)
    const { name: key, in: location, required, schema } = resolved.value
    if (schema === undefined) throw new Error('no schema')
    const value = adapter.toExpression(schema, location)
    return `${key}:${required === true ? value : `${value}.optional()`}`
  })
  const module = path.join(dir, `${name}.mjs`)
  fs.writeFileSync(
    module,
    `${adapter.renderImport()}\nexport const Query=z.object({${properties.join(',')}})\n`,
  )
  const { Query } = await import(pathToFileURL(module).href)
  return { Query, components: parsed.value.components ?? {} }
}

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

describe('resolveParameter on a described alias (#642)', () => {
  it.each(['Limit', 'Bare', 'Alias'])(
    'a query given as %s refuses a missing limit and limit=0, and takes limit=1',
    async (name) => {
      const { Query, components } = await queryOf(name, yaml(name))
      expect([
        Query.safeParse({}).success,
        Query.safeParse({ limit: '0' }).success,
        Query.safeParse({ limit: '1' }).success,
      ]).toStrictEqual([false, false, true])
      expect(
        makeParametersDeclarations(components, makeAdapter('zod')).map((d) => d.name),
      ).toStrictEqual(['Limit', 'Bare', 'Alias'])
    },
  )
})

// `required` asks for the key whatever its schema takes, so a parameter that takes any value may
// still not be left out, and one that takes none may only be left out.
describe('resolveParameter on a boolean schema (#824)', () => {
  it.each([
    [
      'inline',
      `- { name: any, in: query, required: true, schema: true }
        - { name: none, in: query, schema: false }`,
    ],
    [
      'referenced',
      `- $ref: '#/components/parameters/Any'
        - $ref: '#/components/parameters/None'`,
    ],
  ])(
    '%s: a required true refuses a missing value and keeps a given one, an optional false refuses any',
    async (name, parameters) => {
      const { Query } = await queryOf(
        name,
        `openapi: 3.1.1
info: { title: Example, version: '1' }
paths:
  /items:
    get:
      parameters:
        ${parameters}
      responses:
        '204': { description: ok }
components:
  parameters:
    Any: { name: any, in: query, required: true, schema: true }
    None: { name: none, in: query, schema: false }
`,
      )
      expect(Query.safeParse({}).success).toBe(false)
      expect(Query.safeParse({ any: 'abc' })).toStrictEqual({ success: true, data: { any: 'abc' } })
      expect(Query.safeParse({ any: 'abc', none: 'x' }).success).toBe(false)
    },
  )
})
