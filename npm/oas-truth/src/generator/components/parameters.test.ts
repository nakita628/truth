import { describe, expect, it } from 'vite-plus/test'

import { makeAdapter } from '../../adapter/index.js'
import type { Components } from '../../openapi/index.js'
import { makeHeadersDeclarations } from './headers.js'
import { makeMediaTypesDeclarations } from './media-types.js'
import { makeParametersCode, makeParametersDeclarations } from './parameters.js'
import { makeSchemaDeclarations } from './schemas.js'

const zod = makeAdapter('zod')
const valibot = makeAdapter('valibot')
const arktype = makeAdapter('arktype')
const effect = makeAdapter('effect')

describe('makeParametersCode', () => {
  it('coerces a zod query param and appends a z.infer alias when requested', () => {
    const components = {
      parameters: {
        Limit: { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1 } },
      },
    } as unknown as Components
    expect(makeParametersCode(components, zod, true)).toBe(
      "import * as z from 'zod'\n\nexport const LimitParamsSchema=z.preprocess((val)=>typeof val==='string'&&/^-?(?:0|[1-9]\\d*)$/.test(val)?globalThis.Number(val):val,z.number().int().min(1))\n\nexport type LimitParams=z.infer<typeof LimitParamsSchema>\n",
    )
  })

  it('omits the type alias by default', () => {
    const components = {
      parameters: { Limit: { name: 'limit', in: 'query', schema: { type: 'integer' } } },
    } as unknown as Components
    expect(makeParametersCode(components, zod)).toBe(
      "import * as z from 'zod'\n\nexport const LimitParamsSchema=z.preprocess((val)=>typeof val==='string'&&/^-?(?:0|[1-9]\\d*)$/.test(val)?globalThis.Number(val):val,z.number().int())\n",
    )
  })

  it('coerces a valibot query param with a v.InferOutput alias', () => {
    const components = {
      parameters: {
        Limit: { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1 } },
      },
    } as unknown as Components
    expect(makeParametersCode(components, valibot, true)).toBe(
      "import * as v from 'valibot'\n\nexport const LimitParamsSchema=v.pipe(v.string(),v.regex(/^-?(?:0|[1-9]\\d*)$/),v.metadata({type:'integer',minimum:1}),v.transform((input)=>globalThis.Number(input)),v.number(),v.safeInteger(),v.minValue(1))\n\nexport type LimitParams=v.InferOutput<typeof LimitParamsSchema>\n",
    )
  })

  it('coerces an arktype query param with a typeof X.infer alias', () => {
    const components = {
      parameters: {
        Limit: { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1 } },
      },
    } as unknown as Components
    expect(makeParametersCode(components, arktype, true)).toBe(
      'import { type } from \'arktype\'\n\nexport const LimitParamsSchema=type("string").pipe((data, ctx) => { const value = /^-?(?:0|[1-9]\\d*)$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN; return globalThis.Number.isSafeInteger(value) ? value : ctx.error("an integer") }).to("number.integer >= 1")\n\nexport type LimitParams=typeof LimitParamsSchema.infer\n',
    )
  })

  it('coerces an effect query param with a Schema.Schema.Type alias', () => {
    const components = {
      parameters: { Limit: { name: 'limit', in: 'query', schema: { type: 'integer' } } },
    } as unknown as Components
    expect(makeParametersCode(components, effect, true)).toBe(
      "import { Schema, SchemaTransformation } from 'effect'\n\nexport const LimitParamsSchema=Schema.String.check(Schema.isPattern(/^-?(?:0|[1-9]\\d*)$/)).pipe(Schema.decodeTo(Schema.Finite,SchemaTransformation.transform({decode:(input)=>globalThis.Number(input),encode:(output)=>globalThis.String(output)}))).check(Schema.isInt())\n\nexport type LimitParams=Schema.Schema.Type<typeof LimitParamsSchema>\n",
    )
  })

  it('coerces a path param', () => {
    const components = {
      parameters: { Id: { name: 'id', in: 'path', schema: { type: 'integer' } } },
    } as unknown as Components
    expect(makeParametersCode(components, zod)).toBe(
      "import * as z from 'zod'\n\nexport const IdParamsSchema=z.preprocess((val)=>typeof val==='string'&&/^-?(?:0|[1-9]\\d*)$/.test(val)?globalThis.Number(val):val,z.number().int())\n",
    )
  })

  it('coerces a header param', () => {
    const components = {
      parameters: { Trace: { name: 'trace', in: 'header', schema: { type: 'integer' } } },
    } as unknown as Components
    expect(makeParametersCode(components, zod)).toBe(
      "import * as z from 'zod'\n\nexport const TraceParamsSchema=z.preprocess((val)=>typeof val==='string'&&/^-?(?:0|[1-9]\\d*)$/.test(val)?globalThis.Number(val):val,z.number().int())\n",
    )
  })

  it('coerces a cookie param', () => {
    const components = {
      parameters: { Session: { name: 'session', in: 'cookie', schema: { type: 'boolean' } } },
    } as unknown as Components
    expect(makeParametersCode(components, zod)).toBe(
      "import * as z from 'zod'\n\nexport const SessionParamsSchema=z.stringbool()\n",
    )
  })

  it('splits a form param with explode: false on commas', () => {
    const components = {
      parameters: {
        Ids: {
          name: 'ids',
          in: 'query',
          style: 'form',
          explode: false,
          schema: { type: 'array', items: { type: 'integer' } },
        },
      },
    } as unknown as Components
    expect(makeParametersCode(components, zod)).toBe(
      "import * as z from 'zod'\n\nexport const IdsParamsSchema=z.preprocess((val)=>{if(typeof val!=='string')return val;const text=val;return (text===''?[]:text.split(\",\"))},z.preprocess((val)=>(val===undefined||globalThis.Array.isArray(val)?val:[val]),z.array(z.preprocess((val)=>typeof val==='string'&&/^-?(?:0|[1-9]\\d*)$/.test(val)?globalThis.Number(val):val,z.number().int()))))\n",
    )
  })

  it('gathers a deepObject param from its bracketed keys', () => {
    const components = {
      parameters: {
        Filter: {
          name: 'filter',
          in: 'query',
          style: 'deepObject',
          explode: true,
          schema: { type: 'object', properties: { q: { type: 'string' } } },
        },
      },
    } as unknown as Components
    expect(makeParametersCode(components, valibot)).toBe(
      'import * as v from \'valibot\'\n\nexport const FilterParamsSchema=v.pipe(v.unknown(),v.metadata({type:"object",properties:{q:{type:"string"}}}),v.transform((input)=>{if(typeof input!==\'object\'||input===null||globalThis.Array.isArray(input))return input;const out=globalThis.Object.entries(input).reduce<{[k:string]:unknown}>((acc,[key,value])=>{const name=/^[^[\\]]+\\[([^\\]]+)\\]$/u.exec(key)?.[1];return name===undefined?acc:{...acc,[name]:value}},{});return globalThis.Object.keys(out).length>0?out:input}),v.object({q:v.exactOptional(v.string())}))\n',
    )
  })

  it('reads an empty value as absent with allowEmptyValue', () => {
    const components = {
      parameters: {
        Flag: { name: 'flag', in: 'query', allowEmptyValue: true, schema: { type: 'string' } },
      },
    } as unknown as Components
    expect(makeParametersCode(components, zod)).toBe(
      "import * as z from 'zod'\n\nexport const FlagParamsSchema=z.preprocess((val)=>(val===''?undefined:val),z.string())\n",
    )
  })

  it('ignores a style schema-truth does not know', () => {
    const components = {
      parameters: {
        Ids: {
          name: 'ids',
          in: 'path',
          style: 'unknown',
          schema: { type: 'array', items: { type: 'integer' } },
        },
      },
    } as unknown as Components
    expect(makeParametersCode(components, zod)).toBe(
      makeParametersCode(
        {
          parameters: {
            Ids: { name: 'ids', in: 'path', schema: { type: 'array', items: { type: 'integer' } } },
          },
        },
        zod,
      ),
    )
  })

  it('joins multiple params with a semicolon', () => {
    const components = {
      parameters: {
        Limit: { name: 'limit', in: 'query', schema: { type: 'integer' } },
        Offset: { name: 'offset', in: 'query', schema: { type: 'integer' } },
      },
    } as unknown as Components
    expect(makeParametersCode(components, zod)).toBe(
      "import * as z from 'zod'\n\nexport const LimitParamsSchema=z.preprocess((val)=>typeof val==='string'&&/^-?(?:0|[1-9]\\d*)$/.test(val)?globalThis.Number(val):val,z.number().int());export const OffsetParamsSchema=z.preprocess((val)=>typeof val==='string'&&/^-?(?:0|[1-9]\\d*)$/.test(val)?globalThis.Number(val):val,z.number().int())\n",
    )
  })

  it('skips a param without a schema', () => {
    const components = {
      parameters: { X: { name: 'x', in: 'query' } },
    } as unknown as Components
    expect(makeParametersCode(components, zod)).toBe('')
  })

  it('returns an empty string when parameters is missing', () => {
    expect(makeParametersCode({}, zod)).toBe('')
  })

  it('returns an empty string when parameters is empty', () => {
    expect(makeParametersCode({ parameters: {} }, zod)).toBe('')
  })
})

describe('makeParametersDeclarations', () => {
  it('returns one entry without an import line', () => {
    const components = {
      parameters: { Limit: { name: 'limit', in: 'query', schema: { type: 'integer' } } },
    } as unknown as Components
    expect(makeParametersDeclarations(components, zod)).toStrictEqual([
      {
        name: 'Limit',
        varName: 'LimitParamsSchema',
        fileName: 'limit',
        code: "export const LimitParamsSchema=z.preprocess((val)=>typeof val==='string'&&/^-?(?:0|[1-9]\\d*)$/.test(val)?globalThis.Number(val):val,z.number().int())",
      },
    ])
  })

  it('returns two entries and nothing for a missing kind', () => {
    const components = {
      parameters: {
        Limit: { name: 'limit', in: 'query', schema: { type: 'integer' } },
        Offset: { name: 'offset', in: 'query', schema: { type: 'integer' } },
      },
    } as unknown as Components
    expect(makeParametersDeclarations(components, zod).map((d) => d.name)).toStrictEqual([
      'Limit',
      'Offset',
    ])
    expect(makeParametersDeclarations({}, zod)).toStrictEqual([])
  })

  it('does not wrap a parameter when wrapSchema checks for response-content', () => {
    const hook = {
      ...zod,
      wrapSchema: (expr: string, slot?: string) =>
        slot === 'response-content' ? `resolver(${expr})` : expr,
    }
    const components = {
      parameters: { Limit: { name: 'limit', in: 'query', schema: { type: 'integer' } } },
    } as unknown as Components
    expect(makeParametersDeclarations(components, hook)[0]?.code).toBe(
      "export const LimitParamsSchema=z.preprocess((val)=>typeof val==='string'&&/^-?(?:0|[1-9]\\d*)$/.test(val)?globalThis.Number(val):val,z.number().int())",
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
      parameters: { Filter: { name: 'filter', in: 'header', schema: filter } },
    } as unknown as Components
    const code = makeParametersCode(components, zod)
    expect(code).toBe(`import * as z from 'zod'

export const FilterParamsSchema=z.union([z.intersection(ComparisonFilterSchema,z.object({type:z.enum(["eq","ne"])})),z.intersection(CompoundFilterSchema,z.object({type:z.enum(["and","or"])}))])
`)
  })
})

describe('a parameter given by content (#158)', () => {
  it('declares the schema of its media type, its text read as JSON', () => {
    const components = {
      parameters: {
        Filter: {
          name: 'filter',
          in: 'query',
          content: {
            'application/json': {
              schema: { type: 'object', properties: { a: { type: 'integer' } } },
            },
          },
        },
      },
    } as unknown as Components
    const code = makeParametersDeclarations(components, zod)[0]?.code ?? ''
    expect(code.startsWith('export const FilterParamsSchema=')).toBe(true)
    expect(code).toBe(
      "export const FilterParamsSchema=((s)=>z.preprocess((val:z.input<typeof s>,ctx)=>{if(typeof val!=='string')return val;try{return globalThis.JSON.parse(val)}catch{ctx.addIssue({code:'custom',message:'Invalid JSON',input:val});return z.NEVER}},s))(z.object({a:z.int().exactOptional()}))",
    )
  })

  it('declares nothing for content with no schema', () => {
    const components = {
      parameters: { Filter: { name: 'filter', in: 'query', content: { 'application/json': {} } } },
    } as unknown as Components
    expect(makeParametersDeclarations(components, zod)).toStrictEqual([])
  })
})

describe('a parameter given by content (#158 second review)', () => {
  // #299: OpenAPI 3.2 does not say how a parameter's text splits into the items of `itemSchema`.
  it('leaves it undeclared when its content gives itemSchema instead of schema', () => {
    const components = {
      parameters: {
        Events: {
          name: 'events',
          in: 'query',
          content: { 'application/jsonl': { itemSchema: { type: 'object' } } },
        },
      },
    } as unknown as Components
    expect(makeParametersDeclarations(components, zod)).toStrictEqual([])
  })

  it('leaves it undeclared for an adapter that cannot parse it', () => {
    const components = {
      parameters: {
        F: {
          name: 'f',
          in: 'query',
          content: { 'application/json': { schema: { type: 'object' } } },
        },
      },
    } as unknown as Components
    expect(makeParametersDeclarations(components, makeAdapter('typebox'))).toStrictEqual([])
  })

  it('does not read style or explode, which do not apply to it', () => {
    const base = {
      name: 'f',
      in: 'query',
      content: { 'application/json': { schema: { type: 'array', items: { type: 'string' } } } },
    }
    const plain = makeParametersDeclarations(
      { parameters: { F: base } } as unknown as Components,
      zod,
    )[0]?.code
    const styled = makeParametersDeclarations(
      {
        parameters: { F: { ...base, style: 'pipeDelimited', explode: false } },
      } as unknown as Components,
      zod,
    )[0]?.code
    expect(styled).toBe(plain)
  })
})

describe('a parameter given by content named from components.mediaTypes (#246)', () => {
  it('declares the schema of the media type its $ref names', () => {
    const components = {
      mediaTypes: { 'a/b': { schema: { type: 'object', properties: { a: { type: 'integer' } } } } },
      parameters: {
        Filter: {
          name: 'filter',
          in: 'query',
          content: { 'application/json': { $ref: '#/components/mediaTypes/a~1b' } },
        },
      },
    } as unknown as Components
    const code = makeParametersDeclarations(components, zod)[0]?.code ?? ''
    expect(code.startsWith('export const FilterParamsSchema=')).toBe(true)
    expect(code).toBe(
      "export const FilterParamsSchema=((s)=>z.preprocess((val:z.input<typeof s>,ctx)=>{if(typeof val!=='string')return val;try{return globalThis.JSON.parse(val)}catch{ctx.addIssue({code:'custom',message:'Invalid JSON',input:val});return z.NEVER}},s))(z.object({a:z.int().exactOptional()}))",
    )
  })
})

// #216: a parameter's default beside a `$ref` is read against the component too.
describe('a parameter default beside a component reference', () => {
  it('leaves out a default the component does not take', () => {
    const components = {
      schemas: { Direction: { type: 'string', enum: ['Left', 'Right'] } },
      parameters: {
        direction: {
          name: 'direction',
          in: 'query',
          schema: { $ref: '#/components/schemas/Direction', default: 'right' },
        },
        side: {
          name: 'side',
          in: 'query',
          schema: { $ref: '#/components/schemas/Direction', default: 'Left' },
        },
      },
    } as unknown as Components
    expect(makeParametersCode(components, makeAdapter('zod'))).toBe(
      'import * as z from \'zod\'\n\nexport const DirectionParamsSchema=DirectionSchema;export const SideParamsSchema=DirectionSchema.default("Left")\n',
    )
  })
})

// #408: the comment lines schema-truth writes for a declaration reach a parameter's too.
describe('a parameter declaration carries the comments schema-truth wrote for it', () => {
  const components = {
    parameters: {
      level: { name: 'level', in: 'query', schema: { enum: ['1', 1], default: 1 } },
      size: { name: 'size', in: 'query', schema: { type: 'integer' } },
    },
  } as unknown as Components
  const comment =
    '// ⚠️ enum member 1 is never read from the wire: its text "1" reads as the string member'

  it.each([
    [
      'zod',
      `import * as z from 'zod'

// ⚠️ enum member 1 is never read from the wire: its text "1" reads as the string member
export const LevelParamsSchema=z.union([z.literal("1"),z.literal(1)]).default(1);export const SizeParamsSchema=z.preprocess((val)=>typeof val==='string'&&/^-?(?:0|[1-9]\\d*)$/.test(val)?globalThis.Number(val):val,z.number().int())
`,
    ],
    [
      'valibot',
      `import * as v from 'valibot'

// ⚠️ enum member 1 is never read from the wire: its text "1" reads as the string member
export const LevelParamsSchema=v.optional(v.union([v.literal("1"),v.literal(1)]),1);export const SizeParamsSchema=v.pipe(v.string(),v.regex(/^-?(?:0|[1-9]\\d*)$/),v.metadata({type:'integer'}),v.transform((input)=>globalThis.Number(input)),v.number(),v.safeInteger())
`,
    ],
  ] as const)('%s writes the wire enum comment above the declaration', (library, expected) => {
    expect(makeParametersCode(components, makeAdapter(library))).toBe(expected)
  })

  it('keeps the comment in the declaration of a split file', () => {
    const [level, size] = makeParametersDeclarations(components, zod)
    expect(level?.code.startsWith(`${comment}\nexport const LevelParamsSchema=`)).toBe(true)
    expect(size?.code.startsWith('export const SizeParamsSchema=')).toBe(true)
  })
})

// #408: a parameter that refers to a component is read from wire text as an inline one is.
describe('a parameter that refers to a component schema', () => {
  const components = {
    schemas: {
      Count: { type: 'integer', minimum: 1 },
      Word: { type: 'string', enum: ['a', 'b'] },
      Ids: { type: 'array', items: { $ref: '#/components/schemas/Count' } },
      Tree: {
        type: 'object',
        properties: {
          size: { type: 'integer' },
          child: { $ref: '#/components/schemas/Tree' },
        },
      },
      Pet: {
        oneOf: [{ $ref: '#/components/schemas/Count' }],
        discriminator: { propertyName: 'kind' },
      },
    },
    parameters: {
      count: { name: 'count', in: 'query', schema: { $ref: '#/components/schemas/Count' } },
      inline: { name: 'inline', in: 'query', schema: { type: 'integer', minimum: 1 } },
      paged: {
        name: 'paged',
        in: 'query',
        schema: { $ref: '#/components/schemas/Count', default: 2 },
      },
      word: { name: 'word', in: 'query', schema: { $ref: '#/components/schemas/Word' } },
      ids: { name: 'ids', in: 'query', schema: { $ref: '#/components/schemas/Ids' } },
      tree: { name: 'tree', in: 'query', schema: { $ref: '#/components/schemas/Tree' } },
      pet: { name: 'pet', in: 'query', schema: { $ref: '#/components/schemas/Pet' } },
      body: {
        name: 'body',
        in: 'query',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/Count' } } },
      },
    },
  } as unknown as Components
  const expressions = (library: 'zod' | 'valibot' | 'arktype' | 'effect' | 'typebox') =>
    Object.fromEntries(
      makeParametersDeclarations(components, makeAdapter(library)).map(({ name, code }) => [
        name,
        code.slice(code.indexOf('=') + 1),
      ]),
    )

  it.each([
    [
      'zod',
      "z.preprocess((val)=>typeof val==='string'&&/^-?(?:0|[1-9]\\d*)$/.test(val)?globalThis.Number(val):val,z.number().int().min(1))",
    ],
    [
      'valibot',
      "v.pipe(v.string(),v.regex(/^-?(?:0|[1-9]\\d*)$/),v.metadata({type:'integer',minimum:1}),v.transform((input)=>globalThis.Number(input)),v.number(),v.safeInteger(),v.minValue(1))",
    ],
    [
      'arktype',
      'type("string").pipe((data, ctx) => { const value = /^-?(?:0|[1-9]\\d*)$/.test(data) ? globalThis.Number(data) : globalThis.Number.NaN; return globalThis.Number.isSafeInteger(value) ? value : ctx.error("an integer") }).to("number.integer >= 1")',
    ],
    [
      'effect',
      'Schema.String.check(Schema.isPattern(/^-?(?:0|[1-9]\\d*)$/)).pipe(Schema.decodeTo(Schema.Finite,SchemaTransformation.transform({decode:(input)=>globalThis.Number(input),encode:(output)=>globalThis.String(output)}))).check(Schema.isInt(),Schema.isGreaterThanOrEqualTo(1))',
    ],
    [
      'typebox',
      'Codec(Type.Refine(Type.Refine(Type.String({pattern:"^-?(?:0|[1-9]\\\\d*)$"}),(value)=>globalThis.Number.isSafeInteger(globalThis.Number(value)),()=>"must be a safe integer"),(value)=>globalThis.Number(value)>=1,()=>"must be >= 1")).Decode((value)=>globalThis.Number(value)).Encode((value)=>globalThis.String(value))',
    ],
  ] as const)('%s reads the component as it reads the same schema inline', (library, expected) => {
    const { count, inline } = expressions(library)
    expect(count).toBe(inline)
    expect(count).toBe(expected)
  })

  it('keeps the keywords beside the reference', () => {
    expect(expressions('zod').paged).toBe(`${expressions('zod').inline}.default(2)`)
  })

  it('reads a component reached through another one', () => {
    expect(expressions('zod').ids).toBe(
      `z.preprocess((val)=>(val===undefined||globalThis.Array.isArray(val)?val:[val]),z.array(${expressions('zod').inline}))`,
    )
  })

  it('leaves a reference whose component takes the text as it is', () => {
    expect(expressions('zod').word).toBe('WordSchema')
  })

  it('reads a recursive component once and leaves the reference back to it', () => {
    const { tree } = expressions('zod')
    expect(tree).toBe(
      "z.object({size:z.preprocess((val)=>typeof val==='string'&&/^-?(?:0|[1-9]\\d*)$/.test(val)?globalThis.Number(val):val,z.number().int()).exactOptional(),child:TreeSchema.exactOptional()})",
    )
  })

  it('leaves a schema that holds a discriminator, and one given by content', () => {
    expect(expressions('zod').pet).toBe('PetSchema')
    expect(expressions('zod').body).toBe(
      "((s)=>z.preprocess((val:z.input<typeof s>,ctx)=>{if(typeof val!=='string')return val;try{return globalThis.JSON.parse(val)}catch{ctx.addIssue({code:'custom',message:'Invalid JSON',input:val});return z.NEVER}},s))(CountSchema)",
    )
  })

  it('imports Codec for a TypeBox parameter read from its text', () => {
    expect(makeParametersCode(components, makeAdapter('typebox')))
      .toBe(`import { Codec, Type } from 'typebox'

export const CountParamsSchema=Codec(Type.Refine(Type.Refine(Type.String({pattern:"^-?(?:0|[1-9]\\\\d*)$"}),(value)=>globalThis.Number.isSafeInteger(globalThis.Number(value)),()=>"must be a safe integer"),(value)=>globalThis.Number(value)>=1,()=>"must be >= 1")).Decode((value)=>globalThis.Number(value)).Encode((value)=>globalThis.String(value));export const InlineParamsSchema=Codec(Type.Refine(Type.Refine(Type.String({pattern:"^-?(?:0|[1-9]\\\\d*)$"}),(value)=>globalThis.Number.isSafeInteger(globalThis.Number(value)),()=>"must be a safe integer"),(value)=>globalThis.Number(value)>=1,()=>"must be >= 1")).Decode((value)=>globalThis.Number(value)).Encode((value)=>globalThis.String(value));export const PagedParamsSchema=Type.Optional(Type.Intersect([Codec(Type.Refine(Type.Refine(Type.String({pattern:"^-?(?:0|[1-9]\\\\d*)$"}),(value)=>globalThis.Number.isSafeInteger(globalThis.Number(value)),()=>"must be a safe integer"),(value)=>globalThis.Number(value)>=1,()=>"must be >= 1")).Decode((value)=>globalThis.Number(value)).Encode((value)=>globalThis.String(value))],{default:2}));export const WordParamsSchema=WordSchema;export const IdsParamsSchema=Type.Array(Codec(Type.Refine(Type.Refine(Type.String({pattern:"^-?(?:0|[1-9]\\\\d*)$"}),(value)=>globalThis.Number.isSafeInteger(globalThis.Number(value)),()=>"must be a safe integer"),(value)=>globalThis.Number(value)>=1,()=>"must be >= 1")).Decode((value)=>globalThis.Number(value)).Encode((value)=>globalThis.String(value)));export const TreeParamsSchema=Type.Object({size:Type.Optional(Codec(Type.Refine(Type.String({pattern:"^-?(?:0|[1-9]\\\\d*)$"}),(value)=>globalThis.Number.isSafeInteger(globalThis.Number(value)),()=>"must be a safe integer")).Decode((value)=>globalThis.Number(value)).Encode((value)=>globalThis.String(value))),child:Type.Optional(TreeSchema)});export const PetParamsSchema=PetSchema
`)
  })
})

describe('two keys that read as one identifier (#582)', () => {
  it('declares each under a name of its own', () => {
    const components = {
      parameters: {
        id: { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        Id: { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
      },
    } as unknown as Components
    expect(makeParametersCode(components, zod)).toBe(
      "import * as z from 'zod'\n\nexport const IdParamsSchema=z.uuid();export const Id2ParamsSchema=z.string()\n",
    )
    expect(
      makeParametersDeclarations(components, zod).map(({ name, varName, fileName }) => ({
        name,
        varName,
        fileName,
      })),
    ).toStrictEqual([
      { name: 'id', varName: 'IdParamsSchema', fileName: 'id' },
      { name: 'Id', varName: 'Id2ParamsSchema', fileName: 'id2' },
    ])
  })
})

// An entry of `components.parameters` may be a Reference Object to another one, with a
// description of its own (#642).
describe('makeParametersDeclarations with a parameter alias', () => {
  const limit =
    "z.preprocess((val)=>typeof val==='string'&&/^-?(?:0|[1-9]\\d*)$/.test(val)?globalThis.Number(val):val,z.number().int().min(1))"

  it('declares an alias, before or after the parameter it names, as that parameter', () => {
    const components = {
      parameters: {
        Alias: { $ref: '#/components/parameters/Limit', description: 'Page size' },
        Limit: {
          name: 'limit',
          in: 'query',
          required: true,
          schema: { type: 'integer', minimum: 1 },
        },
        Again: { $ref: '#/components/parameters/Alias' },
      },
    } as unknown as Components
    expect(
      makeParametersDeclarations(components, zod).map(({ name, varName, code }) => [
        name,
        varName,
        code,
      ]),
    ).toStrictEqual([
      ['Alias', 'AliasParamsSchema', `export const AliasParamsSchema=${limit}`],
      ['Limit', 'LimitParamsSchema', `export const LimitParamsSchema=${limit}`],
      ['Again', 'AgainParamsSchema', `export const AgainParamsSchema=${limit}`],
    ])
  })

  it('leaves out an alias that names no parameter, or leads back to itself', () => {
    const components = {
      parameters: {
        Limit: { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1 } },
        Missing: { $ref: '#/components/parameters/Nowhere' },
        Loop: { $ref: '#/components/parameters/Back' },
        Back: { $ref: '#/components/parameters/Loop' },
        Schema: { $ref: '#/components/schemas/Limit' },
      },
      schemas: { Limit: { type: 'integer' } },
    } as unknown as Components
    expect(makeParametersDeclarations(components, zod).map(({ name }) => name)).toStrictEqual([
      'Limit',
    ])
  })
})

// OpenAPI 3.1 takes a boolean as a Schema Object: `true` is the empty schema, and `false` the
// schema no value matches (JSON Schema §4.3.2).
describe('a parameter whose schema is a boolean (#824)', () => {
  const components: Components = {
    parameters: {
      Any: { name: 'any', in: 'query', required: true, schema: true },
      Empty: { name: 'empty', in: 'query', required: true, schema: {} },
      None: { name: 'none', in: 'query', schema: false },
      Alias: { $ref: '#/components/parameters/None', description: 'Retired' },
    },
  }

  it.each([
    ['zod', 'z.any()', 'z.never()'],
    ['valibot', 'v.any()', 'v.never()'],
    ['arktype', 'type("unknown")', 'type("never")'],
    ['effect', 'Schema.Unknown', 'Schema.Never'],
    ['typebox', 'Type.Any()', 'Type.Never()'],
  ] as const)('%s: true takes any value, as {} does, and false takes none', (lib, any, never) => {
    expect(
      makeParametersDeclarations(components, makeAdapter(lib)).map(({ code }) => code),
    ).toStrictEqual([
      `export const AnyParamsSchema=${any}`,
      `export const EmptyParamsSchema=${any}`,
      `export const NoneParamsSchema=${never}`,
      `export const AliasParamsSchema=${never}`,
    ])
  })

  it('reads it as the text of its parameter, in a document with component schemas too', () => {
    const flag = { name: 'flag', in: 'query', allowEmptyValue: true, schema: false } as const
    expect(
      makeParametersDeclarations(
        { schemas: { Id: { type: 'integer' } }, parameters: { Flag: flag } },
        zod,
      ).map(({ code }) => code),
    ).toStrictEqual([
      "export const FlagParamsSchema=z.preprocess((val)=>(val===''?undefined:val),z.never())",
    ])
  })
})

// A parameter is sent with a request, which does without a required `readOnly` property.
describe('a parameter that requires a readOnly property (#823)', () => {
  const schema = {
    type: 'object',
    required: ['id', 'name'],
    properties: { id: { type: 'string', readOnly: true }, name: { type: 'string' } },
  } as const
  const pet = { $ref: '#/components/schemas/Pet' } as const
  const parameters: Components['parameters'] = {
    Inline: { name: 'inline', in: 'query', schema },
    Component: { name: 'component', in: 'query', schema: pet },
    Json: { name: 'json', in: 'query', content: { 'application/json': { schema: pet } } },
  }

  it('leaves the property optional, inline, through a component and in its content', () => {
    const codes = makeParametersDeclarations({ schemas: { Pet: schema }, parameters }, zod).map(
      ({ code }) => code,
    )
    const object = 'z.object({id:z.string().meta({readOnly:true}).exactOptional(),name:z.string()})'
    expect(codes).toStrictEqual([
      `export const InlineParamsSchema=${object}`,
      `export const ComponentParamsSchema=${object}`,
      "export const JsonParamsSchema=((s)=>z.preprocess((val:z.input<typeof s>,ctx)=>{if(typeof val!=='string')return val;try{return globalThis.JSON.parse(val)}catch{ctx.addIssue({code:'custom',message:'Invalid JSON',input:val});return z.NEVER}},s))(PetRequestSchema)",
    ])
  })
})

// Definitions say nothing of the value, and each was declared where an expression belongs. A
// parameter reads a component as text, so it is written with what the component carries.
describe('a parameter whose schema carries definitions', () => {
  it('writes the schema alone, a component it refers to as well', () => {
    const Flag = { type: 'boolean', $defs: { Other: {} }, definitions: { Old: {} } }
    const components = {
      schemas: { Flag },
      parameters: {
        Inline: { name: 'inline', in: 'query', schema: Flag },
        Named: { name: 'named', in: 'query', schema: { $ref: '#/components/schemas/Flag' } },
        Beside: {
          name: 'beside',
          in: 'query',
          schema: { $ref: '#/components/schemas/Flag', $defs: { Other: {} } },
        },
      },
    } as unknown as Components
    expect(makeParametersCode(components, zod)).toBe(`import * as z from 'zod'

export const InlineParamsSchema=z.stringbool();export const NamedParamsSchema=z.stringbool();export const BesideParamsSchema=z.stringbool()
`)
  })
})

// The type of a schema `UserParamsSchema` shared its name with the constant the parameter `User`
// is declared as: a host that writes each kind to a module of its own and re-exports them
// together got TS2308 for the name both modules export (#856).
describe("a schema's type named like the constant of a parameter, header or media type (#856)", () => {
  const components = {
    schemas: {
      UserParamsSchema: { type: 'object', properties: { id: { type: 'string' } } },
      FooHeaderSchema: { type: 'string' },
      JsonMediaTypeSchema: { type: 'integer' },
    },
    parameters: { User: { name: 'user', in: 'query', schema: { type: 'string' } } },
    headers: { Foo: { schema: { type: 'string' } } },
    mediaTypes: { Json: { schema: { type: 'object' } } },
  } as unknown as Components
  const schemas = components.schemas ?? {}

  it('puts Type after the type the constant of one of those kinds names', () => {
    expect(
      makeSchemaDeclarations(schemas, zod, { exportTypes: true, components }).map(
        ({ typeName }) => typeName,
      ),
    ).toStrictEqual(['UserParamsSchemaType', 'FooHeaderSchemaType', 'JsonMediaTypeSchemaType'])
  })

  it('keeps the name of an entry that its kind leaves out', () => {
    const left = {
      schemas: {
        MissingParamsSchema: { type: 'string' },
        RefHeaderSchema: { type: 'string' },
        RefMediaTypeSchema: { type: 'string' },
        BareMediaTypeSchema: { type: 'string' },
      },
      parameters: { Missing: { $ref: '#/components/parameters/Nowhere' } },
      headers: { Ref: { $ref: '#/components/headers/Shared' }, Shared: { schema: {} } },
      mediaTypes: { Ref: { $ref: '#/components/mediaTypes/Bare' }, Bare: {} },
    } as unknown as Components
    expect(
      makeSchemaDeclarations(left.schemas ?? {}, zod, { exportTypes: true, components: left }).map(
        ({ typeName }) => typeName,
      ),
    ).toStrictEqual([
      'MissingParamsSchema',
      'RefHeaderSchema',
      'RefMediaTypeSchema',
      'BareMediaTypeSchema',
    ])
  })

  it('reads an entry that is not an object, as YAML gives for an empty one', () => {
    const empty = {
      schemas: { NilHeaderSchema: { type: 'string' }, NilMediaTypeSchema: { type: 'string' } },
      headers: { Nil: null },
      mediaTypes: { Nil: null },
      callbacks: { Nil: null },
    } as unknown as Components
    expect(
      makeSchemaDeclarations(empty.schemas ?? {}, zod, {
        exportTypes: true,
        components: empty,
      }).map(({ typeName }) => typeName),
    ).toStrictEqual(['NilHeaderSchema', 'NilMediaTypeSchema'])
  })

  it.each([
    ['zod', zod],
    ['valibot', valibot],
    ['arktype', arktype],
    ['effect', effect],
  ] as const)('%s: each name the kinds export is exported once', (_, adapter) => {
    const options = { exportTypes: true, components }
    const codes = [
      ...makeSchemaDeclarations(schemas, adapter, options),
      ...makeParametersDeclarations(components, adapter, options),
      ...makeHeadersDeclarations(components, adapter, options),
      ...makeMediaTypesDeclarations(components, adapter, options),
    ].map(({ code }) => code)
    const exported = codes.flatMap((code) =>
      [...code.matchAll(/export (?:const|type) (\w+)/gu)].map((m) => m[1]),
    )
    expect(exported).toStrictEqual([
      'UserParamsSchemaSchema',
      'UserParamsSchemaType',
      'FooHeaderSchemaSchema',
      'FooHeaderSchemaType',
      'JsonMediaTypeSchemaSchema',
      'JsonMediaTypeSchemaType',
      'UserParamsSchema',
      'UserParams',
      'FooHeaderSchema',
      'FooHeader',
      'JsonMediaTypeSchema',
      'JsonMediaType',
    ])
    expect(new Set(exported).size).toBe(exported.length)
  })
})
