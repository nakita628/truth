import { describe, expect, it } from 'vite-plus/test'

import { makeSchemaDeclarations } from '../generator/components/schemas.js'
import type { Schema } from '../openapi/index.js'
import { isParamStyle, makeAdapter } from './index.js'
import type { SchemaLib } from './index.js'

describe('renderImport', () => {
  it('zod', () => {
    expect(makeAdapter('zod').renderImport()).toBe("import * as z from 'zod'")
  })
  it('valibot', () => {
    expect(makeAdapter('valibot').renderImport()).toBe("import * as v from 'valibot'")
  })
  it('arktype', () => {
    expect(makeAdapter('arktype').renderImport()).toBe("import { type } from 'arktype'")
  })

  it('arktype adds scope when a cycle uses the container form', () => {
    expect(makeAdapter('arktype').renderImport({ cyclic: true })).toBe(
      "import { type, scope } from 'arktype'",
    )
  })
  it('effect', () => {
    expect(makeAdapter('effect').renderImport()).toBe("import { Schema } from 'effect'")
  })
  it('typebox', () => {
    expect(makeAdapter('typebox').renderImport()).toBe("import { Type } from 'typebox'")
  })

  it('typebox adds Static when type aliases are exported', () => {
    expect(makeAdapter('typebox').renderImport({ exportTypes: true })).toBe(
      "import { Type, type Static } from 'typebox'",
    )
  })

  it.each([
    ['Schema.String', "import { Schema } from 'effect'"],
    [
      'Schema.String.pipe(Schema.withDecodingDefault(Effect.succeed("a")))',
      "import { Effect, Schema } from 'effect'",
    ],
    [
      'Schema.decodeTo(Schema.BigInt,SchemaTransformation.transform({}))',
      "import { Schema, SchemaTransformation } from 'effect'",
    ],
    [
      'SchemaGetter.transform(SchemaIssue.make(Effect.succeed(1)))',
      "import { Effect, Schema, SchemaGetter, SchemaIssue } from 'effect'",
    ],
    ['MyEffect.succeed(1)', "import { Schema } from 'effect'"],
  ])('effect imports every module the code names: %s', (code, expected) => {
    expect(makeAdapter('effect').renderImport({ code })).toBe(expected)
  })

  it.each(['zod', 'valibot', 'typebox'] as const)('%s ignores the code', (lib) => {
    const adapter = makeAdapter(lib)
    expect(adapter.renderImport({ code: 'Effect.succeed(1)' })).toBe(adapter.renderImport())
  })
})

describe('toExpressionParts', () => {
  it('returns the marker comments apart from the expression', () => {
    expect(
      makeAdapter('typebox').toExpressionParts?.({ type: 'boolean', not: { const: true } }, 'query')
        .comments,
    ).toStrictEqual([
      '// FIXME: JSON Schema `not` is enforced on a string parameter only; TypeBox checks the text of any other parameter, not the value read from it',
    ])
  })

  it.each(['zod', 'valibot', 'arktype', 'typebox', 'effect'] as const)(
    '%s: matches toExpression and has no comments for a plain schema',
    (lib) => {
      const adapter = makeAdapter(lib)
      expect(adapter.toExpressionParts?.({ type: 'string' })).toStrictEqual({
        expression: adapter.toExpression({ type: 'string' }),
        comments: [],
      })
    },
  )
})

describe('renderTypeInfer', () => {
  it('zod', () => {
    expect(makeAdapter('zod').renderTypeInfer('FooSchema', 'Foo')).toBe(
      'export type Foo=z.infer<typeof FooSchema>',
    )
  })
  it('valibot', () => {
    expect(makeAdapter('valibot').renderTypeInfer('FooSchema', 'Foo')).toBe(
      'export type Foo=v.InferOutput<typeof FooSchema>',
    )
  })
  it('arktype', () => {
    expect(makeAdapter('arktype').renderTypeInfer('FooSchema', 'Foo')).toBe(
      'export type Foo=typeof FooSchema.infer',
    )
  })
  it('effect', () => {
    expect(makeAdapter('effect').renderTypeInfer('FooSchema', 'Foo')).toBe(
      'export type Foo=Schema.Schema.Type<typeof FooSchema>',
    )
  })
  it('typebox', () => {
    expect(makeAdapter('typebox').renderTypeInfer('FooSchema', 'Foo')).toBe(
      'export type Foo=Static<typeof FooSchema>',
    )
  })
})

describe('toExpression strips the export wrapper and routes per library', () => {
  it('zod', () => {
    expect(makeAdapter('zod').toExpression({ type: 'string' })).toBe('z.string()')
  })
  it('valibot', () => {
    expect(makeAdapter('valibot').toExpression({ type: 'string' })).toBe('v.string()')
  })
  it('arktype', () => {
    expect(makeAdapter('arktype').toExpression({ type: 'string' })).toBe('type("string")')
  })
  it('effect', () => {
    expect(makeAdapter('effect').toExpression({ type: 'string' })).toBe('Schema.String')
  })
  it('typebox', () => {
    expect(makeAdapter('typebox').toExpression({ type: 'string' })).toBe('Type.String()')
  })
})

// OpenAPI 3.1 takes a boolean as a Schema Object: `true` is `{}`, and `false` is `{ not: {} }`
// (JSON Schema §4.3.2), as the value of a body and as the text of a parameter alike.
describe('toExpression for a boolean schema (#824)', () => {
  it.each<[SchemaLib, string, string]>([
    ['zod', 'z.any()', 'z.never()'],
    ['valibot', 'v.any()', 'v.never()'],
    ['arktype', 'type("unknown")', 'type("never")'],
    ['effect', 'Schema.Unknown', 'Schema.Never'],
    ['typebox', 'Type.Any()', 'Type.Never()'],
  ])('%s takes any value for true and none for false, with no comment', (lib, any, never) => {
    const { toExpressionParts } = makeAdapter(lib)
    expect(toExpressionParts?.(true)).toStrictEqual({ expression: any, comments: [] })
    expect(toExpressionParts?.(true, 'query')).toStrictEqual({ expression: any, comments: [] })
    expect(toExpressionParts?.(false)).toStrictEqual({ expression: never, comments: [] })
    expect(toExpressionParts?.(false, 'query')).toStrictEqual({ expression: never, comments: [] })
  })
})

describe('toExpression for a complex object schema (per library)', () => {
  const schema: Schema = {
    type: 'object',
    required: ['id'],
    properties: { id: { type: 'integer' }, name: { type: 'string' } },
  }
  it('zod', () => {
    expect(makeAdapter('zod').toExpression(schema)).toBe(
      'z.object({id:z.int(),name:z.string().exactOptional()})',
    )
  })
  it('valibot', () => {
    expect(makeAdapter('valibot').toExpression(schema)).toBe(
      'v.object({id:v.pipe(v.number(),v.integer()),name:v.exactOptional(v.string())})',
    )
  })
  it('arktype', () => {
    expect(makeAdapter('arktype').toExpression(schema)).toBe(
      'type({id:"number.integer","name?":"string"})',
    )
  })
  it('typebox', () => {
    expect(makeAdapter('typebox').toExpression(schema)).toBe(
      'Type.Object({id:Type.Integer(),name:Type.Optional(Type.String())})',
    )
  })
  it('effect', () => {
    expect(makeAdapter('effect').toExpression(schema)).toBe(
      'Schema.Struct({id:Schema.Number.check(Schema.isInt()),name:Schema.optionalKey(Schema.String)})',
    )
  })
})

describe('toExpression for an enum schema (per library)', () => {
  const schema: Schema = { type: 'string', enum: ['a', 'b'] }
  it('zod', () => {
    expect(makeAdapter('zod').toExpression(schema)).toBe('z.enum(["a","b"])')
  })
  it('arktype', () => {
    expect(makeAdapter('arktype').toExpression(schema)).toBe("type(\"'a' | 'b'\")")
  })
})

describe('wrapSchema', () => {
  it('is undefined by default (host-agnostic)', () => {
    expect(makeAdapter('zod').wrapSchema).toBeUndefined()
  })
})

describe('cycle helpers', () => {
  it('zod wraps a lazy reference and annotates TS7022', () => {
    const adapter = makeAdapter('zod')
    expect(adapter.wrapLazy?.('NodeSchema')).toBe('z.lazy(() => NodeSchema)')
    expect(adapter.cyclicAnnotation?.('NodeType')).toBe('z.ZodType<NodeType>')
    expect(adapter.cyclicTypeStyle).toBeUndefined()
  })

  it('valibot wraps a lazy reference and annotates TS7022', () => {
    const adapter = makeAdapter('valibot')
    expect(adapter.wrapLazy?.('NodeSchema')).toBe('v.lazy(() => NodeSchema)')
    expect(adapter.cyclicAnnotation?.('NodeType')).toBe('v.GenericSchema<NodeType>')
    expect(adapter.cyclicTypeStyle).toStrictEqual({ optionalUndefined: true })
  })

  it('effect strips suspend and re-wraps it for a cycle', () => {
    const adapter = makeAdapter('effect')
    expect(
      adapter.toExpression({
        type: 'array',
        items: { $ref: '#/components/schemas/User' },
      }),
    ).toBe('Schema.Array(UserSchema)')
    expect(adapter.wrapLazy?.('NodeSchema')).toBe('Schema.suspend(() => NodeSchema)')
    expect(adapter.cyclicAnnotation?.('NodeType')).toBe('Schema.Codec<NodeType, unknown>')
    expect(adapter.cyclicTypeStyle).toStrictEqual({ readonlyArrays: true })
  })

  it('arktype extracts a scope container and aliases externals', () => {
    const adapter = makeAdapter('arktype')
    expect(
      adapter.renderCyclic?.(
        'ASchema',
        'const types = scope({ASchema:{"b?":"BSchema"}}).export()\n\nexport const ASchema = types.ASchema',
        ['TagSchema'],
      ),
    ).toBe('scope({TagSchema:TagSchema,ASchema:{"b?":"BSchema"}}).export().ASchema')
  })

  it('typebox has no lazy wrapper (cycles use Type.Cyclic)', () => {
    expect(makeAdapter('typebox').wrapLazy).toBeUndefined()
    expect(makeAdapter('typebox').renderCyclic).toBeUndefined()
    expect(makeAdapter('typebox').reservedTypeNames).toStrictEqual([
      'Type',
      'Static',
      'Codec',
      'Compile',
    ])
  })

  it('typebox puts a host ref in the outermost builder options', () => {
    const adapter = makeAdapter('typebox')
    expect(
      adapter.toExpression({ type: 'object', properties: { a: { type: 'string' } } }, undefined, {
        ref: 'X',
      }),
    ).toBe('Type.Object({a:Type.Optional(Type.String())},{ref:"X"})')
    expect(adapter.toExpression({ type: 'string', minLength: 1 }, undefined, { ref: 'X' })).toBe(
      'Type.String({ref:"X",minLength:1})',
    )
    expect(
      adapter.toExpression(
        { type: 'object', properties: { a: { type: 'string' } }, 'x-readonly': true } as never,
        undefined,
        { ref: 'X' },
      ),
    ).toBe('Type.Readonly(Type.Object({a:Type.Optional(Type.String())},{ref:"X"}))')
  })

  it('withRef wraps an expression and leaves a bare identifier unchanged', () => {
    expect(makeAdapter('zod').withRef?.('z.string()', 'Tag')).toBe('z.string().meta({ref:"Tag"})')
    expect(makeAdapter('zod').withRef?.('TagSchema', 'Tag')).toBe('TagSchema')
    expect(makeAdapter('valibot').withRef?.('v.string()', 'Tag')).toBe(
      'v.pipe(v.string(),v.metadata({ref:"Tag"}))',
    )
    expect(makeAdapter('arktype').withRef?.('type("string")', 'Tag')).toBe(
      'type("string").configure({ref:"Tag"})',
    )
    expect(makeAdapter('effect').withRef?.('Schema.String', 'Tag')).toBe(
      'Schema.String.annotate({identifier:"Tag"})',
    )
    expect(makeAdapter('typebox').withRef).toBeUndefined()
  })
})

describe('toExpression coerces path/query params', () => {
  it('reads an integer query param as a canonical integer string', () => {
    expect(makeAdapter('zod').toExpression({ type: 'integer' }, 'query')).toBe(
      "z.preprocess((val)=>typeof val==='string'&&/^-?(?:0|[1-9]\\d*)$/.test(val)?globalThis.Number(val):val,z.number().int())",
    )
  })
})

describe('toExpression maps RFC 3339 date-time and time with an offset (valibot)', () => {
  it.each([
    [
      'date-time',
      String.raw`v.pipe(v.string(),v.regex(/^(?:(?:\d\d[2468][048]|\d\d[13579][26]|\d\d0[48]|[02468][048]00|[13579][26]00)-02-29|\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\d|30)|(?:02)-(?:0[1-9]|1\d|2[0-8])))T(?:(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?(?:Z|([+-](?:[01]\d|2[0-3]):[0-5]\d)))$/))`,
    ],
    [
      'time',
      String.raw`v.pipe(v.string(),v.regex(/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)?$/))`,
    ],
  ] as const)('maps format %s', (format, expected) => {
    expect(makeAdapter('valibot').toExpression({ type: 'string', format })).toBe(expected)
  })
})

describe('isParamStyle', () => {
  it.each(['form', 'simple', 'deepObject', 'pipeDelimited'])('accepts %s', (style) => {
    expect(isParamStyle(style)).toBe(true)
  })

  it('rejects a style the specification does not define', () => {
    expect(isParamStyle('csv')).toBe(false)
  })
})

describe('toExpression forwards the wire options', () => {
  it('splits a pipeDelimited query array (arktype)', () => {
    expect(
      makeAdapter('arktype').toExpression({ type: 'array', items: { type: 'string' } }, 'query', {
        style: 'pipeDelimited',
        explode: false,
      }),
    ).toBe(
      'type("unknown").pipe((data)=>{if(typeof data!==\'string\')return data;const text=data;return (text===\'\'?[]:text.split("|"))},type("unknown").pipe((data)=>(data===undefined||globalThis.Array.isArray(data)?data:[data])).to("string[]"))',
    )
  })

  it('reads a property given by JSON content as the document it holds (zod)', () => {
    expect(
      makeAdapter('zod').toExpression(
        {
          type: 'object',
          required: ['filter'],
          properties: { filter: { type: 'object', properties: { id: { type: 'integer' } } } },
        },
        'query',
        { properties: { filter: { contentType: 'application/json' } } },
      ),
    ).toBe(
      "z.object({filter:((s)=>z.preprocess((val:z.input<typeof s>,ctx)=>{if(typeof val!=='string')return val;try{return globalThis.JSON.parse(val)}catch{ctx.addIssue({code:'custom',message:'Invalid JSON',input:val});return z.NEVER}},s))(z.object({id:z.int().exactOptional()}))})",
    )
  })

  it('leaves TypeBox output unchanged', () => {
    const typebox = makeAdapter('typebox')
    const schema: Schema = { type: 'array', items: { type: 'string' } }
    expect(typebox.toExpression(schema, 'query', { style: 'pipeDelimited', explode: false })).toBe(
      typebox.toExpression(schema, 'query'),
    )
  })
})

// schema-truth reads its code extensions only with `unsafeCodeExtensions: true`; the adapter
// says so unless the host turns them off, and leaves out the marker schema-truth writes for it.
describe('makeAdapter reads the code extensions of schema-truth', () => {
  it.each<[SchemaLib, Schema, string]>([
    [
      'zod',
      { type: 'string', 'x-transform': '.transform((val) => val.trim())' },
      'z.string().transform((val) => val.trim())',
    ],
    [
      'valibot',
      { type: 'string', 'x-transform': 'v.transform((input) => input.trim())' },
      'v.pipe(v.string(),v.transform((input) => input.trim()))',
    ],
    [
      'arktype',
      { type: 'string', 'x-morph': '.pipe((data) => data.trim())' },
      'type("string").pipe((data) => data.trim())',
    ],
    [
      'effect',
      { type: 'string', 'x-transform': '.pipe(Schema.decodeTo(Schema.String))' },
      'Schema.String.pipe(Schema.decodeTo(Schema.String))',
    ],
  ])('%s reads a code extension and writes no marker', (lib, schema, expected) => {
    const adapter = makeAdapter(lib)
    expect(adapter.toExpression(schema)).toBe(expected)
    expect(adapter.toExpression(schema, 'query')).toBe(expected)
    expect(adapter.toExpressionParts?.(schema)).toStrictEqual({
      expression: expected,
      comments: [],
    })
  })

  it('reads x-codec, the one code extension TypeBox has', () => {
    const schema: Schema = {
      type: 'string',
      'x-codec':
        'Codec(Type.String()).Decode((text) => new Date(text)).Encode((date) => date.toISOString())',
    }
    expect(makeAdapter('typebox').toExpressionParts?.(schema)).toStrictEqual({
      expression:
        'Codec(Type.String()).Decode((text) => new Date(text)).Encode((date) => date.toISOString())',
      comments: [],
    })
  })

  // Valibot and ArkType have no codec: a complete `x-transform` / `x-morph` replaces the node.
  it.each<[SchemaLib, Schema, string]>([
    [
      'valibot',
      {
        type: 'string',
        'x-transform': 'v.pipe(v.date(), v.transform((date) => date.toISOString()))',
      },
      'v.object({createdAt:v.pipe(v.date(), v.transform((date) => date.toISOString()))})',
    ],
    [
      'arktype',
      { type: 'string', 'x-morph': 'type("Date").pipe((date) => date.toISOString())' },
      'type({createdAt:type("Date").pipe((date) => date.toISOString())})',
    ],
    [
      'effect',
      {
        type: 'string',
        'x-codec':
          'Schema.Date.pipe(Schema.decodeTo(Schema.String, { decode: SchemaGetter.transform((date) => date.toISOString()), encode: SchemaGetter.transform((text) => new Date(text)) }))',
      },
      'Schema.Struct({createdAt:Schema.Date.pipe(Schema.decodeTo(Schema.String, { decode: SchemaGetter.transform((date) => date.toISOString()), encode: SchemaGetter.transform((text) => new Date(text)) }))})',
    ],
  ])('%s replaces a property with the extension its library names', (lib, createdAt, expected) => {
    expect(
      makeAdapter(lib).toExpression({
        type: 'object',
        required: ['createdAt'],
        properties: { createdAt },
      }),
    ).toBe(expected)
  })

  it('holds for the declarations makeSchemaDeclarations builds', () => {
    const schemas: { readonly [name: string]: Schema } = {
      Todo: {
        type: 'object',
        required: ['createdAt'],
        properties: {
          createdAt: {
            type: 'string',
            format: 'date-time',
            'x-codec': 'z.date().transform((date) => date.toISOString())',
          },
        },
      },
    }
    expect(makeSchemaDeclarations(schemas, makeAdapter('zod'))).toStrictEqual([
      {
        name: 'Todo',
        varName: 'TodoSchema',
        typeName: 'Todo',
        fileName: 'todo',
        importLine: "import * as z from 'zod'",
        code: 'export const TodoSchema=z.object({createdAt:z.date().transform((date) => date.toISOString())})',
      },
    ])
  })
})

// A host that takes no code from the documents it reads turns the code extensions off, and
// schema-truth ignores them, as it does by default.
describe('makeAdapter leaves the code extensions out with unsafeCodeExtensions: false', () => {
  it.each<[SchemaLib, Schema, string]>([
    ['zod', { type: 'string', 'x-refine': '.refine((val) => val !== "")' }, 'z.string()'],
    ['valibot', { type: 'string', 'x-check': 'v.check((input) => input !== "")' }, 'v.string()'],
    ['arktype', { type: 'string', 'x-narrow': '.narrow((data) => data !== "")' }, 'type("string")'],
    [
      'effect',
      { type: 'string', 'x-filter': '.check(Schema.makeFilter((input) => input !== ""))' },
      'Schema.String',
    ],
    [
      'typebox',
      {
        type: 'string',
        'x-codec':
          'Codec(Type.String()).Decode((text) => new Date(text)).Encode((date) => date.toISOString())',
      },
      'Type.String()',
    ],
  ])('%s', (lib, schema, expected) => {
    const adapter = makeAdapter(lib, { unsafeCodeExtensions: false })
    expect(adapter.toExpression(schema)).toBe(expected)
    expect(adapter.toExpression(schema, 'query')).toBe(expected)
    expect(adapter.toExpressionParts?.(schema)).toStrictEqual({
      expression: expected,
      comments: [],
    })
  })

  it('holds for the declarations makeSchemaDeclarations builds', () => {
    const schemas: { readonly [name: string]: Schema } = {
      Todo: {
        type: 'object',
        required: ['createdAt'],
        properties: {
          createdAt: {
            type: 'string',
            'x-codec': 'z.date().transform((date) => date.toISOString())',
          },
        },
      },
    }
    expect(
      makeSchemaDeclarations(schemas, makeAdapter('zod', { unsafeCodeExtensions: false })),
    ).toStrictEqual([
      {
        name: 'Todo',
        varName: 'TodoSchema',
        typeName: 'Todo',
        fileName: 'todo',
        importLine: "import * as z from 'zod'",
        code: 'export const TodoSchema=z.object({createdAt:z.string()})',
      },
    ])
  })

  it('reads them with unsafeCodeExtensions: true or no option, as without options', () => {
    const schema: Schema = { type: 'string', 'x-refine': '.refine((val) => val !== "")' }
    expect(makeAdapter('zod', { unsafeCodeExtensions: true }).toExpression(schema)).toBe(
      'z.string().refine((val) => val !== "")',
    )
    expect(makeAdapter('zod', {}).toExpression(schema)).toBe(
      'z.string().refine((val) => val !== "")',
    )
  })
})
