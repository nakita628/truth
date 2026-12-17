import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

import { afterAll, describe, expect, it } from 'vite-plus/test'

import { makeAdapter } from '../adapter/index.js'
import { parseOpenAPI } from '../openapi/index.js'
import type { OpenAPI, RequestBody } from '../openapi/index.js'
import { resolveRequestBody } from './request-body.js'

const newPet: RequestBody = {
  required: true,
  content: {
    'application/json': {
      schema: { type: 'object', required: ['name'], properties: { name: { type: 'string' } } },
    },
  },
}

const document: OpenAPI = {
  openapi: '3.1.0',
  info: { title: 'Pets', version: '1' },
  paths: { '/pets': { post: { requestBody: newPet } } },
  components: {
    requestBodies: {
      NewPet: newPet,
      Alias: { $ref: '#/components/requestBodies/NewPet', description: 'For creation' },
      Again: { $ref: '#/components/requestBodies/Alias' },
      'New Pet/Body~': newPet,
      Loop: { $ref: '#/components/requestBodies/Back' },
      Back: { $ref: '#/components/requestBodies/Loop' },
    },
  },
}

describe('resolveRequestBody', () => {
  it('hands back a body that is no reference, the object the document holds', () => {
    const result = resolveRequestBody(newPet, document)
    expect(result.ok && result.value).toBe(newPet)
  })

  it('reads a reference to a body as the body it names', () => {
    const result = resolveRequestBody({ $ref: '#/components/requestBodies/NewPet' }, document)
    expect(result.ok && result.value).toBe(newPet)
  })

  it('follows an alias to the body it names, with the alias description (#620)', () => {
    expect(
      resolveRequestBody({ $ref: '#/components/requestBodies/Alias' }, document),
    ).toStrictEqual({ ok: true, value: { ...newPet, description: 'For creation' } })
    expect(
      resolveRequestBody({ $ref: '#/components/requestBodies/Again' }, document),
    ).toStrictEqual({ ok: true, value: { ...newPet, description: 'For creation' } })
  })

  it('takes the description of the reference nearest the body', () => {
    expect(
      resolveRequestBody(
        { $ref: '#/components/requestBodies/Alias', description: 'Nearest' },
        document,
      ),
    ).toStrictEqual({ ok: true, value: { ...newPet, description: 'Nearest' } })
  })

  it('reads a reference into paths, as the bundle writes a body used twice', () => {
    const result = resolveRequestBody(
      { $ref: '#/paths/~1pets/post/requestBody' } as never,
      document,
    )
    expect(result.ok && result.value).toBe(newPet)
  })

  it('reads a percent-encoded name, and ~1 and ~0 as / and ~', () => {
    const result = resolveRequestBody(
      { $ref: '#/components/requestBodies/New%20Pet~1Body~0' },
      document,
    )
    expect(result.ok && result.value).toBe(newPet)
  })

  it.each([
    [
      '#/components/requestBodies/Missing',
      'Unresolved request body reference: #/components/requestBodies/Missing',
    ],
    [
      'other.yaml#/components/requestBodies/NewPet',
      'Unresolved request body reference: other.yaml#/components/requestBodies/NewPet',
    ],
    ['#/info/title', 'Not a Request Body Object: #/info/title'],
    [
      '#/components/requestBodies/Loop',
      'Cyclic request body reference: #/components/requestBodies/Loop -> #/components/requestBodies/Back -> #/components/requestBodies/Loop',
    ],
  ])('reports %s instead of a body', (ref, error) => {
    expect(resolveRequestBody({ $ref: ref } as never, document)).toStrictEqual({ ok: false, error })
  })
})

/** The issue's document, its operation's body given as the request body `requestBody` names. */
function yaml(requestBody: string) {
  return `openapi: 3.1.0
info: { title: Repro, version: '1' }
paths:
  /pets:
    post:
      requestBody: { $ref: '#/components/requestBodies/${requestBody}' }
      responses: { '204': { description: ok } }
components:
  requestBodies:
    Alias:
      $ref: '#/components/requestBodies/NewPet'
      description: For creation
    Bare:
      $ref: '#/components/requestBodies/NewPet'
    NewPet:
      required: true
      content:
        application/json:
          schema:
            type: object
            required: [name]
            properties: { name: { type: string } }
`
}

// The issue's document, through the bundle and a validator emitted from the body it resolves to.
describe('resolveRequestBody on a described alias (#620)', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'oas-truth-request-body-'))
  fs.symlinkSync(
    path.resolve(import.meta.dirname, '../../node_modules'),
    path.join(dir, 'node_modules'),
    'dir',
  )
  afterAll(() => {
    fs.rmSync(dir, { recursive: true, force: true })
  })

  it.each(['NewPet', 'Bare', 'Alias'])(
    'a body given as %s refuses {} and takes {"name":"Pip"}',
    async (name) => {
      const file = path.join(dir, `${name}.yaml`)
      fs.writeFileSync(file, yaml(name))
      const parsed = await parseOpenAPI(file as `${string}.yaml`)
      if (!parsed.ok) throw new Error(parsed.error)
      const operation = parsed.value.paths?.['/pets']?.post
      if (operation?.requestBody === undefined) throw new Error('no request body')
      const resolved = resolveRequestBody(operation.requestBody, parsed.value)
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
      expect([Body.safeParse({}).success, Body.safeParse({ name: 'Pip' }).success]).toStrictEqual([
        false,
        true,
      ])
    },
  )
})
