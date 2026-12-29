import { describe, expect, it } from 'vite-plus/test'

import { makeAdapter } from '../../adapter/index.js'
import type { ComponentAdapter } from '../../adapter/index.js'
import type { Components } from '../../openapi/index.js'
import { makeHeadersCode, makeHeadersDeclarations } from './headers.js'

const zod = makeAdapter('zod')
const valibot = makeAdapter('valibot')
const arktype = makeAdapter('arktype')

describe('makeHeadersCode', () => {
  it('emits a zod header schema (no coercion)', () => {
    const components = {
      headers: { 'X-Total': { schema: { type: 'integer', minimum: 0 } } },
    } as unknown as Components
    expect(makeHeadersCode(components, zod)).toBe(
      "import * as z from 'zod'\n\nexport const XTotalHeaderSchema=z.int().min(0)\n",
    )
  })

  it('appends a z.infer alias when requested', () => {
    const components = {
      headers: { RateLimit: { schema: { type: 'integer' } } },
    } as unknown as Components
    expect(makeHeadersCode(components, zod, true)).toBe(
      "import * as z from 'zod'\n\nexport const RateLimitHeaderSchema=z.int()\n\nexport type RateLimitHeader=z.infer<typeof RateLimitHeaderSchema>\n",
    )
  })

  it('emits a valibot header with a v.InferOutput alias', () => {
    const components = {
      headers: { RateLimit: { schema: { type: 'integer' } } },
    } as unknown as Components
    expect(makeHeadersCode(components, valibot, true)).toBe(
      "import * as v from 'valibot'\n\nexport const RateLimitHeaderSchema=v.pipe(v.number(),v.integer())\n\nexport type RateLimitHeader=v.InferOutput<typeof RateLimitHeaderSchema>\n",
    )
  })

  it('emits an arktype header with a typeof X.infer alias', () => {
    const components = {
      headers: { RateLimit: { schema: { type: 'integer' } } },
    } as unknown as Components
    expect(makeHeadersCode(components, arktype, true)).toBe(
      'import { type } from \'arktype\'\n\nexport const RateLimitHeaderSchema=type("number.integer")\n\nexport type RateLimitHeader=typeof RateLimitHeaderSchema.infer\n',
    )
  })

  it('joins multiple headers with a semicolon', () => {
    const components = {
      headers: {
        A: { schema: { type: 'string' } },
        B: { schema: { type: 'string' } },
      },
    } as unknown as Components
    expect(makeHeadersCode(components, zod)).toBe(
      "import * as z from 'zod'\n\nexport const AHeaderSchema=z.string();export const BHeaderSchema=z.string()\n",
    )
  })

  it('skips a header without a schema', () => {
    const components = {
      headers: { X: { description: 'd' } },
    } as unknown as Components
    expect(makeHeadersCode(components, zod)).toBe('')
  })

  it('skips a $ref header (no schema member)', () => {
    const components = {
      headers: { X: { $ref: '#/components/headers/Shared' } },
    } as unknown as Components
    expect(makeHeadersCode(components, zod)).toBe('')
  })

  it('returns an empty string when headers is missing', () => {
    expect(makeHeadersCode({}, zod)).toBe('')
  })

  it('returns an empty string when headers is empty', () => {
    expect(makeHeadersCode({ headers: {} }, zod)).toBe('')
  })
})

describe('makeHeadersDeclarations', () => {
  it('returns entries without an import line', () => {
    const components = {
      headers: { A: { schema: { type: 'string' } }, B: { schema: { type: 'string' } } },
    } as unknown as Components
    expect(makeHeadersDeclarations(components, zod).map((d) => d.varName)).toStrictEqual([
      'AHeaderSchema',
      'BHeaderSchema',
    ])
    expect(makeHeadersDeclarations(components, zod)[0]?.code.startsWith('import ')).toBe(false)
    expect(makeHeadersDeclarations({}, zod)).toStrictEqual([])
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
      headers: { Filter: { schema: filter } },
    } as unknown as Components
    const code = makeHeadersCode(components, zod)
    expect(code).toBe(`import * as z from 'zod'

export const FilterHeaderSchema=z.xor([z.intersection(ComparisonFilterSchema,z.object({type:z.enum(["eq","ne"])})),z.intersection(CompoundFilterSchema,z.object({type:z.enum(["and","or"])}))])
`)
  })
})

describe('inline schemas left over from the #157 review (#158)', () => {
  const renamed = {
    'Foo-Bar': { type: 'object', properties: { type: { type: 'string' } } },
    FooBar: { type: 'object', properties: { type: { type: 'string' } } },
  }

  it('renders a nested $ref by its collision rename, as a component declaration does', () => {
    const components = {
      schemas: renamed,
      headers: {
        U: {
          schema: {
            oneOf: [
              { $ref: '#/components/schemas/FooBar' },
              { $ref: '#/components/schemas/Foo-Bar' },
            ],
            discriminator: { propertyName: 'type' },
          },
        },
      },
    } as unknown as Components
    expect(makeHeadersDeclarations(components, zod)[0]?.code).toBe(
      'export const UHeaderSchema=z.xor([z.intersection(FooBar2Schema,z.object({type:z.literal("FooBar")})),z.intersection(FooBarSchema,z.object({type:z.literal("Foo-Bar")}))])',
    )
  })

  it('follows a member that is a component alias to its own values', () => {
    const components = {
      schemas: {
        EqImpl: {
          type: 'object',
          properties: { type: { type: 'string', const: 'eq' } },
          required: ['type'],
        },
        Eq: { $ref: '#/components/schemas/EqImpl' },
        Or: { type: 'object', properties: { type: { type: 'string', const: 'or' } } },
      },
      headers: {
        F: {
          schema: {
            oneOf: [{ $ref: '#/components/schemas/Eq' }, { $ref: '#/components/schemas/Or' }],
            discriminator: { propertyName: 'type' },
          },
        },
      },
    } as unknown as Components
    const code = makeHeadersDeclarations(components, zod)[0]?.code
    expect(code).toBe(
      'export const FHeaderSchema=z.xor([z.intersection(EqSchema,z.object({type:z.literal("eq")})),z.intersection(OrSchema,z.object({type:z.literal("or")}))])',
    )
  })

  it('stops at a cycle of aliases', () => {
    const components = {
      schemas: {
        A: { $ref: '#/components/schemas/B' },
        B: { allOf: [{ $ref: '#/components/schemas/A' }] },
      },
      headers: {
        F: {
          schema: {
            oneOf: [{ $ref: '#/components/schemas/A' }],
            discriminator: { propertyName: 'type' },
          },
        },
      },
    } as unknown as Components
    expect(makeHeadersDeclarations(components, zod)[0]?.code).toBe(
      'export const FHeaderSchema=z.xor([z.intersection(ASchema,z.object({type:z.literal("A")}))])',
    )
  })

  it('declares a header given by content with the schema of its media type, its text read as JSON', () => {
    const components = {
      headers: {
        Meta: {
          content: {
            'application/json': {
              schema: { type: 'object', properties: { a: { type: 'string' } } },
            },
          },
        },
      },
    } as unknown as Components
    const code = makeHeadersDeclarations(components, zod)[0]?.code ?? ''
    expect(code.startsWith('export const MetaHeaderSchema=')).toBe(true)
    // The header's text is JSON, parsed before the object check.
    expect(code).toBe(
      "export const MetaHeaderSchema=z.preprocess((val)=>{if(typeof val!=='string')return val;try{return globalThis.JSON.parse(val)}catch{return val}},z.object({a:z.string().exactOptional()}))",
    )
  })
})

describe('a subtype narrows the values of the base it extends (#158 review)', () => {
  it('pins each subtype to its own const, not the base enum', () => {
    const components = {
      schemas: {
        Pet: { type: 'object', properties: { petType: { type: 'string', enum: ['cat', 'dog'] } } },
        Cat: {
          allOf: [
            { $ref: '#/components/schemas/Pet' },
            { properties: { petType: { const: 'cat' } } },
          ],
        },
        Dog: {
          allOf: [
            { $ref: '#/components/schemas/Pet' },
            { properties: { petType: { const: 'dog' } } },
          ],
        },
      },
      headers: {
        P: {
          schema: {
            oneOf: [{ $ref: '#/components/schemas/Cat' }, { $ref: '#/components/schemas/Dog' }],
            discriminator: { propertyName: 'petType' },
          },
        },
      },
    } as unknown as Components
    const code = makeHeadersDeclarations(components, zod)[0]?.code
    expect(code).toBe(
      'export const PHeaderSchema=z.xor([z.intersection(CatSchema,z.object({petType:z.literal("cat")})),z.intersection(DogSchema,z.object({petType:z.literal("dog")}))])',
    )
  })
})

describe("a caller's collision map (#158 review)", () => {
  it('renames a nested $ref by the identifiers the caller passes', () => {
    const components = {
      schemas: { A: { type: 'string' } },
      headers: { H: { schema: { type: 'array', items: { $ref: '#/components/schemas/A' } } } },
    } as unknown as Components
    const code = makeHeadersDeclarations(components, zod, {
      identifiers: new Map([['A', 'Renamed']]),
    })[0]?.code
    expect(code).toBe('export const HHeaderSchema=z.array(RenamedSchema)')
  })
})

describe('the #158 second review', () => {
  // #299: OpenAPI 3.2 does not say how a header's text splits into the items of `itemSchema`.
  it('leaves a header whose content gives itemSchema instead of schema undeclared', () => {
    const components = {
      headers: {
        Events: { content: { 'application/jsonl': { itemSchema: { type: 'object' } } } },
      },
    } as unknown as Components
    expect(makeHeadersDeclarations(components, zod)).toStrictEqual([])
  })

  it('leaves a header given by content undeclared for an adapter that cannot parse it', () => {
    const components = {
      headers: { Meta: { content: { 'application/json': { schema: { type: 'object' } } } } },
    } as unknown as Components
    expect(makeHeadersDeclarations(components, makeAdapter('typebox'))).toStrictEqual([])
  })

  it('pins a subtype to its name when the base it extends allows several values', () => {
    const components = {
      schemas: {
        Pet: { type: 'object', properties: { petType: { type: 'string', enum: ['Cat', 'Dog'] } } },
        Cat: { allOf: [{ $ref: '#/components/schemas/Pet' }] },
        Other: { type: 'object', properties: { petType: { const: 'other' } } },
      },
      headers: {
        P: {
          schema: {
            oneOf: [{ $ref: '#/components/schemas/Cat' }, { $ref: '#/components/schemas/Other' }],
            discriminator: { propertyName: 'petType' },
          },
        },
      },
    } as unknown as Components
    const code = makeHeadersDeclarations(components, zod)[0]?.code
    expect(code).toBe(
      'export const PHeaderSchema=z.xor([z.intersection(CatSchema,z.object({petType:z.literal("Cat")})),z.intersection(OtherSchema,z.object({petType:z.literal("other")}))])',
    )
  })

  // The rename leaves the pointer alone: it names the part (a string), not the `bar` (a
  // boolean) or `Bar` (a number) component its last token spells (#681).
  it('reads a deep component pointer as the part it points at', () => {
    const components = {
      schemas: {
        Foo: { type: 'object', properties: { bar: { type: 'string' } } },
        Bar: { type: 'number' },
        bar: { type: 'boolean' },
      },
      headers: {
        H: {
          schema: { type: 'array', items: { $ref: '#/components/schemas/Foo/properties/bar' } },
        },
      },
    } as unknown as Components
    expect(makeHeadersDeclarations(components, zod)[0]?.code).toBe(
      'export const HHeaderSchema=z.array(z.string())',
    )
  })
})

describe('a header given by content named from components.mediaTypes (#246)', () => {
  it('declares the schema of the media type its $ref names', () => {
    const components = {
      mediaTypes: {
        Meta: { schema: { type: 'object', properties: { a: { type: 'string' } } } },
        Alias: { $ref: '#/components/mediaTypes/Meta' },
      },
      headers: {
        Meta: { content: { 'application/json': { $ref: '#/components/mediaTypes/Alias' } } },
      },
    } as unknown as Components
    const code = makeHeadersDeclarations(components, zod)[0]?.code ?? ''
    expect(code.startsWith('export const MetaHeaderSchema=')).toBe(true)
    expect(code).toBe(
      "export const MetaHeaderSchema=z.preprocess((val)=>{if(typeof val!=='string')return val;try{return globalThis.JSON.parse(val)}catch{return val}},z.object({a:z.string().exactOptional()}))",
    )
  })

  it.each([
    [{ Loop: { $ref: '#/components/mediaTypes/Loop' } }, '#/components/mediaTypes/Loop'],
    [{}, '#/components/mediaTypes/Missing'],
    [{}, '#/components/schemas/Meta'],
  ])('declares nothing for a $ref that leads to no media type: %o, %s', (mediaTypes, $ref) => {
    const components = {
      mediaTypes,
      headers: { Meta: { content: { 'application/json': { $ref } } } },
    } as unknown as Components
    expect(makeHeadersDeclarations(components, zod)).toStrictEqual([])
  })
})

describe('a content $ref with percent-encoding (#300 review)', () => {
  it('reads the media type the decoded name names', () => {
    const components = {
      mediaTypes: { 'My Meta': { schema: { type: 'object' } } },
      headers: {
        Meta: { content: { 'application/json': { $ref: '#/components/mediaTypes/My%20Meta' } } },
      },
    } as unknown as Components
    expect(makeHeadersDeclarations(components, zod)[0]?.code).toBe(
      "export const MetaHeaderSchema=z.preprocess((val)=>{if(typeof val!=='string')return val;try{return globalThis.JSON.parse(val)}catch{return val}},z.object({}))",
    )
  })
})

// #408: the comment lines schema-truth writes for a declaration reach a header's too.
describe('a header declaration carries the comments schema-truth wrote for it', () => {
  it('writes the comment above the declaration', () => {
    const adapter: ComponentAdapter = {
      ...makeAdapter('typebox'),
      toExpressionParts: () => ({ expression: 'Type.Any()', comments: ['// a note'] }),
    }
    const components = {
      headers: { 'X-Not': { schema: { not: { type: 'string' } } } },
    } as unknown as Components
    expect(makeHeadersCode(components, adapter)).toBe(`import { Type } from 'typebox'

// a note
export const XNotHeaderSchema=Type.Any()
`)
  })
})

describe('two keys that read as one identifier (#582)', () => {
  it('declares each under a name of its own', () => {
    const components = {
      headers: { rate: { schema: { type: 'integer' } }, Rate: { schema: { type: 'string' } } },
    } as unknown as Components
    expect(makeHeadersCode(components, zod)).toBe(
      "import * as z from 'zod'\n\nexport const RateHeaderSchema=z.int();export const Rate2HeaderSchema=z.string()\n",
    )
  })
})

describe('a header whose schema carries definitions', () => {
  it('writes the schema alone', () => {
    const components = {
      headers: { Flag: { schema: { type: 'string', $defs: { A: {} }, definitions: { B: {} } } } },
    } as unknown as Components
    expect(makeHeadersCode(components, zod)).toBe(`import * as z from 'zod'

export const FlagHeaderSchema=z.string()
`)
  })
})

// The header `Foo` and the schema `FooHeader` both declared `FooHeaderSchema` (#856).
describe('a header whose constant a schema has (#856)', () => {
  it('numbers the header', () => {
    const components = {
      schemas: { FooHeader: { type: 'integer' } },
      headers: { Foo: { schema: { type: 'string' } } },
    } as unknown as Components
    expect(
      makeHeadersDeclarations(components, makeAdapter('zod'), { exportTypes: true }).map(
        ({ varName, code }) => [varName, code.slice(code.indexOf('export type'))],
      ),
    ).toStrictEqual([
      ['Foo2HeaderSchema', 'export type Foo2Header=z.infer<typeof Foo2HeaderSchema>'],
    ])
  })
})
