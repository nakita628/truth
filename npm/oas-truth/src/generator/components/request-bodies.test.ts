import { describe, expect, it } from 'vite-plus/test'

import { makeAdapter } from '../../adapter/index.js'
import type { Components } from '../../openapi/index.js'
import { makeRequestBodiesCode, makeRequestBodiesDeclarations } from './request-bodies.js'

const zod = makeAdapter('zod')
const valibot = makeAdapter('valibot')
const arktype = makeAdapter('arktype')

const inlineBody = {
  requestBodies: {
    CreatePost: {
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: ['title'],
            properties: { title: { type: 'string' } },
          },
        },
      },
    },
  },
} as unknown as Components

describe('makeRequestBodiesCode', () => {
  it('resolves a $ref schema to a schema constant', () => {
    const components = {
      requestBodies: {
        Create: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/CreatePost' } } },
        },
      },
    } as unknown as Components
    expect(makeRequestBodiesCode(components, zod, false)).toBe(
      'export const CreateRequestBody={required:true,content:{"application/json":{schema:CreatePostSchema}}}',
    )
  })

  it('inlines a non-$ref schema as zod', () => {
    expect(makeRequestBodiesCode(inlineBody, zod, false)).toBe(
      'export const CreatePostRequestBody={content:{"application/json":{schema:z.object({title:z.string()})}}}',
    )
  })

  it('inlines a non-$ref schema as valibot', () => {
    expect(makeRequestBodiesCode(inlineBody, valibot, false)).toBe(
      'export const CreatePostRequestBody={content:{"application/json":{schema:v.object({title:v.string()})}}}',
    )
  })

  it('inlines a non-$ref schema as arktype', () => {
    expect(makeRequestBodiesCode(inlineBody, arktype, false)).toBe(
      'export const CreatePostRequestBody={content:{"application/json":{schema:type({title:"string"})}}}',
    )
  })

  it('appends as const when readonly', () => {
    const components = {
      requestBodies: { R: { required: true } },
    } as unknown as Components
    expect(makeRequestBodiesCode(components, zod, true)).toBe(
      'export const RRequestBody={required:true} as const',
    )
  })

  it('joins multiple request bodies with a semicolon', () => {
    const components = {
      requestBodies: {
        A: { required: true },
        B: { required: false },
      },
    } as unknown as Components
    expect(makeRequestBodiesCode(components, zod, false)).toBe(
      'export const ARequestBody={required:true};export const BRequestBody={required:false}',
    )
  })

  it('returns an empty string when requestBodies is missing', () => {
    expect(makeRequestBodiesCode({}, zod, false)).toBe('')
  })

  it('returns an empty string when requestBodies is empty', () => {
    expect(makeRequestBodiesCode({ requestBodies: {} }, zod, false)).toBe('')
  })
})

describe('makeRequestBodiesDeclarations', () => {
  it('returns entries without an import line', () => {
    expect(makeRequestBodiesDeclarations(inlineBody, zod)[0]?.varName).toBe('CreatePostRequestBody')
    expect(makeRequestBodiesDeclarations(inlineBody, zod)[0]?.code.startsWith('import ')).toBe(
      false,
    )
    expect(makeRequestBodiesDeclarations({}, zod)).toStrictEqual([])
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
      requestBodies: { Filter: { content: { 'application/json': { schema: filter } } } },
    } as unknown as Components
    const code = makeRequestBodiesCode(components, zod, false)
    expect(code).toBe(
      'export const FilterRequestBody={content:{"application/json":{schema:z.xor([z.intersection(ComparisonFilterSchema,z.object({type:z.enum(["eq","ne"])})),z.intersection(CompoundFilterSchema,z.object({type:z.enum(["and","or"])}))])}}}',
    )
  })
})

describe('two keys that read as one identifier (#582)', () => {
  it('declares each under a name of its own', () => {
    const components = {
      requestBodies: { user: { description: 'a' }, User: { description: 'b' } },
    } as unknown as Components
    expect(makeRequestBodiesCode(components, zod, false)).toBe(
      'export const UserRequestBody={description:"a"};export const User2RequestBody={description:"b"}',
    )
  })
})
