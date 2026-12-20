import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

import { afterAll, describe, expect, it } from 'vite-plus/test'

import { makeAdapter } from '../adapter/index.js'
import { makeResponsesDeclarations } from '../generator/components/responses.js'
import { parseOpenAPI } from '../openapi/index.js'
import type { OpenAPI, Responses } from '../openapi/index.js'
import { resolveResponse } from './response.js'

const pet: Responses = {
  description: 'Pet',
  content: {
    'application/json': {
      schema: { type: 'object', required: ['id'], properties: { id: { type: 'integer' } } },
    },
  },
}

const document: OpenAPI = {
  openapi: '3.1.0',
  info: { title: 'Pets', version: '1' },
  paths: { '/pets': { get: { responses: { '200': pet } } } },
  components: {
    responses: {
      Pet: pet,
      Alias: { $ref: '#/components/responses/Pet', description: 'Found' },
      Again: { $ref: '#/components/responses/Alias' },
      'Found Pet/Body~': pet,
      Loop: { $ref: '#/components/responses/Back' },
      Back: { $ref: '#/components/responses/Loop' },
    },
  },
}

describe('resolveResponse', () => {
  it('hands back a response that is no reference, the object the document holds', () => {
    const result = resolveResponse(pet, document)
    expect(result.ok && result.value).toBe(pet)
  })

  it('reads a reference to a response as the response it names', () => {
    const result = resolveResponse({ $ref: '#/components/responses/Pet' }, document)
    expect(result.ok && result.value).toBe(pet)
  })

  it('follows an alias to the response it names, with the alias description (#657)', () => {
    expect(resolveResponse({ $ref: '#/components/responses/Alias' }, document)).toStrictEqual({
      ok: true,
      value: { ...pet, description: 'Found' },
    })
    expect(resolveResponse({ $ref: '#/components/responses/Again' }, document)).toStrictEqual({
      ok: true,
      value: { ...pet, description: 'Found' },
    })
  })

  it('takes the description of the reference nearest the response', () => {
    expect(
      resolveResponse({ $ref: '#/components/responses/Alias', description: 'Nearest' }, document),
    ).toStrictEqual({ ok: true, value: { ...pet, description: 'Nearest' } })
  })

  it('reads a reference into paths, as the bundle writes a response used twice', () => {
    const result = resolveResponse({ $ref: '#/paths/~1pets/get/responses/200' } as never, document)
    expect(result.ok && result.value).toBe(pet)
  })

  it('reads a percent-encoded name, and ~1 and ~0 as / and ~', () => {
    const result = resolveResponse({ $ref: '#/components/responses/Found%20Pet~1Body~0' }, document)
    expect(result.ok && result.value).toBe(pet)
  })

  it.each([
    [
      '#/components/responses/Missing',
      'Unresolved response reference: #/components/responses/Missing',
    ],
    [
      'other.yaml#/components/responses/Pet',
      'Unresolved response reference: other.yaml#/components/responses/Pet',
    ],
    ['#/info/title', 'Not a Response Object: #/info/title'],
    [
      '#/components/responses/Loop',
      'Cyclic response reference: #/components/responses/Loop -> #/components/responses/Back -> #/components/responses/Loop',
    ],
  ])('reports %s instead of a response', (ref, error) => {
    expect(resolveResponse({ $ref: ref } as never, document)).toStrictEqual({ ok: false, error })
  })
})

/** The issue's document, its operation's 200 response given as the response `response` names. */
function yaml(response: string) {
  return `openapi: 3.1.0
info: { title: Pets, version: '1' }
paths:
  /pets:
    get:
      responses:
        '200': { $ref: '#/components/responses/${response}' }
        '204': { description: Empty }
components:
  responses:
    Pet:
      description: Pet
      content:
        application/json:
          schema:
            type: object
            required: [id]
            properties: { id: { type: integer } }
    Bare:
      $ref: '#/components/responses/Pet'
    Alias:
      $ref: '#/components/responses/Pet'
      description: Found
`
}

// The issue's document, through the bundle and a validator emitted from the body of the response
// it resolves to.
describe('resolveResponse on a described alias (#657)', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'oas-truth-response-'))
  fs.symlinkSync(
    path.resolve(import.meta.dirname, '../../node_modules'),
    path.join(dir, 'node_modules'),
    'dir',
  )
  afterAll(() => {
    fs.rmSync(dir, { recursive: true, force: true })
  })

  it.each(['Pet', 'Bare', 'Alias'])(
    'a 200 response given as %s takes {"id":7}, and refuses {} and no body',
    async (name) => {
      const file = path.join(dir, `${name}.yaml`)
      fs.writeFileSync(file, yaml(name))
      const parsed = await parseOpenAPI(file as `${string}.yaml`)
      if (!parsed.ok) throw new Error(parsed.error)
      const entry = parsed.value.paths?.['/pets']?.get?.responses?.['200']
      if (entry === undefined) throw new Error('no 200 response')
      const resolved = resolveResponse(entry, parsed.value)
      if (!resolved.ok) throw new Error(resolved.error)
      const media = resolved.value.content?.['application/json']
      if (media === undefined || !('schema' in media)) throw new Error('no media type')
      const adapter = makeAdapter('zod')
      const module = path.join(dir, `${name}.mjs`)
      fs.writeFileSync(
        module,
        `${adapter.renderImport()}\nexport const Body=${adapter.toExpression(media.schema)}\n`,
      )
      const { Body } = await import(pathToFileURL(module).href)
      expect([
        Body.safeParse({ id: 7 }).success,
        Body.safeParse({}).success,
        Body.safeParse(undefined).success,
      ]).toStrictEqual([true, false, false])
      expect(
        makeResponsesDeclarations(parsed.value.components ?? {}, adapter).map((d) => d.varName),
      ).toStrictEqual(['PetResponse', 'BareResponse', 'AliasResponse'])
    },
  )
})
