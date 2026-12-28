import { describe, expect, it } from 'vite-plus/test'

import { makeAdapter } from '../../adapter/index.js'
import type { Components } from '../../openapi/index.js'
import { makeCallbacksCode, makeCallbacksDeclarations } from './callbacks.js'

const zod = makeAdapter('zod')

describe('makeCallbacksCode', () => {
  it('emits a callback object', () => {
    const components = {
      callbacks: {
        OnEvent: { '{$url}': { post: { responses: { '200': { description: 'OK' } } } } },
      },
    } as unknown as Components
    expect(makeCallbacksCode(components, zod, false)).toBe(
      'export const OnEventCallback={"{$url}":{post:{responses:{"200":{description:"OK"}}}}}',
    )
  })

  it('inlines a non-$ref schema inside a callback operation as zod', () => {
    const components = {
      callbacks: {
        OnEvent: {
          '{$url}': {
            post: {
              requestBody: { content: { 'application/json': { schema: { type: 'string' } } } },
            },
          },
        },
      },
    } as unknown as Components
    expect(makeCallbacksCode(components, zod, false)).toBe(
      'export const OnEventCallback={"{$url}":{post:{requestBody:{content:{"application/json":{schema:z.string()}}}}}}',
    )
  })

  it('appends as const when readonly', () => {
    const components = {
      callbacks: { C: { '{$url}': { post: { responses: { '200': { description: 'OK' } } } } } },
    } as unknown as Components
    expect(makeCallbacksCode(components, zod, true)).toBe(
      'export const CCallback={"{$url}":{post:{responses:{"200":{description:"OK"}}}}} as const',
    )
  })

  it('drops a $ref callback but keeps sibling inline callbacks', () => {
    const components = {
      callbacks: {
        Ref: { $ref: '#/components/callbacks/Shared' },
        OnEvent: { '{$url}': { post: { responses: { '200': { description: 'OK' } } } } },
      },
    } as unknown as Components
    expect(makeCallbacksCode(components, zod, false)).toBe(
      'export const OnEventCallback={"{$url}":{post:{responses:{"200":{description:"OK"}}}}}',
    )
  })

  it('returns an empty string when every callback is a $ref', () => {
    const components = {
      callbacks: { C: { $ref: '#/components/callbacks/X' } },
    } as unknown as Components
    expect(makeCallbacksCode(components, zod, false)).toBe('')
  })

  it('returns an empty string when callbacks is missing', () => {
    expect(makeCallbacksCode({}, zod, false)).toBe('')
  })

  it('returns an empty string when callbacks is empty', () => {
    expect(makeCallbacksCode({ callbacks: {} }, zod, false)).toBe('')
  })
})

describe('makeCallbacksDeclarations', () => {
  it('returns entries without an import line and skips a $ref', () => {
    expect(
      makeCallbacksDeclarations({ callbacks: { OnEvent: { '{$url}': {} } } }, zod).map(
        (d) => d.varName,
      ),
    ).toStrictEqual(['OnEventCallback'])
    expect(makeCallbacksDeclarations({}, zod)).toStrictEqual([])
    expect(
      makeCallbacksDeclarations(
        { callbacks: { R: { $ref: '#/components/callbacks/X' } } } as never,
        zod,
      ),
    ).toStrictEqual([])
  })
})

// An inline discriminator over members that hold their own values (#109).
const filterSchemas = {
  ComparisonFilter: {
    type: 'object',
    properties: { type: { type: 'string', enum: ['eq', 'ne'] }, key: { type: 'string' } },
    required: ['type', 'key'],
  },
  CompoundFilter: {
    type: 'object',
    properties: { type: { type: 'string', enum: ['and', 'or'] } },
    required: ['type'],
  },
}
const filter = {
  oneOf: [
    { $ref: '#/components/schemas/ComparisonFilter' },
    { $ref: '#/components/schemas/CompoundFilter' },
  ],
  discriminator: { propertyName: 'type' },
}
describe("an inline discriminator takes its members' own values (#109)", () => {
  it('pins them from components.schemas', () => {
    const components = {
      schemas: filterSchemas,
      callbacks: {
        C: {
          '{$url}': {
            post: {
              requestBody: { content: { 'application/json': { schema: filter } } },
              responses: { '200': { description: 'OK' } },
            },
          },
        },
      },
    } as unknown as Components
    const code = makeCallbacksCode(components, zod, false)
    expect(code).toBe(
      'export const CCallback={"{$url}":{post:{requestBody:{content:{"application/json":{schema:z.xor([z.intersection(ComparisonFilterSchema,z.object({type:z.enum(["eq","ne"])})),z.intersection(CompoundFilterSchema,z.object({type:z.enum(["and","or"])}))])}}},responses:{"200":{description:"OK"}}}}}',
    )
  })
})

describe('two keys that read as one identifier (#582)', () => {
  it('declares each under a name of its own', () => {
    const components = {
      callbacks: { onEvent: { '{$url}': {} }, OnEvent: { '{$other}': {} } },
    } as unknown as Components
    expect(makeCallbacksCode(components, zod, false)).toBe(
      'export const OnEventCallback={"{$url}":{}};export const OnEvent2Callback={"{$other}":{}}',
    )
  })
})

describe('a schema a request and a response read apart, in a callback (#823)', () => {
  it('reads each slot for its direction', () => {
    const content = {
      'application/json': {
        schema: {
          type: 'object',
          required: ['id', 'draft'],
          properties: {
            id: { type: 'integer', readOnly: true },
            draft: { type: 'string', writeOnly: true },
          },
        },
      },
    } as const
    const components: Components = {
      callbacks: {
        OnSaved: {
          '{$url}': {
            post: {
              requestBody: { content },
              responses: { '200': { description: 'Read', content } },
            },
          },
        },
      },
    }
    expect(makeCallbacksCode(components, zod, false)).toBe(
      'export const OnSavedCallback={"{$url}":{post:{requestBody:{content:{"application/json":{schema:z.object({id:z.int().meta({readOnly:true}).exactOptional(),draft:z.string().meta({writeOnly:true})})}}},responses:{"200":{description:"Read",content:{"application/json":{schema:z.object({id:z.int().meta({readOnly:true}),draft:z.string().meta({writeOnly:true}).exactOptional()})}}}}}}}',
    )
  })
})
