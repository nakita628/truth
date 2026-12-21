// `Cafue9` is `café` with its non-ASCII code point encoded, the identifier under test.
// cspell:ignore Cafue
import { describe, expect, it } from 'vite-plus/test'

import { makeAdapter } from '../../adapter/index.js'
import type { Components } from '../../openapi/index.js'
import { makeResponsesCode, makeResponsesDeclarations } from './responses.js'

const zod = makeAdapter('zod')
const valibot = makeAdapter('valibot')
const arktype = makeAdapter('arktype')

describe('makeResponsesCode', () => {
  it('resolves a $ref schema to a schema constant', () => {
    const components = {
      responses: {
        NotFound: {
          description: 'Not found',
          content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
        },
      },
    } as unknown as Components
    expect(makeResponsesCode(components, zod, false)).toBe(
      'export const NotFoundResponse={description:"Not found",content:{"application/json":{schema:ErrorSchema}}}',
    )
  })

  it('inlines a non-$ref schema as a zod expression', () => {
    const components = {
      responses: {
        Created: {
          description: 'ok',
          content: {
            'application/json': {
              schema: { type: 'object', properties: { id: { type: 'integer' } } },
            },
          },
        },
      },
    } as unknown as Components
    expect(makeResponsesCode(components, zod, false)).toBe(
      'export const CreatedResponse={description:"ok",content:{"application/json":{schema:z.object({id:z.int().exactOptional()})}}}',
    )
  })

  it('inlines a non-$ref schema as a valibot expression', () => {
    const components = {
      responses: {
        Created: {
          description: 'ok',
          content: {
            'application/json': {
              schema: { type: 'object', required: ['id'], properties: { id: { type: 'string' } } },
            },
          },
        },
      },
    } as unknown as Components
    expect(makeResponsesCode(components, valibot, false)).toBe(
      'export const CreatedResponse={description:"ok",content:{"application/json":{schema:v.object({id:v.string()})}}}',
    )
  })

  it('keeps $ref schemas bare under arktype', () => {
    const components = {
      responses: {
        NotFound: {
          description: 'Not found',
          content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
        },
      },
    } as unknown as Components
    expect(makeResponsesCode(components, arktype, false)).toBe(
      'export const NotFoundResponse={description:"Not found",content:{"application/json":{schema:ErrorSchema}}}',
    )
  })

  it('appends as const when readonly', () => {
    const components = {
      responses: { Empty: { description: 'No content' } },
    } as unknown as Components
    expect(makeResponsesCode(components, zod, true)).toBe(
      'export const EmptyResponse={description:"No content"} as const',
    )
  })

  it('joins multiple responses with a semicolon', () => {
    const components = {
      responses: {
        Ok: { description: 'ok' },
        Bad: { description: 'bad' },
      },
    } as unknown as Components
    expect(makeResponsesCode(components, zod, false)).toBe(
      'export const OkResponse={description:"ok"};export const BadResponse={description:"bad"}',
    )
  })

  it('drops $ref responses but keeps sibling inline responses', () => {
    const components = {
      responses: {
        Ref: { $ref: '#/components/responses/Shared' },
        Ok: { description: 'ok' },
      },
    } as unknown as Components
    expect(makeResponsesCode(components, zod, false)).toBe(
      'export const OkResponse={description:"ok"}',
    )
  })

  it('resolves $ref and inlines non-$ref schemas within one response', () => {
    const components = {
      responses: {
        Mixed: {
          description: 'd',
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/User' } },
            'application/xml': { schema: { type: 'string' } },
          },
        },
      },
    } as unknown as Components
    expect(makeResponsesCode(components, zod, false)).toBe(
      'export const MixedResponse={description:"d",content:{"application/json":{schema:UserSchema},"application/xml":{schema:z.string()}}}',
    )
  })

  // An entry may be a Reference Object to another one, with a description of its own (#657).
  it('declares an alias, before or after the response it names, as that response', () => {
    const components = {
      responses: {
        Alias: { $ref: '#/components/responses/Pet', description: 'Found' },
        Pet: {
          description: 'Pet',
          content: {
            'application/json': {
              schema: { type: 'object', required: ['id'], properties: { id: { type: 'integer' } } },
            },
          },
        },
        Again: { $ref: '#/components/responses/Alias' },
        Loop: { $ref: '#/components/responses/Loop' },
      },
    } as unknown as Components
    const content = '{"application/json":{schema:z.object({id:z.int()})}}'
    expect(makeResponsesCode(components, zod, false)).toBe(
      `export const AliasResponse={description:"Found",content:${content}};export const PetResponse={description:"Pet",content:${content}};export const AgainResponse={description:"Found",content:${content}}`,
    )
  })

  it('returns an empty string when responses is missing', () => {
    expect(makeResponsesCode({}, zod, false)).toBe('')
  })

  it('returns an empty string when responses is empty', () => {
    expect(makeResponsesCode({ responses: {} }, zod, false)).toBe('')
  })

  it('returns an empty string when every response is a $ref', () => {
    const components = {
      responses: { R: { $ref: '#/components/responses/X' } },
    } as unknown as Components
    expect(makeResponsesCode(components, zod, false)).toBe('')
  })

  it('escapes a digit-leading component name into a valid TS identifier', () => {
    const components = { responses: { '1xx': { description: 'ok' } } } as unknown as Components
    expect(makeResponsesCode(components, zod, false)).toBe(
      'export const _1XxResponse={description:"ok"}',
    )
  })

  it('returns declarations without an import line', () => {
    const components = {
      responses: { Ok: { description: 'ok' }, Bad: { description: 'bad' } },
    } as unknown as Components
    expect(
      makeResponsesDeclarations(components, zod).map((d) => [d.name, d.varName, d.fileName]),
    ).toStrictEqual([
      ['Ok', 'OkResponse', 'ok'],
      ['Bad', 'BadResponse', 'bad'],
    ])
    expect(
      makeResponsesDeclarations(components, zod).every((d) => !d.code.startsWith('import ')),
    ).toBe(true)
    expect(makeResponsesDeclarations({}, zod)).toStrictEqual([])
    expect(
      makeResponsesDeclarations(
        { responses: { R: { $ref: '#/components/responses/X' } } } as never,
        zod,
      ),
    ).toStrictEqual([])
  })

  it('escapes a non-ASCII component name into a valid TS identifier', () => {
    const components = { responses: { café: { description: 'ok' } } } as unknown as Components
    expect(makeResponsesCode(components, zod, false)).toBe(
      'export const Cafue9Response={description:"ok"}',
    )
  })

  it('wraps only response content when wrapSchema checks the slot', () => {
    const hook = {
      ...zod,
      wrapSchema: (expr: string, slot?: string) =>
        slot === 'response-content' ? `resolver(${expr})` : expr,
    }
    const components = {
      responses: {
        Mixed: {
          description: 'd',
          content: { 'application/json': { schema: { type: 'string' } } },
          headers: { X: { schema: { type: 'integer' } } },
        },
      },
    } as unknown as Components
    expect(makeResponsesCode(components, hook, false)).toBe(
      'export const MixedResponse={description:"d",content:{"application/json":{schema:resolver(z.string())}},headers:{X:{schema:z.int()}}}',
    )
  })

  it('wraps inline and $ref content schemas via a host wrapSchema hook (hono-openapi resolver)', () => {
    const honoAdapter = { ...zod, wrapSchema: (expr: string) => `resolver(${expr})` }
    const components = {
      responses: {
        Mixed: {
          description: 'd',
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/User' } },
            'application/xml': { schema: { type: 'string' } },
          },
        },
      },
    } as unknown as Components
    expect(makeResponsesCode(components, honoAdapter, false)).toBe(
      'export const MixedResponse={description:"d",content:{"application/json":{schema:resolver(UserSchema)},"application/xml":{schema:resolver(z.string())}}}',
    )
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
      responses: {
        Filter: { description: 'OK', content: { 'application/json': { schema: filter } } },
      },
    } as unknown as Components
    const code = makeResponsesCode(components, zod, false)
    expect(code).toBe(
      'export const FilterResponse={description:"OK",content:{"application/json":{schema:z.xor([z.intersection(ComparisonFilterSchema,z.object({type:z.enum(["eq","ne"])})),z.intersection(CompoundFilterSchema,z.object({type:z.enum(["and","or"])}))])}}}',
    )
  })
})

describe('two keys that read as one identifier (#582)', () => {
  it('declares each under a name of its own', () => {
    const components = {
      responses: { notFound: { description: 'a' }, NotFound: { description: 'b' } },
    } as unknown as Components
    expect(makeResponsesCode(components, zod, false)).toBe(
      'export const NotFoundResponse={description:"a"};export const NotFound2Response={description:"b"}',
    )
  })
})

describe('a response schema that points into a component (#681)', () => {
  it('writes the part it points at, not the component its last token spells', () => {
    const components = {
      schemas: {
        Envelope: {
          type: 'object',
          properties: {
            Pet: { type: 'object', required: ['name'], properties: { name: { type: 'string' } } },
          },
        },
        Pet: { type: 'object', properties: { id: { type: 'integer' } } },
      },
      responses: {
        PetDetail: {
          description: 'The detail',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Envelope/properties/Pet' },
            },
          },
        },
      },
    } as const satisfies Components
    expect(makeResponsesCode(components, zod, false)).toBe(
      'export const PetDetailResponse={description:"The detail",content:{"application/json":{schema:z.object({name:z.string()})}}}',
    )
  })
})
