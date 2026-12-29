import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

import { afterEach, beforeEach, describe, expect, it } from 'vite-plus/test'

import { makeAdapter } from '../../adapter/index.js'
import { analyzeSchemas } from '../../helper/graph.js'
import type { Components, Schema } from '../../openapi/index.js'
import { makePathItemsCode } from './path-items.js'
import { makeRequestBodiesCode, makeRequestBodiesDeclarations } from './request-bodies.js'
import { makeResponsesCode, makeResponsesDeclarations } from './responses.js'
import { makeSchemaDeclarations, makeSchemasCode, schemaImportLine } from './schemas.js'

// The generated files are type-checked and imported from the system temporary directory (the
// source tree is read-only when the suite runs under Bazel). They import zod / valibot / ...,
// which resolve from the node_modules directories above them, so the directory gets a link to
// this package's.
const packageDir = path.resolve(import.meta.dirname, '../../..')
const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'oas-truth-schemas-'))
fs.symlinkSync(path.join(packageDir, 'node_modules'), path.join(tmpRoot, 'node_modules'), 'dir')
const tmpDir = path.join(tmpRoot, 'tmp-schemas')

const zod = makeAdapter('zod')
const arktype = makeAdapter('arktype')
const typebox = makeAdapter('typebox')

const libs = ['zod', 'valibot', 'arktype', 'typebox', 'effect'] as const

// For each library, the source of a function that says whether the schema named `schema` takes
// a value. A module that uses TypeBox's imports `Value` from `typebox/value` as well.
const checks = {
  zod: (schema: string) => `(value: unknown) => ${schema}.safeParse(value).success`,
  valibot: (schema: string) => `(value: unknown) => v.safeParse(${schema}, value).success`,
  effect: (schema: string) =>
    `(value: unknown) => Schema.decodeUnknownResult(${schema})(value)._tag === 'Success'`,
  typebox: (schema: string) => `(value: unknown) => Value.Check(${schema}, value)`,
  arktype: (schema: string) => `(value: unknown) => !(${schema}(value) instanceof type.errors)`,
} as const

const selfCycle = {
  Node: {
    type: 'object',
    properties: { children: { type: 'array', items: { $ref: '#/components/schemas/Node' } } },
  },
} as const

const mutualCycle = {
  A: { type: 'object', properties: { b: { $ref: '#/components/schemas/B' } } },
  B: {
    type: 'object',
    properties: {
      a: { $ref: '#/components/schemas/A' },
      tag: { $ref: '#/components/schemas/Tag' },
    },
  },
  Tag: { type: 'string' },
} as const

const colliding = {
  user: { type: 'string' },
  User: { type: 'integer' },
} as const

describe('makeSchemasCode', () => {
  it('returns an empty string when schemas is missing', () => {
    expect(makeSchemasCode({}, zod)).toBe('')
  })

  it('returns an empty string when schemas is empty', () => {
    expect(makeSchemasCode({ schemas: {} }, zod)).toBe('')
  })

  it('emits a zod schema with a z.infer alias named after the key when requested', () => {
    const components = { schemas: { Tag: { type: 'string' } } } as unknown as Components
    expect(makeSchemasCode(components, zod, { exportTypes: true })).toBe(
      "import * as z from 'zod'\n\nexport const TagSchema=z.string()\n\nexport type Tag=z.infer<typeof TagSchema>\n",
    )
  })

  it('applies wrapDeclaration around each expression', () => {
    const components = { schemas: { Tag: { type: 'string' } } } as unknown as Components
    expect(
      makeSchemasCode(components, zod, {
        wrapDeclaration: (expr, name) => `${expr}.meta({ref:${JSON.stringify(name)}})`,
      }),
    ).toBe('import * as z from \'zod\'\n\nexport const TagSchema=z.string().meta({ref:"Tag"})\n')
  })
})

describe('makeSchemaDeclarations', () => {
  it('emits dependencies first and unwraps references outside a cycle', () => {
    const schemas = {
      Pet: {
        type: 'object',
        description: 'A pet',
        required: ['name'],
        properties: { name: { type: 'string' }, tag: { $ref: '#/components/schemas/Tag' } },
      },
      Tag: { type: 'string' },
      ...selfCycle,
    } as unknown as { readonly [k: string]: Schema }
    expect(makeSchemaDeclarations(schemas, zod, { exportTypes: true })).toStrictEqual([
      {
        name: 'Tag',
        varName: 'TagSchema',
        typeName: 'Tag',
        fileName: 'tag',
        importLine: "import * as z from 'zod'",
        code: 'export const TagSchema=z.string()\n\nexport type Tag=z.infer<typeof TagSchema>',
      },
      {
        name: 'Pet',
        varName: 'PetSchema',
        typeName: 'Pet',
        fileName: 'pet',
        importLine: "import * as z from 'zod'",
        code: 'export const PetSchema=z.object({name:z.string(),tag:TagSchema.exactOptional()}).meta({description:"A pet"})\n\nexport type Pet=z.infer<typeof PetSchema>',
      },
      {
        name: 'Node',
        varName: 'NodeSchema',
        typeName: 'Node',
        fileName: 'node',
        importLine: "import * as z from 'zod'",
        code: 'export type Node={"children"?:(Node)[]}\n\nexport const NodeSchema:z.ZodType<Node>=z.object({children:z.array(z.lazy(() => NodeSchema)).exactOptional()})',
      },
    ])
  })

  it.each([
    [
      'valibot',
      'export const PetSchema=v.pipe(v.object({name:v.string(),tag:v.exactOptional(TagSchema)}),v.description("A pet"))',
      'type Node={"children"?:(Node)[]|undefined}\n\nexport const NodeSchema:v.GenericSchema<Node>=v.object({children:v.exactOptional(v.array(v.lazy(() => NodeSchema)))})',
    ],
    [
      'typebox',
      'export const PetSchema=Type.Object({name:Type.String(),tag:Type.Optional(TagSchema)},{description:"A pet"})',
      "export const NodeSchema=Type.Cyclic({\nNodeSchema: Type.Object({children:Type.Optional(Type.Array(Type.Ref('NodeSchema')))})\n},'NodeSchema')",
    ],
    [
      'arktype',
      'export const PetSchema=type({name:"string","tag?":TagSchema}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object"))).describe("A pet")',
      'export const NodeSchema=scope({NodeSchema:[{"children?":"NodeSchema[]"},"&",["object",":",(data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")]]}).export().NodeSchema',
    ],
    [
      'effect',
      'export const PetSchema=Schema.Struct({name:Schema.String,tag:Schema.optionalKey(TagSchema)}).annotate({description:"A pet"})',
      'type Node={"children"?:readonly (Node)[]}\n\nexport const NodeSchema:Schema.Codec<Node, unknown>=Schema.Struct({children:Schema.optionalKey(Schema.Array(Schema.suspend(() => NodeSchema)))})',
    ],
  ] as const)('%s: declares a dependency and a self-cycle', (lib, pet, node) => {
    const schemas = {
      Pet: {
        type: 'object',
        description: 'A pet',
        required: ['name'],
        properties: { name: { type: 'string' }, tag: { $ref: '#/components/schemas/Tag' } },
      },
      Tag: { type: 'string' },
      ...selfCycle,
    } as unknown as { readonly [k: string]: Schema }
    expect(
      makeSchemaDeclarations(schemas, makeAdapter(lib))
        .map((d) => d.code)
        .slice(1),
    ).toStrictEqual([pet, node])
  })

  it('carries readonly into the schemas and the recursive type', () => {
    const schemas = {
      Tag: { type: 'string' },
      Pet: {
        type: 'object',
        description: 'A pet',
        required: ['name'],
        properties: { name: { type: 'string' }, tag: { $ref: '#/components/schemas/Tag' } },
      },
      ...selfCycle,
    } as unknown as { readonly [k: string]: Schema }
    expect(
      makeSchemaDeclarations(schemas, zod, { readonly: true }).map((d) => d.code),
    ).toStrictEqual([
      'export const TagSchema=z.string()',
      'export const PetSchema=z.object({name:z.string(),tag:TagSchema.exactOptional()}).readonly().meta({description:"A pet"})',
      'type Node={readonly "children"?:readonly (Node)[]}\n\nexport const NodeSchema:z.ZodType<Node>=z.object({children:z.array(z.lazy(() => NodeSchema)).readonly().exactOptional()}).readonly()',
    ])
  })

  it.each([
    [
      'zod',
      [
        'export const TagSchema=z.string()',
        'type A={"b"?:z.infer<typeof BSchema>}\n\nexport const ASchema:z.ZodType<A>=z.object({b:z.lazy(() => BSchema).exactOptional()})',
        'type B={"a"?:z.infer<typeof ASchema>;"tag"?:z.infer<typeof TagSchema>}\n\nexport const BSchema:z.ZodType<B>=z.object({a:z.lazy(() => ASchema).exactOptional(),tag:TagSchema.exactOptional()})',
      ],
    ],
    [
      'valibot',
      [
        'export const TagSchema=v.string()',
        'type A={"b"?:v.InferOutput<typeof BSchema>|undefined}\n\ntype AInput={"b"?:v.InferInput<typeof BSchema>|undefined}\n\nexport const ASchema:v.GenericSchema<AInput,A>=v.object({b:v.exactOptional(v.lazy(() => BSchema))})',
        'type B={"a"?:v.InferOutput<typeof ASchema>|undefined;"tag"?:v.InferOutput<typeof TagSchema>|undefined}\n\ntype BInput={"a"?:v.InferInput<typeof ASchema>|undefined;"tag"?:v.InferInput<typeof TagSchema>|undefined}\n\nexport const BSchema:v.GenericSchema<BInput,B>=v.object({a:v.exactOptional(v.lazy(() => ASchema)),tag:v.exactOptional(TagSchema)})',
      ],
    ],
    [
      'typebox',
      [
        'export const TagSchema=Type.String()',
        "export const ASchema=Type.Cyclic({\nBSchema: Type.Object({a:Type.Optional(Type.Ref('ASchema')),tag:Type.Optional(TagSchema)}),\nASchema: Type.Object({b:Type.Optional(Type.Ref('BSchema'))})\n},'ASchema')",
        "export const BSchema=Type.Cyclic({\nASchema: Type.Object({b:Type.Optional(Type.Ref('BSchema'))}),\nBSchema: Type.Object({a:Type.Optional(Type.Ref('ASchema')),tag:Type.Optional(TagSchema)})\n},'BSchema')",
      ],
    ],
    [
      'arktype',
      [
        'export const TagSchema=type("string")',
        'export const ASchema=scope({TagSchema:TagSchema,BSchema:[{"a?":"ASchema","tag?":"TagSchema"},"&",["object",":",(data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")]],ASchema:[{"b?":"BSchema"},"&",["object",":",(data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")]]}).export().ASchema',
        'export const BSchema=scope({TagSchema:TagSchema,BSchema:[{"a?":"ASchema","tag?":"TagSchema"},"&",["object",":",(data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")]],ASchema:[{"b?":"BSchema"},"&",["object",":",(data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")]]}).export().BSchema',
      ],
    ],
    [
      'effect',
      [
        'export const TagSchema=Schema.String',
        'type A={"b"?:Schema.Schema.Type<typeof BSchema>}\n\nexport const ASchema:Schema.Codec<A, unknown>=Schema.Struct({b:Schema.optionalKey(Schema.suspend(() => BSchema))})',
        'type B={"a"?:Schema.Schema.Type<typeof ASchema>;"tag"?:Schema.Schema.Type<typeof TagSchema>}\n\nexport const BSchema:Schema.Codec<B, unknown>=Schema.Struct({a:Schema.optionalKey(Schema.suspend(() => ASchema)),tag:Schema.optionalKey(TagSchema)})',
      ],
    ],
  ] as const)('%s: a mutual cycle shares one container per member', (lib, expected) => {
    expect(
      makeSchemaDeclarations(mutualCycle as never, makeAdapter(lib)).map((d) => d.code),
    ).toStrictEqual(expected)
  })

  it("arktype: a discriminated array inside a cycle keeps the scope aliases and the members' own values", () => {
    const filters = {
      ComparisonFilter: {
        type: 'object',
        required: ['type', 'key'],
        properties: { type: { type: 'string', enum: ['eq', 'ne'] }, key: { type: 'string' } },
      },
      CompoundFilter: {
        type: 'object',
        required: ['type', 'filters'],
        properties: {
          type: { type: 'string', enum: ['and', 'or'] },
          filters: {
            type: 'array',
            items: {
              oneOf: [
                { $ref: '#/components/schemas/ComparisonFilter' },
                { $ref: '#/components/schemas/CompoundFilter' },
              ],
              discriminator: { propertyName: 'type' },
            },
          },
        },
      },
    }
    expect(
      makeSchemaDeclarations(filters as never, makeAdapter('arktype')).map((d) => d.code),
    ).toStrictEqual([
      `export const ComparisonFilterSchema=type({type:"'eq' | 'ne'",key:"string"})`,
      `export const CompoundFilterSchema=scope({ComparisonFilterSchema:ComparisonFilterSchema,CompoundFilterSchema:{type:"'and' | 'or'",filters:[[["ComparisonFilterSchema","&",{"type":"'eq' | 'ne'"}],"|",["CompoundFilterSchema","&",{"type":"'and' | 'or'"}]],"[]"]}}).export().CompoundFilterSchema`,
    ])
  })

  it('zod: an implicit discriminator member takes its own values, outside a cycle too', () => {
    const filters = {
      Eq: {
        type: 'object',
        required: ['type'],
        properties: { type: { type: 'string', enum: ['eq', 'ne'] } },
      },
      Open: { type: 'object', properties: { type: { type: 'string' } } },
      Filter: {
        oneOf: [{ $ref: '#/components/schemas/Eq' }, { $ref: '#/components/schemas/Open' }],
        discriminator: { propertyName: 'type' },
      },
    }
    const code = makeSchemaDeclarations(filters as never, makeAdapter('zod'))
      .map((d) => d.code)
      .join(';')
    expect(code).toBe(
      'export const EqSchema=z.object({type:z.enum(["eq","ne"])});export const OpenSchema=z.object({type:z.string().exactOptional()});export const FilterSchema=z.xor([z.intersection(EqSchema,z.object({type:z.enum(["eq","ne"])})),z.intersection(OpenSchema,z.object({type:z.literal("Open")}))])',
    )
  })

  it('arktype: readonly cycle members also take their own values', () => {
    const filters = {
      ComparisonFilter: {
        type: 'object',
        required: ['type'],
        properties: { type: { type: 'string', enum: ['eq', 'ne'] } },
      },
      CompoundFilter: {
        type: 'object',
        required: ['type', 'filters'],
        properties: {
          type: { type: 'string', enum: ['and', 'or'] },
          filters: {
            type: 'array',
            items: {
              oneOf: [
                { $ref: '#/components/schemas/ComparisonFilter' },
                { $ref: '#/components/schemas/CompoundFilter' },
              ],
              discriminator: { propertyName: 'type' },
            },
          },
        },
      },
    }
    const code = makeSchemaDeclarations(filters as never, makeAdapter('arktype'), {
      readonly: true,
    })
      .map((d) => d.code)
      .join(';')
    expect(code).toBe(
      'export const ComparisonFilterSchema=type({type:"\'eq\' | \'ne\'"}).readonly();export const CompoundFilterSchema=scope({ComparisonFilterSchema:ComparisonFilterSchema,CompoundFilterSchema:{type:"\'and\' | \'or\'",filters:[[["ComparisonFilterSchema","&",{"type":"\'eq\' | \'ne\'"}],"|",["CompoundFilterSchema","&",{"type":"\'and\' | \'or\'"}]],"[]"]}}).export().CompoundFilterSchema.readonly()',
    )
  })

  it('zod: members that share a discriminator value keep their schema names', () => {
    const pets = {
      Cat: { type: 'object', properties: { petType: { enum: ['Cat', 'Dog'] } } },
      Dog: { type: 'object', properties: { petType: { enum: ['Cat', 'Dog'] } } },
      Pet: {
        oneOf: [{ $ref: '#/components/schemas/Cat' }, { $ref: '#/components/schemas/Dog' }],
        discriminator: { propertyName: 'petType' },
      },
    }
    const code = makeSchemaDeclarations(pets as never, makeAdapter('zod'))
      .map((d) => d.code)
      .join(';')
    expect(code).toBe(
      'export const CatSchema=z.object({petType:z.enum(["Cat","Dog"]).exactOptional()});export const DogSchema=z.object({petType:z.enum(["Cat","Dog"]).exactOptional()});export const PetSchema=z.xor([z.intersection(CatSchema,z.object({petType:z.literal("Cat")})),z.intersection(DogSchema,z.object({petType:z.literal("Dog")}))])',
    )
  })

  it('zod: a member keeps its distinct own values and a fallback name is claimed', () => {
    const pets = {
      Cat: { type: 'object', properties: { petType: { enum: ['cat', 'animal'] } } },
      Dog: { type: 'object', properties: { petType: { enum: ['dog', 'animal'] } } },
      Cmp: { type: 'object', properties: { petType: { const: 'Open' } } },
      Open: { type: 'object', properties: { petType: { type: 'string' } } },
      Pet: {
        oneOf: ['Cat', 'Dog', 'Cmp', 'Open'].map((name) => ({
          $ref: `#/components/schemas/${name}`,
        })),
        discriminator: { propertyName: 'petType' },
      },
    }
    const code = makeSchemaDeclarations(pets as never, makeAdapter('zod'))
      .map((d) => d.code)
      .join(';')
    expect(code).toBe(
      'export const CatSchema=z.object({petType:z.enum(["cat","animal"]).exactOptional()});export const DogSchema=z.object({petType:z.enum(["dog","animal"]).exactOptional()});export const CmpSchema=z.object({petType:z.literal("Open").exactOptional()});export const OpenSchema=z.object({petType:z.string().exactOptional()});export const PetSchema=z.xor([z.intersection(CatSchema,z.object({petType:z.literal("cat")})),z.intersection(DogSchema,z.object({petType:z.literal("dog")})),z.intersection(CmpSchema,z.object({petType:z.literal("Cmp")})),z.intersection(OpenSchema,z.object({petType:z.literal("Open")}))])',
    )
  })

  it('does not throw on a malformed discriminated union', () => {
    const malformed = {
      Odd: { type: 'object', allOf: {}, properties: { type: { enum: 'eq' } } },
      Union: {
        oneOf: [null, { $ref: '#/components/schemas/Odd' }],
        anyOf: {},
        discriminator: { propertyName: 'type' },
      },
    }
    expect(() => makeSchemaDeclarations(malformed as never, makeAdapter('zod'))).not.toThrow()
  })

  it('arktype: an explicit discriminator value is not replaced by a cycle member name', () => {
    const filters = {
      ComparisonFilter: {
        type: 'object',
        required: ['type'],
        properties: { type: { type: 'string' } },
      },
      CompoundFilter: {
        type: 'object',
        required: ['type', 'filters'],
        properties: {
          type: { type: 'string' },
          filters: {
            type: 'array',
            items: {
              oneOf: [
                { $ref: '#/components/schemas/ComparisonFilter' },
                { $ref: '#/components/schemas/CompoundFilter' },
              ],
              discriminator: {
                propertyName: 'type',
                mapping: { CompoundFilter: '#/components/schemas/ComparisonFilter' },
              },
            },
          },
        },
      },
    }
    // The explicit value stays with the schema it names, and the cycle member whose name
    // that value spells is left unconstrained: the scope alias never becomes a value (#74).
    expect(
      makeSchemaDeclarations(filters as never, makeAdapter('arktype')).map((d) => d.code)[1],
    ).toBe(
      `export const CompoundFilterSchema=scope({ComparisonFilterSchema:ComparisonFilterSchema,CompoundFilterSchema:{type:"string",filters:[[["ComparisonFilterSchema","&",{"type":"'CompoundFilter'"}],"|","CompoundFilterSchema"],"[]"]}}).export().CompoundFilterSchema`,
    )
    const cyclic = makeSchemaDeclarations(filters as never, makeAdapter('typebox')).map(
      (d) => d.code,
    )[1]
    expect(cyclic).toBe(`export const CompoundFilterSchema=Type.Cyclic({
CompoundFilterSchema: Type.Object({type:Type.String(),filters:Type.Array(Type.Union([Type.Intersect([ComparisonFilterSchema,Type.Object({type:Type.Literal("CompoundFilter")})]),Type.Ref('CompoundFilterSchema')]))})
},'CompoundFilterSchema')`)
    expect(makeSchemaDeclarations(filters as never, makeAdapter('zod')).map((d) => d.code)[1])
      .toBe(`type CompoundFilter={"type":string;"filters":((z.infer<typeof ComparisonFilterSchema>|CompoundFilter))[]}

export const CompoundFilterSchema:z.ZodType<CompoundFilter>=z.object({type:z.string(),filters:z.array(z.xor([z.intersection(ComparisonFilterSchema,z.object({type:z.literal("CompoundFilter")})),z.lazy(() => CompoundFilterSchema)]))})`)
  })

  it('arktype: a bare schema name in the mapping names a cycle member', () => {
    const nodes = {
      Leaf: { type: 'object', required: ['type'], properties: { type: { type: 'string' } } },
      Node: {
        type: 'object',
        required: ['type'],
        properties: {
          type: { type: 'string' },
          children: {
            type: 'array',
            items: {
              oneOf: [{ $ref: '#/components/schemas/Leaf' }, { $ref: '#/components/schemas/Node' }],
              discriminator: { propertyName: 'type', mapping: { Node: 'Node', leaf: 'Leaf' } },
            },
          },
        },
      },
    }
    const code = makeSchemaDeclarations(nodes as never, makeAdapter('arktype')).map(
      (d) => d.code,
    )[1]
    expect(code).toBe(
      'export const NodeSchema=scope({LeafSchema:LeafSchema,NodeSchema:{type:"string","children?":[[["LeafSchema","&",{"type":"\'leaf\'"}],"|",["NodeSchema","&",{"type":"\'Node\'"}]],"[]"]}}).export().NodeSchema',
    )
  })

  it.each([
    [
      'arktype',
      'export const NodeSchema=scope({LeafSchema:LeafSchema,NodeSchema:{type:"string","children?":[[["LeafSchema","&",{"type":"\'leaf\'"}],"|","NodeSchema"],"[]"]}}).export().NodeSchema',
    ],
    [
      'typebox',
      `export const NodeSchema=Type.Cyclic({
NodeSchema: Type.Object({type:Type.String(),children:Type.Optional(Type.Array(Type.Union([Type.Intersect([LeafSchema,Type.Object({type:Type.Literal("leaf")})]),Type.Ref('NodeSchema')])))})
},'NodeSchema')`,
    ],
  ] as const)(
    '%s: a cycle member whose name is a mapping key that resolves to no schema has no value of its own (#150)',
    (lib, expected) => {
      const nodes = {
        Leaf: { type: 'object', required: ['type'], properties: { type: { type: 'string' } } },
        Node: {
          type: 'object',
          required: ['type'],
          properties: {
            type: { type: 'string' },
            children: {
              type: 'array',
              items: {
                oneOf: [
                  { $ref: '#/components/schemas/Leaf' },
                  { $ref: '#/components/schemas/Node' },
                ],
                discriminator: {
                  propertyName: 'type',
                  mapping: { Node: 'other.yaml#/components/schemas/Node', leaf: 'Leaf', x: 42 },
                },
              },
            },
          },
        },
      }
      const code = makeSchemaDeclarations(nodes as never, makeAdapter(lib)).map((d) => d.code)[1]
      expect(code).toBe(expected)
      // The explicit entry keeps the key, so the local member is left unconstrained.
    },
  )

  it("zod: outside a cycle, a member whose name is another schema's mapping key is unconstrained (#74)", () => {
    const pets = {
      A: { type: 'object', properties: { type: { type: 'string' } } },
      B: { type: 'object', properties: { type: { type: 'string' } } },
      Pet: {
        oneOf: [{ $ref: '#/components/schemas/A' }, { $ref: '#/components/schemas/B' }],
        discriminator: { propertyName: 'type', mapping: { B: '#/components/schemas/A' } },
      },
    }
    expect(makeSchemaDeclarations(pets as never, makeAdapter('zod')).map((d) => d.code)[2]).toBe(
      'export const PetSchema=z.xor([z.intersection(ASchema,z.object({type:z.literal("B")})),BSchema])',
    )
  })

  it.each(libs)('%s: colliding keys get a numeric suffix', (lib) => {
    const declarations = makeSchemaDeclarations(colliding, makeAdapter(lib))
    expect(declarations.map((d) => [d.name, d.varName, d.fileName])).toStrictEqual([
      ['user', 'UserSchema', 'user'],
      ['User', 'User2Schema', 'user2'],
    ])
  })

  it('joins colliding zod declarations with a semicolon', () => {
    expect(makeSchemasCode({ schemas: colliding }, zod)).toBe(
      "import * as z from 'zod'\n\nexport const UserSchema=z.string();export const User2Schema=z.int()\n",
    )
  })

  it('imports scope when arktype needs a cyclic container', () => {
    expect(makeSchemasCode({ schemas: selfCycle }, arktype)).toBe(
      'import { scope } from \'arktype\'\n\nexport const NodeSchema=scope({NodeSchema:[{"children?":"NodeSchema[]"},"&",["object",":",(data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")]]}).export().NodeSchema\n',
    )
  })

  it('returns the arktype scope import on a cyclic declaration and type on the rest', () => {
    const declarations = makeSchemaDeclarations({ Tag: { type: 'string' }, ...selfCycle }, arktype)
    expect(
      declarations.map((d) => [
        d.name,
        d.importLine,
        d.code.includes('type('),
        d.code.includes('scope('),
      ]),
    ).toStrictEqual([
      ['Tag', "import { type } from 'arktype'", true, false],
      ['Node', "import { scope } from 'arktype'", false, true],
    ])
  })

  it('gives a non-cyclic arktype $ref alias no import (#148)', () => {
    const declarations = makeSchemaDeclarations(
      { Tag: { type: 'string' }, Alias: { $ref: '#/components/schemas/Tag' } },
      arktype,
    )
    expect(declarations.map((d) => [d.name, d.importLine, d.code])).toStrictEqual([
      ['Tag', "import { type } from 'arktype'", 'export const TagSchema=type("string")'],
      ['Alias', '', 'export const AliasSchema=TagSchema'],
    ])
  })

  it('arktype: a file that calls neither type nor scope gets an empty import line', () => {
    expect(makeAdapter('arktype').renderImport({ code: 'export const ASchema=BSchema' })).toBe('')
  })

  it.each([
    [
      'zod',
      'type FooBar2={"child"?:FooBar2;"baz"?:z.infer<typeof BazSchema>}',
      'type Baz={"back"?:z.infer<typeof FooBar2Schema>}',
    ],
    [
      'valibot',
      'type FooBar2={"child"?:FooBar2|undefined;"baz"?:v.InferOutput<typeof BazSchema>|undefined}',
      'type Baz={"back"?:v.InferOutput<typeof FooBar2Schema>|undefined}',
    ],
    [
      'effect',
      'type FooBar2={"child"?:FooBar2;"baz"?:Schema.Schema.Type<typeof BazSchema>}',
      'type Baz={"back"?:Schema.Schema.Type<typeof FooBar2Schema>}',
    ],
  ] as const)(
    '%s: a renamed self-recursive schema refers to itself in its cyclic type (#149)',
    (lib, expected1, expected2) => {
      const code = makeSchemaDeclarations(
        {
          'foo-bar': { type: 'string' },
          FooBar: {
            type: 'object',
            properties: {
              child: { $ref: '#/components/schemas/FooBar' },
              baz: { $ref: '#/components/schemas/Baz' },
            },
          },
          Baz: { type: 'object', properties: { back: { $ref: '#/components/schemas/FooBar' } } },
          FooBar2: { type: 'number' },
        },
        makeAdapter(lib),
      )
        .map((d) => d.code)
        .join('\n')
      // `FooBar` is renamed `FooBar2` beside `foo-bar`; its child is itself, not `FooBar22`.
      const typeLine = code.split('\n').find((line) => line.startsWith('type FooBar2'))
      expect(typeLine).toBe(expected1)
      // A peer in the same cycle reads the renamed member as `FooBar2`, not `FooBar22`.
      const peerLine = code.split('\n').find((line) => line.startsWith('type Baz'))
      expect(peerLine).toBe(expected2)
    },
  )

  it('keeps the Zod-shaped helper when cyclicTypeStyle is literal', () => {
    expect(
      makeSchemaDeclarations(selfCycle, makeAdapter('valibot'), { cyclicTypeStyle: 'literal' })[0]
        ?.code,
    ).toBe(
      'type Node={"children"?:(Node)[]}\n\nexport const NodeSchema:v.GenericSchema<Node>=v.object({children:v.exactOptional(v.array(v.lazy(() => NodeSchema)))})',
    )
  })

  it('schemaImportLine upgrades arktype and typebox from the adapter flags', () => {
    expect(schemaImportLine(arktype)).toBe("import { type } from 'arktype'")
    expect(schemaImportLine(arktype, undefined, true)).toBe("import { type, scope } from 'arktype'")
    expect(schemaImportLine(typebox, { exportTypes: true })).toBe(
      "import { Type, type Static } from 'typebox'",
    )
  })

  it('imports Static when typebox exports types', () => {
    expect(
      makeSchemasCode({ schemas: { Tag: { type: 'string' } } } as never, typebox, {
        exportTypes: true,
      }),
    ).toBe(
      "import { Type, type Static } from 'typebox'\n\nexport const TagSchema=Type.String()\n\nexport type Tag=Static<typeof TagSchema>\n",
    )
  })

  it('returns nothing for no schemas', () => {
    expect(makeSchemaDeclarations({}, zod)).toStrictEqual([])
  })

  it('resolves a $ref to a later collider through the identifier map', () => {
    const schemas = {
      user: { type: 'string' },
      User: { type: 'integer' },
      'user-profile': {
        type: 'object',
        properties: { owner: { $ref: '#/components/schemas/User' } },
      },
    } as unknown as { readonly [k: string]: Schema }
    const declarations = makeSchemaDeclarations(schemas, zod)
    expect(declarations.map((d) => [d.name, d.varName])).toStrictEqual([
      ['user', 'UserSchema'],
      ['User', 'User2Schema'],
      ['user-profile', 'UserProfileSchema'],
    ])
    expect(declarations[2]?.code).toBe(
      'export const UserProfileSchema=z.object({owner:User2Schema.exactOptional()})',
    )
  })

  it('reserves Compile so the exported type is not named Compile', () => {
    const code = makeSchemaDeclarations({ Compile: { type: 'string' } }, typebox, {
      exportTypes: true,
    })[0]?.code
    expect(code).toBe(`export const CompileSchema=Type.String()

export type CompileType=Static<typeof CompileSchema>`)
  })

  it('puts a TypeBox ref in the outermost builder when ref is requested', () => {
    expect(
      makeSchemaDeclarations({ Tag: { type: 'string', minLength: 1 } }, typebox, { ref: true })[0]
        ?.code,
    ).toBe('export const TagSchema=Type.String({ref:"Tag",minLength:1})')
  })

  it('applies withRef as an outer wrap when ref is requested', () => {
    expect(makeSchemaDeclarations({ Tag: { type: 'string' } }, zod, { ref: true })[0]?.code).toBe(
      'export const TagSchema=z.string().meta({ref:"Tag"})',
    )
  })
})

const tscBin = path.join(packageDir, 'node_modules/typescript/bin/tsc')

function typecheck(fileName: string, source: string, extraArgs: readonly string[] = []) {
  fs.mkdirSync(tmpDir, { recursive: true })
  const file = path.join(tmpDir, fileName)
  fs.writeFileSync(file, source)
  try {
    execFileSync(
      tscBin,
      [
        '--pretty',
        'false',
        '--ignoreConfig',
        '--noEmit',
        '--strict',
        '--skipLibCheck',
        '--module',
        'nodenext',
        '--moduleResolution',
        'nodenext',
        '--target',
        'es2022',
        ...extraArgs,
        file,
      ],
      { encoding: 'utf8', cwd: path.resolve(tmpDir, '..') },
    )
    return ''
  } catch (error) {
    return error instanceof Error && 'stdout' in error ? String(error.stdout) : String(error)
  }
}

const exactOptional = ['--exactOptionalPropertyTypes', '--noUncheckedIndexedAccess'] as const

const commentCycle = {
  Comment: {
    type: 'object',
    required: ['body'],
    properties: {
      body: { type: 'string' },
      replies: { type: 'array', items: { $ref: '#/components/schemas/Comment' } },
    },
  },
} as const

// #214: a component that carries its own `definitions`.
const ownDefinitions = {
  AccountStatus: { type: 'string', enum: ['Active', 'Archived'] },
  Account: {
    type: 'object',
    properties: { status: { $ref: '#/components/schemas/AccountStatus' } },
    definitions: { status: { $ref: '#/components/schemas/AccountStatus' } },
    $defs: { other: { type: 'string' } },
  },
} as unknown as { [key: string]: Schema }

// #214: two components that reach each other through an extension only.
const extensionCycle = {
  Node: {
    type: 'object',
    properties: {
      childHash: { type: 'integer', 'x-mapped-definition': { $ref: '#/components/schemas/Child' } },
    },
  },
  Child: {
    type: 'object',
    properties: { parent: { $ref: '#/components/schemas/Node' } },
  },
} as unknown as { [key: string]: Schema }

const helperLibs = ['zod', 'valibot', 'effect'] as const

describe('generated schemas type-check and run', () => {
  beforeEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true })
    fs.mkdirSync(tmpDir, { recursive: true })
  })

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true })
  })

  it.each(libs)(
    "%s: a component's own definitions are not declared",
    { timeout: 30_000 },
    (lib) => {
      const code = makeSchemasCode({ schemas: ownDefinitions }, makeAdapter(lib), {
        exportTypes: true,
      })
      expect(code.match(/export const \w+/gu)).toStrictEqual([
        'export const AccountStatusSchema',
        'export const AccountSchema',
      ])
      expect(typecheck(`${lib}-definitions.ts`, code)).toBe('')
    },
  )

  // What each library writes for the two components: no lazy reference, no cycle.
  const extensionCycleCode: { readonly [lib: string]: string } = {
    zod: `import * as z from 'zod'

export const NodeSchema=z.object({childHash:z.int().exactOptional()})

export type Node=z.infer<typeof NodeSchema>;export const ChildSchema=z.object({parent:NodeSchema.exactOptional()})

export type Child=z.infer<typeof ChildSchema>
`,
    valibot: `import * as v from 'valibot'

export const NodeSchema=v.object({childHash:v.exactOptional(v.pipe(v.number(),v.integer()))})

export type Node=v.InferOutput<typeof NodeSchema>;export const ChildSchema=v.object({parent:v.exactOptional(NodeSchema)})

export type Child=v.InferOutput<typeof ChildSchema>
`,
    arktype: `import { type } from 'arktype'

export const NodeSchema=type({"childHash?":"number.integer"}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))

export type Node=typeof NodeSchema.infer;export const ChildSchema=type({"parent?":NodeSchema}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))

export type Child=typeof ChildSchema.infer
`,
    typebox: `import { Type, type Static } from 'typebox'

export const NodeSchema=Type.Object({childHash:Type.Optional(Type.Integer())})

export type Node=Static<typeof NodeSchema>;export const ChildSchema=Type.Object({parent:Type.Optional(NodeSchema)})

export type Child=Static<typeof ChildSchema>
`,
    effect: `import { Schema } from 'effect'

export const NodeSchema=Schema.Struct({childHash:Schema.optionalKey(Schema.Number.check(Schema.isInt()))})

export type Node=Schema.Schema.Type<typeof NodeSchema>;export const ChildSchema=Schema.Struct({parent:Schema.optionalKey(NodeSchema)})

export type Child=Schema.Schema.Type<typeof ChildSchema>
`,
  }

  it.each(libs)(
    '%s: a reference inside an extension makes no cycle',
    { timeout: 30_000 },
    (lib) => {
      const code = makeSchemasCode({ schemas: extensionCycle }, makeAdapter(lib), {
        exportTypes: true,
      })
      expect(code.match(/export const \w+/gu)).toStrictEqual([
        'export const NodeSchema',
        'export const ChildSchema',
      ])
      expect(code).toBe(extensionCycleCode[lib])
      expect(typecheck(`${lib}-extension.ts`, code)).toBe('')
    },
  )

  it.each(libs)('%s: a self-cycle type-checks', { timeout: 30_000 }, (lib) => {
    const code = makeSchemasCode({ schemas: selfCycle }, makeAdapter(lib), {
      exportTypes: true,
    })
    expect(typecheck(`${lib}-self.ts`, code)).toBe('')
  })

  it.each(libs)(
    '%s: a mutual cycle that references the outside type-checks',
    { timeout: 30_000 },
    (lib) => {
      const code = makeSchemasCode({ schemas: mutualCycle }, makeAdapter(lib), {
        exportTypes: true,
      })
      expect(typecheck(`${lib}-mutual.ts`, code)).toBe('')
    },
  )

  it(
    'arktype: a cycle with a wrapper inside the scope type-checks (#102)',
    { timeout: 30_000 },
    () => {
      const schemas = {
        Node: {
          type: 'object',
          properties: {
            kids: {
              type: 'array',
              items: { $ref: '#/components/schemas/Node' },
              'x-brand': 'Kids',
            },
          },
        },
      }
      const code = makeSchemasCode({ schemas } as never, makeAdapter('arktype'), {
        exportTypes: true,
      })
      expect(code).toBe(`import { scope } from 'arktype'

export const NodeSchema=(()=>{const $=scope({NodeSchema:[{"kids?":() => $.type("NodeSchema[]").brand("Kids")},"&",["object",":",(data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")]]});return $.export().NodeSchema})()

export type Node=typeof NodeSchema.infer
`)
      expect(typecheck('arktype-scope-wrapper.ts', code)).toBe('')
    },
  )

  it('zod without the cyclic annotation fails TS7022', () => {
    const code = makeSchemasCode({ schemas: selfCycle }, zod).replace(':z.ZodType<Node>', '')
    expect(typecheck('zod-no-annotation.ts', code))
      .toBe(`tmp-schemas/zod-no-annotation.ts(5,14): error TS7022: 'NodeSchema' implicitly has type 'any' because it does not have a type annotation and is referenced directly or indirectly in its own initializer.
tmp-schemas/zod-no-annotation.ts(5,59): error TS7024: Function implicitly has return type 'any' because it does not have a return type annotation and is referenced directly or indirectly in one of its return expressions.
`)
  })

  it.each(helperLibs)(
    '%s: a self-cycle type-checks under exactOptionalPropertyTypes',
    { timeout: 30_000 },
    (lib) => {
      const code = makeSchemasCode({ schemas: selfCycle }, makeAdapter(lib), {
        exportTypes: true,
      })
      expect(typecheck(`${lib}-self-exact.ts`, code, exactOptional)).toBe('')
    },
  )

  it.each(helperLibs)(
    '%s: a mutual cycle type-checks under exactOptionalPropertyTypes',
    { timeout: 30_000 },
    (lib) => {
      const code = makeSchemasCode({ schemas: mutualCycle }, makeAdapter(lib), {
        exportTypes: true,
      })
      expect(typecheck(`${lib}-mutual-exact.ts`, code, exactOptional)).toBe('')
    },
  )

  it('effect: a recursive Comment is Schema.Codec<Comment, unknown> and rejects a bad body', () => {
    const code = makeSchemasCode({ schemas: commentCycle }, makeAdapter('effect'), {
      exportTypes: true,
    })
    expect(code).toBe(`import { Schema } from 'effect'

export type Comment={"body":string;"replies"?:readonly (Comment)[]}

export const CommentSchema:Schema.Codec<Comment, unknown>=Schema.Struct({body:Schema.String,replies:Schema.optionalKey(Schema.Array(Schema.suspend(() => CommentSchema)))})
`)
    expect(typecheck('effect-comment.ts', code, exactOptional)).toBe('')
    expect(
      typecheck(
        'effect-comment-bad.ts',
        `${code}\nconst _bad: Comment = { body: 123 }\n`,
        exactOptional,
      ),
    )
      .toBe(`tmp-schemas/effect-comment-bad.ts(7,25): error TS2322: Type 'number' is not assignable to type 'string'.
`)
  })

  // Hosts bridge a declaration to Standard Schema (hono-openapi's `resolver`, Hono's validators),
  // which takes a schema with no decoding services.
  it.each([
    ['a self-cycle', selfCycle, ['NodeSchema']],
    ['a mutual cycle', mutualCycle, ['ASchema', 'BSchema']],
  ] as const)(
    'effect: %s can be passed to Schema.toStandardSchemaV1',
    { timeout: 30_000 },
    (label, schemas, names) => {
      const code = makeSchemasCode({ schemas }, makeAdapter('effect'), { exportTypes: true })
      const bridges = names.map(
        (name) => `export const ${name}Standard = Schema.toStandardSchemaV1(Schema.Array(${name}))`,
      )
      const fileName = `effect-standard-${label.replaceAll(' ', '-')}.ts`
      expect(typecheck(fileName, [code, ...bridges].join('\n'), exactOptional)).toBe('')
    },
  )

  it('arktype accepts a tree and rejects a bad child', async () => {
    const file = path.join(tmpDir, 'arktype-run.mts')
    fs.writeFileSync(file, makeSchemasCode({ schemas: selfCycle }, arktype))
    const { NodeSchema: parseNode } = (await import(pathToFileURL(file).href)) as {
      NodeSchema: (value: unknown) => unknown
    }
    const { type } = await import('arktype')
    expect(parseNode({ children: [] }) instanceof type.errors).toBe(false)
    expect(parseNode({ children: 'nope' }) instanceof type.errors).toBe(true)
  })

  it('typebox accepts a tree and rejects a bad child', async () => {
    const source = `${makeSchemasCode({ schemas: selfCycle }, typebox)}
import { Value } from 'typebox/value'
export const ok = Value.Check(NodeSchema, { children: [] })
export const bad = Value.Check(NodeSchema, { children: 'nope' })
`
    const file = path.join(tmpDir, 'typebox-run.mts')
    fs.writeFileSync(file, source)
    const { ok, bad } = (await import(pathToFileURL(file).href)) as {
      ok: boolean
      bad: boolean
    }
    expect(ok).toBe(true)
    expect(bad).toBe(false)
  })
})

describe('declarations that carry more than the default import', () => {
  beforeEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true })
    fs.mkdirSync(tmpDir, { recursive: true })
  })

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true })
  })

  const notSchemas = {
    Target: {
      type: 'object',
      properties: {
        target: { anyOf: [{ type: 'string', not: { pattern: '[^A-Za-z0-9]' } }, { type: 'null' }] },
      },
    },
  } as const

  it('typebox: writes the `not` of a body, with no marker', () => {
    expect(makeSchemaDeclarations(notSchemas, typebox)).toStrictEqual([
      {
        name: 'Target',
        varName: 'TargetSchema',
        typeName: 'Target',
        fileName: 'target',
        importLine: "import { Type } from 'typebox'",
        code: 'export const TargetSchema=Type.Object({target:Type.Optional(Type.Union([Type.Intersect([Type.String(),Type.Unsafe<unknown>({not:Type.String({pattern:"[^A-Za-z0-9]"})})]),Type.Null()]))})',
      },
    ])
  })

  it('typebox: a schema with `not` type-checks', { timeout: 30_000 }, () => {
    const code = makeSchemasCode({ schemas: notSchemas }, typebox, { exportTypes: true })
    expect(typecheck('typebox-not.ts', code)).toBe('')
  })

  it('typebox: an inline `not` keeps no marker in the expression', () => {
    expect(typebox.toExpression({ type: 'string', not: { const: 'x' } })).toBe(
      'Type.Intersect([Type.String(),Type.Unsafe<unknown>({not:Type.Literal("x")})])',
    )
  })

  const int64Schemas = {
    Pet: { type: 'object', properties: { id: { type: 'integer', format: 'int64' } } },
  } as const

  it(
    'valibot: a recursive intersection keeps a default optional only on input (#206)',
    { timeout: 30_000 },
    () => {
      const schemas = {
        Trait: {
          type: 'object',
          required: ['name'],
          properties: { name: { type: 'string' }, visible: { type: 'boolean', default: true } },
        },
        Extra: { type: 'object', properties: { extra: { type: 'string' } } },
        NodeInput: { type: 'number' },
        Node: {
          allOf: [
            {
              type: 'object',
              properties: {
                hidden: { type: 'boolean', default: false },
                children: { type: 'array', items: { $ref: '#/components/schemas/Node' } },
              },
              required: ['hidden'],
            },
            { $ref: '#/components/schemas/Trait' },
            { $ref: '#/components/schemas/Extra' },
          ],
        },
      } satisfies { [key: string]: Schema }
      const code = makeSchemasCode({ schemas }, makeAdapter('valibot'), { exportTypes: true })
      const source = [
        code,
        'const input: v.InferInput<typeof NodeSchema> = { name: "root", children: [{ name: "child" }] }',
        'const parsed = v.parse(NodeSchema, input)',
        'const visible: boolean = parsed.children![0]!.visible',
        'const hidden: boolean = parsed.children![0]!.hidden',
        '// @ts-expect-error the input still requires name',
        'const invalid: v.InferInput<typeof NodeSchema> = {}',
        '// @ts-expect-error the output must contain visible',
        'const missing: v.InferOutput<typeof NodeSchema> = { name: "root" }',
      ].join('\n')
      expect(typecheck('valibot-default-cycle.ts', source, exactOptional)).toBe('')
    },
  )

  it('effect: the import line names SchemaTransformation when the code uses it', () => {
    const [pet] = makeSchemaDeclarations(int64Schemas, makeAdapter('effect'))
    expect(pet?.importLine).toBe("import { Schema, SchemaTransformation } from 'effect'")
  })

  it('effect: a declaration written with its import line type-checks', { timeout: 30_000 }, () => {
    const [pet] = makeSchemaDeclarations(int64Schemas, makeAdapter('effect'))
    expect(typecheck('effect-int64.ts', `${pet?.importLine}\n\n${pet?.code}\n`)).toBe('')
  })

  const defaultCycle = {
    Leaf: {
      type: 'object',
      properties: { op: { type: 'string', enum: ['eq', 'ne'], default: 'eq' } },
      required: ['op'],
    },
    Node: {
      type: 'object',
      properties: {
        children: {
          type: 'array',
          items: {
            anyOf: [{ $ref: '#/components/schemas/Leaf' }, { $ref: '#/components/schemas/Node' }],
          },
        },
      },
      required: ['children'],
    },
  } as const

  it('effect: each declaration imports what it names', () => {
    expect(
      makeSchemaDeclarations(defaultCycle, makeAdapter('effect')).map((d) => d.importLine),
    ).toStrictEqual(["import { Effect, Schema } from 'effect'", "import { Schema } from 'effect'"])
  })

  it(
    'effect: a recursive schema whose encoded side differs (a `default`) type-checks',
    { timeout: 30_000 },
    () => {
      const code = makeSchemasCode({ schemas: defaultCycle }, makeAdapter('effect'), {
        exportTypes: true,
      })
      expect(code.split('\n')[0]).toBe("import { Effect, Schema } from 'effect'")
      expect(code).toBe(`import { Effect, Schema } from 'effect'

export const LeafSchema=Schema.Struct({op:Schema.Literals(["eq","ne"]).pipe(Schema.withDecodingDefault(Effect.succeed("eq")))})

export type Leaf=Schema.Schema.Type<typeof LeafSchema>;export type Node={"children":readonly ((Schema.Schema.Type<typeof LeafSchema>|Node))[]}

export const NodeSchema:Schema.Codec<Node, unknown>=Schema.Struct({children:Schema.Array(Schema.Union([LeafSchema,Schema.suspend(() => NodeSchema)]))})
`)
      expect(typecheck('effect-default-cycle.ts', code, exactOptional)).toBe('')
    },
  )

  it(
    'effect: a recursive schema whose encoded side differs is still a Standard Schema',
    { timeout: 30_000 },
    () => {
      const code = makeSchemasCode({ schemas: defaultCycle }, makeAdapter('effect'), {
        exportTypes: true,
      })
      const source = [
        code,
        'export const standard = Schema.toStandardSchemaV1(Schema.Array(NodeSchema))',
        'export const decoded = Schema.decodeUnknownSync(NodeSchema)({ children: [] })',
      ].join('\n')
      expect(typecheck('effect-default-cycle-standard.ts', source, exactOptional)).toBe('')
    },
  )
})

describe('recursive nullable property types (#204)', () => {
  const schemas = {
    Node: {
      type: 'object',
      properties: {
        en: { type: 'string', nullable: true, enum: ['a', 'b'] },
        one: { nullable: true, oneOf: [{ type: 'string', enum: ['a'] }, { type: 'integer' }] },
        any: { nullable: true, anyOf: [{ type: 'string' }, { type: 'integer' }] },
        all: { nullable: true, allOf: [{ type: 'object', properties: { x: { type: 'string' } } }] },
        plain: { type: 'string', enum: ['a', 'b'] },
        literal: { type: ['string', 'null'], const: 'a' },
        ref: { nullable: true, $ref: '#/components/schemas/Node' },
        child: { $ref: '#/components/schemas/Node' },
      },
    },
  } satisfies { [key: string]: Schema }
  it.each(['zod', 'valibot', 'effect'] as const)(
    '%s: the helper matches the nullable schema',
    { timeout: 30_000 },
    (lib) => {
      const code = makeSchemasCode({ schemas }, makeAdapter(lib))
      const source = [
        code,
        'const valid: Node = { en: null, one: null, any: null, all: null, literal: null, ref: null, child: { en: null } }',
        '// @ts-expect-error a non-nullable enum still excludes null',
        'const invalid: Node = { plain: null }',
      ].join('\n')
      expect(typecheck(`nullable-cycle-${lib}.ts`, source, exactOptional)).toBe('')
    },
  )
})

describe('recursive 64-bit integer property types (#219)', () => {
  const schemas = {
    Node: {
      type: 'object',
      additionalProperties: false,
      properties: {
        size: { type: 'integer', format: 'int64' },
        count: { type: 'integer', format: 'uint64' },
        sizes: { type: 'array', items: { type: 'integer', format: 'int64' } },
        small: { type: 'integer', format: 'int32' },
        ratio: { type: 'number', format: 'double' },
        child: { $ref: '#/components/schemas/Node' },
      },
    },
  } as unknown as { [key: string]: Schema }

  it.each(['zod', 'valibot', 'effect'] as const)(
    '%s: the helper type is a bigint where the schema decodes to one',
    { timeout: 30_000 },
    (lib) => {
      const code = makeSchemasCode({ schemas }, makeAdapter(lib))
      const source = [
        code,
        'const valid: Node = { size: 1n, count: 2n, sizes: [3n], small: 4, ratio: 0.5, child: { size: 5n } }',
        '// @ts-expect-error a 64-bit integer is not a number',
        'const invalid: Node = { size: 1 }',
      ].join('\n')
      expect(typecheck(`int64-cycle-${lib}.ts`, source, exactOptional)).toBe('')
    },
  )
})

describe('recursive 64-bit integer input types in Valibot (#219)', () => {
  const inputHelperCode: { readonly [format: string]: string } = {
    int64: `import * as v from 'valibot'

type Node={"size"?:bigint|undefined;"child"?:Node|undefined}

type NodeInput={"size"?:(bigint|number|string)|undefined;"child"?:NodeInput|undefined}

export const NodeSchema:v.GenericSchema<NodeInput,Node>=v.object({size:v.exactOptional(v.pipe(v.union([v.bigint(),v.pipe(v.number(),v.integer()),v.pipe(v.string(),v.regex(/^-?\\d+$/))]),v.transform((input)=>globalThis.BigInt(input)),v.minValue(-9223372036854775808n),v.maxValue(9223372036854775807n))),child:v.exactOptional(v.lazy(() => NodeSchema))})
`,
    uint64: `import * as v from 'valibot'

type Node={"size"?:bigint|undefined;"child"?:Node|undefined}

type NodeInput={"size"?:(bigint|number|string)|undefined;"child"?:NodeInput|undefined}

export const NodeSchema:v.GenericSchema<NodeInput,Node>=v.object({size:v.exactOptional(v.pipe(v.union([v.bigint(),v.pipe(v.number(),v.integer()),v.pipe(v.string(),v.regex(/^-?\\d+$/))]),v.transform((input)=>globalThis.BigInt(input)),v.minValue(0n),v.maxValue(18446744073709551615n))),child:v.exactOptional(v.lazy(() => NodeSchema))})
`,
    bigint: `import * as v from 'valibot'

type Node={"size"?:bigint|undefined;"child"?:Node|undefined}

type NodeInput={"size"?:(bigint|number|string)|undefined;"child"?:NodeInput|undefined}

export const NodeSchema:v.GenericSchema<NodeInput,Node>=v.object({size:v.exactOptional(v.bigint()),child:v.exactOptional(v.lazy(() => NodeSchema))})
`,
  }

  it.each(['int64', 'uint64', 'bigint'])(
    'format %s: the input helper takes a bigint, a number or a string',
    { timeout: 30_000 },
    (format) => {
      const schemas = {
        Node: {
          type: 'object',
          properties: {
            size: { type: 'integer', format },
            child: { $ref: '#/components/schemas/Node' },
          },
        },
      } as unknown as { [key: string]: Schema }
      const code = makeSchemasCode({ schemas }, makeAdapter('valibot'))
      const source = [
        code,
        'const input: v.InferInput<typeof NodeSchema> = { size: "1", child: { size: 2, child: { size: 3n } } }',
        'const size: bigint | undefined = v.parse(NodeSchema, input).child?.size',
        '// @ts-expect-error the output holds a bigint',
        'const output: v.InferOutput<typeof NodeSchema> = { size: 1 }',
        '// @ts-expect-error the input takes no boolean',
        'const invalid: v.InferInput<typeof NodeSchema> = { size: true }',
      ].join('\n')
      expect(code).toBe(inputHelperCode[format])
      expect(typecheck(`int64-input-${format}.ts`, source, exactOptional)).toBe('')
    },
  )
})

// A `not` beside a combinator is checked on the value that was sent, whatever it is, so the
// input of a Valibot declaration is any value there. Annotated with the types of the members,
// a recursive one failed the type check (#723).
describe('a recursive schema with a not beside its combinator (#723)', () => {
  beforeEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true })
    fs.mkdirSync(tmpDir, { recursive: true })
  })

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true })
  })

  const friend = { $ref: '#/components/schemas/Pet' }
  const schemas = {
    Pet: {
      anyOf: [
        { type: 'object', properties: { meow: { type: 'string' }, friend }, required: ['meow'] },
        { type: 'object', properties: { bark: { type: 'string' }, friend }, required: ['bark'] },
      ],
      not: { type: 'object', required: ['moo'] },
    },
  } as unknown as { [key: string]: Schema }

  const rows = [
    [{ meow: 'a', friend: { bark: 'b' } }, true],
    [{ friend: { bark: 'b' } }, false],
    [{ meow: 'a', moo: 1 }, false],
    [{ meow: 'a', friend: { bark: 'b', moo: 1 } }, false],
  ] as const

  it.each(helperLibs)(
    '%s: type-checks, and refuses what the not takes at any depth',
    { timeout: 30_000 },
    async (lib) => {
      const calls = rows.map(([value]) => `(${checks[lib]('PetSchema')})(${JSON.stringify(value)})`)
      const source = `${makeSchemasCode({ schemas }, makeAdapter(lib))}
export const pet: Pet = { meow: 'a', friend: { bark: 'b' } }
export const results = [${calls.join(',')}]
`
      expect(typecheck(`${lib}-not-cycle.ts`, source, exactOptional)).toBe('')
      const file = path.join(tmpDir, `${lib}-not-cycle.mts`)
      fs.writeFileSync(file, source)
      const { results } = (await import(pathToFileURL(file).href)) as {
        results: readonly boolean[]
      }
      expect(results).toStrictEqual(rows.map((row) => row[1]))
    },
  )

  it('valibot: the input type of the declaration is any value', () => {
    expect(makeSchemasCode({ schemas }, makeAdapter('valibot'))).toBe(`import * as v from 'valibot'

type Pet=({"meow":string;"friend"?:Pet|undefined}|{"bark":string;"friend"?:Pet|undefined})

type PetInput=unknown

export const PetSchema:v.GenericSchema<PetInput,Pet>=v.pipe(v.unknown(),v.check((input) => !v.safeParse(v.pipe(v.looseObject({}),v.check((input)=>["moo"].every((key)=>globalThis.Object.hasOwn(input,key)))),input).success),v.union([v.object({meow:v.string(),friend:v.exactOptional(v.lazy(() => PetSchema))}),v.object({bark:v.string(),friend:v.exactOptional(v.lazy(() => PetSchema))})]))
`)
  })
})

describe('discriminators across collision renames and cycles (#103)', () => {
  const renamed = {
    'Foo-Bar': { type: 'object', properties: { type: { type: 'string' } } },
    FooBar: { type: 'object', properties: { type: { type: 'string' } } },
  }

  it('arktype: a renamed member outside the cycle takes its schema key as the implicit value', () => {
    const schemas = {
      ...renamed,
      C: {
        type: 'object',
        properties: {
          type: { type: 'string' },
          f: {
            type: 'array',
            items: {
              oneOf: [{ $ref: '#/components/schemas/FooBar' }, { $ref: '#/components/schemas/C' }],
              discriminator: { propertyName: 'type' },
            },
          },
        },
      },
    }
    const code = makeSchemaDeclarations(schemas as never, makeAdapter('arktype')).map(
      (d) => d.code,
    )[2]
    expect(code).toBe(
      'export const CSchema=scope({FooBar2Schema:FooBar2Schema,CSchema:[{"type?":"string","f?":[[["FooBar2Schema","&",{"type":"\'FooBar\'"}],"|",["CSchema","&",{"type":"\'C\'"}]],"[]"]},"&",["object",":",(data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")]]}).export().CSchema',
    )
  })

  it('zod: a mapping target follows the collision rename of the schema it names', () => {
    const schemas = {
      ...renamed,
      U: {
        oneOf: [{ $ref: '#/components/schemas/FooBar' }, { $ref: '#/components/schemas/Foo-Bar' }],
        discriminator: { propertyName: 'type', mapping: { x: '#/components/schemas/FooBar' } },
      },
    }
    expect(makeSchemaDeclarations(schemas as never, makeAdapter('zod')).map((d) => d.code)[2]).toBe(
      'export const USchema=z.xor([z.intersection(FooBar2Schema,z.object({type:z.literal("x")})),z.intersection(FooBarSchema,z.object({type:z.literal("Foo-Bar")}))])',
    )
  })

  it("zod: a renamed member whose name is another schema's mapping key is unconstrained", () => {
    const schemas = {
      ...renamed,
      Other: { type: 'object', properties: { type: { type: 'string' } } },
      U: {
        oneOf: [{ $ref: '#/components/schemas/FooBar' }, { $ref: '#/components/schemas/Other' }],
        discriminator: { propertyName: 'type', mapping: { FooBar: '#/components/schemas/Other' } },
      },
    }
    const code = makeSchemaDeclarations(schemas as never, makeAdapter('zod')).map((d) => d.code)[3]
    expect(code).toBe(
      'export const USchema=z.xor([FooBar2Schema,z.intersection(OtherSchema,z.object({type:z.literal("FooBar")}))])',
    )
  })

  it('zod: a plain member whose name is an external mapping key has no value of its own (#150)', () => {
    const schemas = {
      A: { type: 'object', properties: { type: { type: 'string' } } },
      B: { type: 'object', properties: { type: { type: 'string' } } },
      U: {
        oneOf: [{ $ref: '#/components/schemas/A' }, { $ref: '#/components/schemas/B' }],
        discriminator: {
          propertyName: 'type',
          // A file reference is another document here, even one that names this file: a
          // bundled document holds only local references.
          mapping: { B: './openapi.yaml#/components/schemas/B' },
        },
      },
    }
    const code = makeSchemaDeclarations(schemas as never, makeAdapter('zod')).map((d) => d.code)[2]
    expect(code).toBe(
      'export const USchema=z.xor([z.intersection(ASchema,z.object({type:z.literal("A")})),BSchema])',
    )
    // The member keeps no constraint of its own, and the external entry is not replaced.
  })

  it('zod: a renamed member whose name is an external mapping key has no value of its own (#150)', () => {
    const schemas = {
      ...renamed,
      U: {
        oneOf: [{ $ref: '#/components/schemas/FooBar' }],
        discriminator: { propertyName: 'type', mapping: { FooBar: 'other.yaml#/FooBar' } },
      },
    }
    const code = makeSchemaDeclarations(schemas as never, makeAdapter('zod')).map((d) => d.code)[2]
    expect(code).toBe('export const USchema=z.xor([FooBar2Schema])')
  })

  it('renames a mapping target once inside a cycle, beside an outside $ref', () => {
    const seen: unknown[] = []
    const capturing = {
      ...typebox,
      toExpressionParts: undefined,
      toExpression: (...args: Parameters<typeof typebox.toExpression>) => {
        seen.push(args[0])
        return typebox.toExpression(...args)
      },
    }
    const schemas = {
      'Foo-Bar': { type: 'object' },
      FooBar: { type: 'object', properties: { type: { type: 'string' } } },
      FooBar2: { type: 'object' },
      A: { type: 'object', properties: { next: { $ref: '#/components/schemas/U' } } },
      U: {
        $ref: '#/components/schemas/FooBar2',
        oneOf: [{ $ref: '#/components/schemas/FooBar' }, { $ref: '#/components/schemas/A' }],
        discriminator: { propertyName: 'type', mapping: { f: '#/components/schemas/FooBar' } },
      },
    }
    makeSchemaDeclarations(schemas as never, capturing)
    const text = JSON.stringify(seen)
    expect(text).toBe(
      '[{"type":"object","title":"FooBarSchema"},{"type":"object","properties":{"type":{"type":"string"}},"title":"FooBar2Schema"},{"type":"object","title":"FooBar22Schema"},{"title":"ASchema","$defs":{"ASchema":{"type":"object","properties":{"next":{"$ref":"#/$defs/USchema"}}},"USchema":{"$ref":"#/components/schemas/FooBar22","oneOf":[{"$ref":"#/components/schemas/FooBar2"},{"$ref":"#/$defs/ASchema"}],"discriminator":{"propertyName":"type","mapping":{"f":"#/components/schemas/FooBar2","A":"#/$defs/ASchema"}}}}},{"title":"USchema","$defs":{"ASchema":{"type":"object","properties":{"next":{"$ref":"#/$defs/USchema"}}},"USchema":{"$ref":"#/components/schemas/FooBar22","oneOf":[{"$ref":"#/components/schemas/FooBar2"},{"$ref":"#/$defs/ASchema"}],"discriminator":{"propertyName":"type","mapping":{"f":"#/components/schemas/FooBar2","A":"#/$defs/ASchema"}}}}}]',
    )
  })

  it('arktype: a type call spelled inside a string literal does not import type', () => {
    expect(
      makeAdapter('arktype').renderImport({
        cyclic: true,
        code: `export const ESchema=scope({ESchema:"'type.created'|'type(x)'"}).export().ESchema`,
      }),
    ).toBe("import { scope } from 'arktype'")
  })

  it('localizes the discriminator of a node that has a $ref beside its oneOf, inside a cycle', () => {
    const seen: unknown[] = []
    const capturing = {
      ...typebox,
      toExpressionParts: undefined,
      toExpression: (...args: Parameters<typeof typebox.toExpression>) => {
        seen.push(args[0])
        return typebox.toExpression(...args)
      },
    }
    const schemas = {
      A: {
        type: 'object',
        properties: { type: { type: 'string' }, next: { $ref: '#/components/schemas/U' } },
      },
      U: {
        $ref: '#/components/schemas/Base',
        oneOf: [{ $ref: '#/components/schemas/A' }],
        discriminator: { propertyName: 'type' },
      },
      Base: { type: 'object' },
    }
    makeSchemaDeclarations(schemas as never, capturing)
    expect(JSON.stringify(seen)).toBe(
      '[{"type":"object","title":"BaseSchema"},{"title":"ASchema","$defs":{"ASchema":{"type":"object","properties":{"type":{"type":"string"},"next":{"$ref":"#/$defs/USchema"}}},"USchema":{"$ref":"#/components/schemas/Base","oneOf":[{"$ref":"#/$defs/ASchema"}],"discriminator":{"propertyName":"type","mapping":{"A":"#/$defs/ASchema"}}}}},{"title":"USchema","$defs":{"ASchema":{"type":"object","properties":{"type":{"type":"string"},"next":{"$ref":"#/$defs/USchema"}}},"USchema":{"$ref":"#/components/schemas/Base","oneOf":[{"$ref":"#/$defs/ASchema"}],"discriminator":{"propertyName":"type","mapping":{"A":"#/$defs/ASchema"}}}}}]',
    )
  })
})

// #216: a default beside a `$ref` is read against the component the reference names.
describe('a default beside a component reference', () => {
  const schemas = {
    Money: {
      type: 'object',
      required: ['amount'],
      properties: { amount: { type: 'number' } },
    },
    Direction: { type: 'string', enum: ['Left', 'Right'] },
    Fields: {
      type: 'object',
      properties: {
        insured: { $ref: '#/components/schemas/Money', default: [{ amount: 0 }] },
        direction: { $ref: '#/components/schemas/Direction', default: 'right' },
        side: { $ref: '#/components/schemas/Direction', default: 'Left' },
        behind: { allOf: [{ $ref: '#/components/schemas/Direction' }], default: 'right' },
      },
    },
  } as const
  const fields = (lib: 'zod' | 'valibot' | 'effect') =>
    makeSchemaDeclarations(schemas as unknown as { [k: string]: Schema }, makeAdapter(lib)).find(
      (declaration) => declaration.name === 'Fields',
    )?.code

  it('zod: leaves out a default the component does not take, and keeps one it takes', () => {
    expect(fields('zod')).toBe(
      'export const FieldsSchema=z.object({insured:MoneySchema.exactOptional(),direction:DirectionSchema.exactOptional(),side:DirectionSchema.default("Left").exactOptional(),behind:DirectionSchema.exactOptional()})',
    )
  })

  it('valibot', () => {
    expect(fields('valibot')).toBe(
      'export const FieldsSchema=v.object({insured:v.exactOptional(MoneySchema),direction:v.exactOptional(DirectionSchema),side:v.optional(DirectionSchema,"Left"),behind:v.exactOptional(DirectionSchema)})',
    )
  })

  it('effect', () => {
    expect(fields('effect')).toBe(
      'export const FieldsSchema=Schema.Struct({insured:Schema.optionalKey(MoneySchema),direction:Schema.optionalKey(DirectionSchema),side:DirectionSchema.pipe(Schema.withDecodingDefault(Effect.succeed("Left"))),behind:Schema.optionalKey(DirectionSchema)})',
    )
  })

  it('reads the component a collision renamed', () => {
    const renamed = {
      user: { type: 'string' },
      User: { type: 'integer' },
      Fields: {
        type: 'object',
        properties: {
          count: { allOf: [{ $ref: '#/components/schemas/User' }], default: [] },
          label: { allOf: [{ $ref: '#/components/schemas/user' }], default: 'label' },
        },
      },
    } as const
    const code = makeSchemasCode({ schemas: renamed }, makeAdapter('zod'))
    expect(code).toBe(`import * as z from 'zod'

export const UserSchema=z.string();export const User2Schema=z.int();export const FieldsSchema=z.object({count:User2Schema.exactOptional(),label:UserSchema.default("label").exactOptional()})
`)
  })
})

describe('an Arktype cycle is built once in a module (#561)', () => {
  const guard =
    '["object",":",(data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")]'
  const cycle = {
    A: { type: 'object', properties: { b: { $ref: '#/components/schemas/B' } } },
    B: { type: 'object', properties: { a: { $ref: '#/components/schemas/A' } } },
  } as const
  const container = `scope({BSchema:[{"a?":"ASchema"},"&",${guard}],ASchema:[{"b?":"BSchema"},"&",${guard}]}).export()`

  it('declares the scope ahead of its first member, and each member selects its entry', () => {
    expect(makeSchemasCode({ schemas: cycle }, arktype)).toBe(
      `import { scope } from 'arktype'\n\nconst ACycle=${container};export const ASchema=ACycle.ASchema;export const BSchema=ACycle.BSchema\n`,
    )
  })

  it('keeps the readonly form and the type export on each member', () => {
    expect(
      makeSchemasCode({ schemas: cycle }, arktype, { readonly: true, exportTypes: true }),
    ).toBe(
      `import { scope } from 'arktype'\n\nconst ACycle=${container};export const ASchema=ACycle.ASchema.readonly()\n\nexport type A=typeof ASchema.infer;export const BSchema=ACycle.BSchema.readonly()\n\nexport type B=typeof BSchema.infer\n`,
    )
  })

  it('leaves a declaration able to stand in a file of its own, with the shared form beside it', () => {
    expect(makeSchemaDeclarations(cycle, arktype).map((d) => [d.code, d.shared])).toStrictEqual([
      [
        `export const ASchema=${container}.ASchema`,
        {
          name: 'ACycle',
          container: `const ACycle=${container}`,
          code: 'export const ASchema=ACycle.ASchema',
        },
      ],
      [
        `export const BSchema=${container}.BSchema`,
        {
          name: 'ACycle',
          container: `const ACycle=${container}`,
          code: 'export const BSchema=ACycle.BSchema',
        },
      ],
    ])
  })

  it('shares nothing for a cycle of one member, or in a library that needs no container', () => {
    expect(makeSchemaDeclarations(selfCycle, arktype).map((d) => d.shared)).toStrictEqual([
      undefined,
    ])
    expect(makeSchemaDeclarations(cycle, makeAdapter('zod')).map((d) => d.shared)).toStrictEqual([
      undefined,
      undefined,
    ])
  })
})

// The lazy wrapper goes around a reference to a member of the cycle only: not into a pattern's
// regular expression, past a quote it holds, or onto a key named like the schema (#646).
describe('a recursive schema with a pattern or a key named like itself (#646)', () => {
  beforeEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true })
    fs.mkdirSync(tmpDir, { recursive: true })
  })

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true })
  })

  const name = { type: 'string', pattern: "^[A-Za-z' -]+$" } as const
  const patternCycles = {
    Apostrophe: {
      type: 'object',
      required: ['name'],
      properties: { name, child: { $ref: '#/components/schemas/Apostrophe' } },
    },
    ApostropheAfter: {
      type: 'object',
      required: ['name'],
      properties: { child: { $ref: '#/components/schemas/ApostropheAfter' }, name },
    },
    NameInPattern: {
      type: 'object',
      required: ['name'],
      properties: {
        name: { type: 'string', pattern: '^NameInPatternSchema-[0-9]+$' },
        child: { $ref: '#/components/schemas/NameInPattern' },
      },
    },
    KeyNamed: {
      type: 'object',
      required: ['name'],
      properties: {
        name: { type: 'string' },
        KeyNamedSchema: { type: 'string' },
        child: { $ref: '#/components/schemas/KeyNamed' },
      },
    },
  } as const

  it.each([
    [
      'zod',
      `import * as z from 'zod'

type Apostrophe={"name":string;"child"?:Apostrophe}

export const ApostropheSchema:z.ZodType<Apostrophe>=z.object({name:z.string().regex(/^[A-Za-z' -]+$/),child:z.lazy(() => ApostropheSchema).exactOptional()});type ApostropheAfter={"child"?:ApostropheAfter;"name":string}

export const ApostropheAfterSchema:z.ZodType<ApostropheAfter>=z.object({child:z.lazy(() => ApostropheAfterSchema).exactOptional(),name:z.string().regex(/^[A-Za-z' -]+$/)});type NameInPattern={"name":string;"child"?:NameInPattern}

export const NameInPatternSchema:z.ZodType<NameInPattern>=z.object({name:z.string().regex(/^NameInPatternSchema-[0-9]+$/),child:z.lazy(() => NameInPatternSchema).exactOptional()});type KeyNamed={"name":string;"KeyNamedSchema"?:string;"child"?:KeyNamed}

export const KeyNamedSchema:z.ZodType<KeyNamed>=z.object({name:z.string(),KeyNamedSchema:z.string().exactOptional(),child:z.lazy(() => KeyNamedSchema).exactOptional()})
`,
    ],
    [
      'valibot',
      `import * as v from 'valibot'

type Apostrophe={"name":string;"child"?:Apostrophe|undefined}

export const ApostropheSchema:v.GenericSchema<Apostrophe>=v.object({name:v.pipe(v.string(),v.regex(/^[A-Za-z' -]+$/)),child:v.exactOptional(v.lazy(() => ApostropheSchema))});type ApostropheAfter={"child"?:ApostropheAfter|undefined;"name":string}

export const ApostropheAfterSchema:v.GenericSchema<ApostropheAfter>=v.object({child:v.exactOptional(v.lazy(() => ApostropheAfterSchema)),name:v.pipe(v.string(),v.regex(/^[A-Za-z' -]+$/))});type NameInPattern={"name":string;"child"?:NameInPattern|undefined}

export const NameInPatternSchema:v.GenericSchema<NameInPattern>=v.object({name:v.pipe(v.string(),v.regex(/^NameInPatternSchema-[0-9]+$/)),child:v.exactOptional(v.lazy(() => NameInPatternSchema))});type KeyNamed={"name":string;"KeyNamedSchema"?:string|undefined;"child"?:KeyNamed|undefined}

export const KeyNamedSchema:v.GenericSchema<KeyNamed>=v.object({name:v.string(),KeyNamedSchema:v.exactOptional(v.string()),child:v.exactOptional(v.lazy(() => KeyNamedSchema))})
`,
    ],
    [
      'effect',
      `import { Schema } from 'effect'

type Apostrophe={"name":string;"child"?:Apostrophe}

export const ApostropheSchema:Schema.Codec<Apostrophe, unknown>=Schema.Struct({name:Schema.String.check(Schema.isPattern(/^[A-Za-z' -]+$/)),child:Schema.optionalKey(Schema.suspend(() => ApostropheSchema))});type ApostropheAfter={"child"?:ApostropheAfter;"name":string}

export const ApostropheAfterSchema:Schema.Codec<ApostropheAfter, unknown>=Schema.Struct({child:Schema.optionalKey(Schema.suspend(() => ApostropheAfterSchema)),name:Schema.String.check(Schema.isPattern(/^[A-Za-z' -]+$/))});type NameInPattern={"name":string;"child"?:NameInPattern}

export const NameInPatternSchema:Schema.Codec<NameInPattern, unknown>=Schema.Struct({name:Schema.String.check(Schema.isPattern(/^NameInPatternSchema-[0-9]+$/)),child:Schema.optionalKey(Schema.suspend(() => NameInPatternSchema))});type KeyNamed={"name":string;"KeyNamedSchema"?:string;"child"?:KeyNamed}

export const KeyNamedSchema:Schema.Codec<KeyNamed, unknown>=Schema.Struct({name:Schema.String,KeyNamedSchema:Schema.optionalKey(Schema.String),child:Schema.optionalKey(Schema.suspend(() => KeyNamedSchema))})
`,
    ],
  ] as const)(
    '%s: wraps the reference, and leaves the pattern and the key as written',
    (lib, expected) => {
      expect(makeSchemasCode({ schemas: patternCycles }, makeAdapter(lib))).toBe(expected)
    },
  )

  const rows = [
    ['ApostropheSchema', { name: "O'Neil", child: { name: 'Ann' } }, true],
    ['ApostropheSchema', { name: 'A1' }, false],
    ['ApostropheAfterSchema', { name: "O'Neil", child: { name: 'Ann' } }, true],
    ['ApostropheAfterSchema', { name: 'A1' }, false],
    [
      'NameInPatternSchema',
      { name: 'NameInPatternSchema-7', child: { name: 'NameInPatternSchema-8' } },
      true,
    ],
    ['NameInPatternSchema', { name: 'NameInPatternSchema-x' }, false],
    ['KeyNamedSchema', { name: 'a', KeyNamedSchema: 'x', child: { name: 'b' } }, true],
    ['KeyNamedSchema', { name: 'a', KeyNamedSchema: 1 }, false],
  ] as const

  it.each(['zod', 'valibot', 'effect'] as const)(
    '%s: the module loads, and checks each pattern as it is written',
    async (lib) => {
      const calls = rows.map(
        ([schema, value]) => `(${checks[lib](schema)})(${JSON.stringify(value)})`,
      )
      const source = `${makeSchemasCode({ schemas: patternCycles }, makeAdapter(lib))}
export const results = [${calls.join(',')}]
`
      const file = path.join(tmpDir, `${lib}-pattern-cycles.mts`)
      fs.writeFileSync(file, source)
      const { results } = (await import(pathToFileURL(file).href)) as {
        results: readonly boolean[]
      }
      expect(results).toStrictEqual(rows.map((row) => row[2]))
    },
  )
})

describe('a boolean component schema (#682)', () => {
  beforeEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true })
    fs.mkdirSync(tmpDir, { recursive: true })
  })

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true })
  })

  // OpenAPI 3.1 takes a boolean as a Schema Object (JSON Schema §4.3.2): `false` takes no
  // value and `true` takes any, whether a property holds it or names a component that is it.
  const booleanComponents = {
    Retired: false,
    Open: true,
    Update: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        legacy: { $ref: '#/components/schemas/Retired' },
        inline: false,
        any: { $ref: '#/components/schemas/Open' },
      },
      required: ['name'],
      additionalProperties: false,
    },
  } as unknown as { readonly [k: string]: Schema }

  it.each([
    [
      'zod',
      [
        'export const RetiredSchema=z.never()',
        'export const OpenSchema=z.any()',
        'export const UpdateSchema=z.strictObject({name:z.string(),legacy:RetiredSchema.exactOptional(),inline:z.never().exactOptional(),any:OpenSchema.exactOptional()})',
      ],
    ],
    [
      'valibot',
      [
        'export const RetiredSchema=v.never()',
        'export const OpenSchema=v.any()',
        'export const UpdateSchema=v.strictObject({name:v.string(),legacy:v.exactOptional(RetiredSchema),inline:v.exactOptional(v.never()),any:v.exactOptional(OpenSchema)})',
      ],
    ],
    [
      'arktype',
      [
        'export const RetiredSchema=type("never")',
        'export const OpenSchema=type("unknown")',
        'export const UpdateSchema=type({name:"string","legacy?":RetiredSchema,"inline?":"never","any?":OpenSchema,"+":"reject"}).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))',
      ],
    ],
    [
      'typebox',
      [
        'export const RetiredSchema=Type.Never()',
        'export const OpenSchema=Type.Any()',
        'export const UpdateSchema=Type.Object({name:Type.String(),legacy:Type.Optional(RetiredSchema),inline:Type.Optional(Type.Never()),any:Type.Optional(OpenSchema)},{additionalProperties:false})',
      ],
    ],
    [
      'effect',
      [
        'export const RetiredSchema=Schema.Never',
        'export const OpenSchema=Schema.Unknown',
        'export const UpdateSchema=Schema.StructWithRest(Schema.Struct({name:Schema.String,legacy:Schema.optionalKey(RetiredSchema),inline:Schema.optionalKey(Schema.Never),any:Schema.optionalKey(OpenSchema)}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>globalThis.Object.keys(input).every((key)=>["name","legacy","inline","any"].includes(key))))',
      ],
    ],
  ] as const)(
    '%s: a false component is the never schema, and a true one takes any',
    (lib, codes) => {
      expect(
        makeSchemaDeclarations(booleanComponents, makeAdapter(lib)).map(({ code }) => code),
      ).toStrictEqual(codes)
    },
  )

  it.each([
    ['zod', 'z.never().meta({ref:"Retired"})'],
    ['valibot', 'v.pipe(v.never(),v.metadata({ref:"Retired"}))'],
    ['arktype', 'type("never").configure({ref:"Retired"})'],
    ['typebox', 'Type.Never({ref:"Retired"})'],
    ['effect', 'Schema.Never.annotate({identifier:"Retired"})'],
  ] as const)('%s: a false component is registered under its key', (lib, expression) => {
    const [retired] = makeSchemaDeclarations(booleanComponents, makeAdapter(lib), { ref: true })
    expect(retired?.code).toBe(`export const RetiredSchema=${expression}`)
  })

  const rows = [
    [{ name: 'a' }, true],
    [{ name: 'a', legacy: 42 }, false],
    [{ name: 'a', legacy: null }, false],
    [{ name: 'a', inline: 42 }, false],
    [{ name: 'a', inline: null }, false],
    [{ name: 'a', any: 42 }, true],
    [{}, false],
    [{ name: 'a', extra: 1 }, false],
  ] as const

  it.each(libs)(
    '%s: a referenced false takes no value, and a referenced true takes any',
    async (lib) => {
      const calls = rows.map(
        ([value]) => `(${checks[lib]('UpdateSchema')})(${JSON.stringify(value)})`,
      )
      const source = `${makeSchemasCode({ schemas: booleanComponents }, makeAdapter(lib))}
${lib === 'typebox' ? "import { Value } from 'typebox/value'\n" : ''}export const results = [${calls.join(',')}]
`
      const file = path.join(tmpDir, `${lib}-boolean-components.mts`)
      fs.writeFileSync(file, source)
      const { results } = (await import(pathToFileURL(file).href)) as {
        results: readonly boolean[]
      }
      expect(results).toStrictEqual(rows.map((row) => row[1]))
    },
  )
})

describe('a pointer into a component (#681)', () => {
  beforeEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true })
    fs.mkdirSync(tmpDir, { recursive: true })
  })

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true })
  })

  // `Pet.detail` points at the property of `Envelope` named `Pet`: a part of a component, which
  // nothing declares, so it is written where it is referenced. Its last token spells `Pet`,
  // which is no reference to `Pet` itself.
  const pointerSchemas = {
    Envelope: {
      type: 'object',
      properties: {
        Pet: { type: 'object', required: ['name'], properties: { name: { type: 'string' } } },
      },
    },
    Pet: {
      type: 'object',
      required: ['detail'],
      properties: { detail: { $ref: '#/components/schemas/Envelope/properties/Pet' } },
    },
  } as const

  it('reads no cycle into a pointer whose last token spells a component', () => {
    expect([...analyzeSchemas(pointerSchemas).cycles.keys()]).toStrictEqual([])
  })

  const objectOnly =
    '.and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))'

  it.each([
    [
      'zod',
      [
        'export const EnvelopeSchema=z.object({Pet:z.object({name:z.string()}).exactOptional()})',
        'export const PetSchema=z.object({detail:z.object({name:z.string()})})',
      ],
    ],
    [
      'valibot',
      [
        'export const EnvelopeSchema=v.object({Pet:v.exactOptional(v.object({name:v.string()}))})',
        'export const PetSchema=v.object({detail:v.object({name:v.string()})})',
      ],
    ],
    [
      'arktype',
      [
        `export const EnvelopeSchema=type({"Pet?":type({name:"string"})${objectOnly}})${objectOnly}`,
        `export const PetSchema=type({detail:type({name:"string"})${objectOnly}})`,
      ],
    ],
    [
      'typebox',
      [
        'export const EnvelopeSchema=Type.Object({Pet:Type.Optional(Type.Object({name:Type.String()}))})',
        'export const PetSchema=Type.Object({detail:Type.Object({name:Type.String()})})',
      ],
    ],
    [
      'effect',
      [
        'export const EnvelopeSchema=Schema.Struct({Pet:Schema.optionalKey(Schema.Struct({name:Schema.String}))})',
        'export const PetSchema=Schema.Struct({detail:Schema.Struct({name:Schema.String})})',
      ],
    ],
  ] as const)('%s: writes the part where the pointer is', (lib, codes) => {
    expect(
      makeSchemaDeclarations(pointerSchemas, makeAdapter(lib)).map(({ code }) => code),
    ).toStrictEqual(codes)
  })

  const rows = [
    [{ detail: { name: 'A' } }, true],
    [{ detail: {} }, false],
    [{ detail: 42 }, false],
  ] as const

  it.each(libs)('%s: checks what the pointer names', async (lib) => {
    const calls = rows.map(([value]) => `(${checks[lib]('PetSchema')})(${JSON.stringify(value)})`)
    const source = `${makeSchemasCode({ schemas: pointerSchemas }, makeAdapter(lib))}
${lib === 'typebox' ? "import { Value } from 'typebox/value'\n" : ''}export const results = [${calls.join(',')}]
`
    const file = path.join(tmpDir, `${lib}-component-pointer.mts`)
    fs.writeFileSync(file, source)
    const { results } = (await import(pathToFileURL(file).href)) as {
      results: readonly boolean[]
    }
    expect(results).toStrictEqual(rows.map((row) => row[1]))
  })

  it('follows what the part references, and reads a pointer it cannot write as any value', () => {
    const schemas = {
      Pet: {
        type: 'object',
        properties: {
          // The part is a reference to `Owner`, which `Pet` depends on; the description
          // beside the pointer applies with it.
          owner: { $ref: '#/components/schemas/Envelope/properties/owner', description: 'Who' },
          // `Envelope` has no `Pet`: the pointer names nothing, and is no reference to `Pet`.
          lost: { $ref: '#/components/schemas/Envelope/properties/Pet' },
        },
      },
      Envelope: { type: 'object', properties: { owner: { $ref: '#/components/schemas/Owner' } } },
      Owner: { type: 'object', required: ['id'], properties: { id: { type: 'integer' } } },
      // The part holds its own pointer: it is written once more, and left as any value there.
      Tree: {
        type: 'object',
        properties: {
          node: {
            type: 'object',
            properties: {
              kids: { type: 'array', items: { $ref: '#/components/schemas/Tree/properties/node' } },
            },
          },
        },
      },
    } as const
    expect(makeSchemaDeclarations(schemas, zod).map(({ code }) => code)).toStrictEqual([
      'export const OwnerSchema=z.object({id:z.int()})',
      'export const PetSchema=z.object({owner:OwnerSchema.meta({description:"Who"}).exactOptional(),lost:z.unknown().exactOptional()})',
      'export const EnvelopeSchema=z.object({owner:OwnerSchema.exactOptional()})',
      'export const TreeSchema=z.object({node:z.object({kids:z.array(z.object({kids:z.array(z.unknown()).exactOptional()})).exactOptional()}).exactOptional()})',
    ])
  })
})

// OpenAPI 3.0.3, Schema Object: a `required` on a `readOnly` property takes effect on the
// response only, and one on a `writeOnly` property on the request only (#823).
describe('a component a request and a response read apart (#823)', () => {
  beforeEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true })
    fs.mkdirSync(tmpDir, { recursive: true })
  })

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true })
  })

  const pet: Schema = {
    type: 'object',
    required: ['id', 'name', 'draft'],
    properties: {
      id: { type: 'integer', readOnly: true },
      name: { type: 'string' },
      draft: { type: 'string', writeOnly: true },
    },
  }
  const petRef = { $ref: '#/components/schemas/Pet' } as const

  it('declares it as it is, then its form for each direction', () => {
    expect(
      makeSchemaDeclarations({ Pet: pet, Tag: { type: 'string' } }, zod).map(
        ({ name, varName, fileName, code }) => [name, varName, fileName, code],
      ),
    ).toStrictEqual([
      [
        'Pet',
        'PetSchema',
        'pet',
        'export const PetSchema=z.object({id:z.int().meta({readOnly:true}),name:z.string(),draft:z.string().meta({writeOnly:true})})',
      ],
      ['Tag', 'TagSchema', 'tag', 'export const TagSchema=z.string()'],
      [
        'PetRequest',
        'PetRequestSchema',
        'petRequest',
        'export const PetRequestSchema=z.object({id:z.int().meta({readOnly:true}).exactOptional(),name:z.string(),draft:z.string().meta({writeOnly:true})})',
      ],
      [
        'PetResponse',
        'PetResponseSchema',
        'petResponse',
        'export const PetResponseSchema=z.object({id:z.int().meta({readOnly:true}),name:z.string(),draft:z.string().meta({writeOnly:true}).exactOptional()})',
      ],
    ])
  })

  it('declares no form for a direction that reads it the same, and one for what refers to it', () => {
    const schemas = {
      Row: {
        type: 'object',
        required: ['id'],
        properties: { id: { type: 'string', readOnly: true } },
      },
      Page: { type: 'array', items: { $ref: '#/components/schemas/Row' } },
      Free: { type: 'object', properties: { id: { type: 'string', readOnly: true } } },
    } as const
    expect(
      makeSchemaDeclarations(schemas, zod, { exportTypes: true }).map(({ code }) => code),
    ).toStrictEqual([
      'export const RowSchema=z.object({id:z.string().meta({readOnly:true})})\n\nexport type Row=z.infer<typeof RowSchema>',
      'export const PageSchema=z.array(RowSchema)\n\nexport type Page=z.infer<typeof PageSchema>',
      'export const FreeSchema=z.object({id:z.string().meta({readOnly:true}).exactOptional()})\n\nexport type Free=z.infer<typeof FreeSchema>',
      'export const RowRequestSchema=z.object({id:z.string().meta({readOnly:true}).exactOptional()})\n\nexport type RowRequest=z.infer<typeof RowRequestSchema>',
      'export const PageRequestSchema=z.array(RowRequestSchema)\n\nexport type PageRequest=z.infer<typeof PageRequestSchema>',
    ])
  })

  it('names a form apart from every component of the document', () => {
    const schemas = { pet, Pet: pet, PetRequest: { type: 'string' } } as const
    expect(makeSchemaDeclarations(schemas, zod).map(({ varName }) => varName)).toStrictEqual([
      'PetSchema',
      'Pet2Schema',
      'PetRequestSchema',
      'PetRequest2Schema',
      'Pet2RequestSchema',
      'PetResponseSchema',
      'Pet2ResponseSchema',
    ])
  })

  const requests = [
    [{ name: 'Milo', draft: 'rename' }, true],
    [{ id: 7, name: 'Milo', draft: 'rename' }, true],
    [{ id: 7, draft: 'rename' }, false],
    [{ id: 7, name: 'Milo' }, false],
    [{ id: 'x', name: 'Milo', draft: 'rename' }, false],
  ] as const
  const responses = [
    [{ id: 7, name: 'Milo' }, true],
    [{ id: 7, name: 'Milo', draft: 'rename' }, true],
    [{ id: 7, draft: 'rename' }, false],
    [{ name: 'Milo', draft: 'rename' }, false],
    [{ id: 7, name: 'Milo', draft: 1 }, false],
  ] as const

  // One content object in every place, as a YAML alias (`content: *pet`) gives it.
  const slots = libs.flatMap((lib) =>
    [['a reference', petRef] as const, ['an inline schema', pet] as const].map(
      ([kind, schema]) => [lib, kind, { 'application/json': { schema } }] as const,
    ),
  )

  it.each(slots)(
    '%s, %s: a request does without the readOnly id, a response without the writeOnly draft',
    async (lib, kind, content) => {
      const components: Components = {
        schemas: { Pet: pet },
        requestBodies: { Create: { required: true, content } },
        responses: { Saved: { description: 'OK', content } },
        pathItems: {
          Pets: {
            post: {
              requestBody: { required: true, content },
              responses: { '200': { description: 'OK', content } },
            },
          },
        },
      }
      const adapter = makeAdapter(lib)
      const media = `content['application/json'].schema`
      const calls = [
        [`CreateRequestBody.${media}`, requests],
        [`PetsPathItem.post.requestBody.${media}`, requests],
        [`SavedResponse.${media}`, responses],
        [`PetsPathItem.post.responses['200'].${media}`, responses],
      ] as const
      const source = [
        makeSchemasCode(components, adapter),
        lib === 'typebox' ? "import { Value } from 'typebox/value'" : '',
        makeRequestBodiesCode(components, adapter, false),
        makeResponsesCode(components, adapter, false),
        makePathItemsCode(components, adapter, false),
        `export const results = [${calls
          .map(
            ([slot, rows]) =>
              `[${rows.map(([value]) => `(${checks[lib](slot)})(${JSON.stringify(value)})`).join(',')}]`,
          )
          .join(',')}]`,
      ].join('\n')
      const file = path.join(tmpDir, `${lib}-${kind.replaceAll(' ', '-')}-direction.mts`)
      fs.writeFileSync(file, source)
      const { results } = (await import(pathToFileURL(file).href)) as {
        results: readonly (readonly boolean[])[]
      }
      expect(results).toStrictEqual(calls.map(([, rows]) => rows.map((row) => row[1])))
    },
  )

  const recursive = {
    Category: {
      type: 'object',
      required: ['id', 'name', 'owner'],
      properties: {
        id: { type: 'integer', readOnly: true },
        name: { type: 'string' },
        owner: { $ref: '#/components/schemas/Owner' },
        children: { type: 'array', items: { $ref: '#/components/schemas/Category' } },
      },
    },
    Owner: {
      type: 'object',
      properties: {
        categories: { type: 'array', items: { $ref: '#/components/schemas/Category' } },
      },
    },
  } as const

  const recursiveRows = [
    [{ name: 'a', owner: {} }, true],
    [{ name: 'a', owner: {}, children: [{ name: 'b', owner: {}, children: [] }] }, true],
    [{ name: 'a', owner: { categories: [{ name: 'b', owner: {} }] } }, true],
    [{ name: 'a', owner: {}, children: [{ owner: {} }] }, false],
    [{ name: 'a', owner: { categories: [{ id: 'x', name: 'b', owner: {} }] } }, false],
  ] as const

  it.each(libs)(
    '%s: reads a recursive component so at every depth, and type-checks',
    { timeout: 30_000 },
    async (lib) => {
      const adapter = makeAdapter(lib)
      const components: Components = {
        schemas: recursive,
        requestBodies: {
          Create: {
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Category' } } },
          },
        },
      }
      const slot = `CreateRequestBody.content['application/json'].schema`
      const calls = recursiveRows.map(
        ([value]) => `(${checks[lib](slot)})(${JSON.stringify(value)})`,
      )
      // The module of an ArkType cycle imports `scope` alone.
      const imports = {
        arktype: "import { type } from 'arktype'",
        typebox: "import { Value } from 'typebox/value'",
      } as const
      const source = `${makeSchemasCode(components, adapter, { exportTypes: true })}
${lib === 'arktype' || lib === 'typebox' ? imports[lib] : ''}
${makeRequestBodiesCode(components, adapter, false)}
export const request: CategoryRequest = { name: 'a', owner: {}, children: [{ name: 'b', owner: {} }] }
// @ts-expect-error a component read as it is holds an id
export const category: Category = { name: 'a', owner: {} }
export const results = [${calls.join(',')}]
`
      expect(typecheck(`${lib}-direction-cycle.ts`, source, exactOptional)).toBe('')
      const file = path.join(tmpDir, `${lib}-direction-cycle.mts`)
      fs.writeFileSync(file, source)
      const { results } = (await import(pathToFileURL(file).href)) as {
        results: readonly boolean[]
      }
      expect(results).toStrictEqual(recursiveRows.map((row) => row[1]))
    },
  )
})

// A keyword checked beside a combinator or a `$ref` is a member of an intersection that only
// checks the value. Zod, Valibot and TypeBox built it on `any`, and TypeScript reads `T & any` as
// `any`, so the type inferred from the schema was `any` (#847).
describe('a keyword beside a combinator or a $ref keeps the type (#847)', () => {
  beforeEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true })
    fs.mkdirSync(tmpDir, { recursive: true })
  })

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true })
  })

  const schemas = {
    Count: { type: 'integer', minimum: 1 },
    Tags: { type: 'array', items: { type: 'string' } },
    Pet: { type: 'object', properties: { name: { type: 'string' } } },
    Limited: { allOf: [{ $ref: '#/components/schemas/Count' }], maximum: 5 },
    Listed: { allOf: [{ $ref: '#/components/schemas/Tags' }], minItems: 1 },
    Named: { $ref: '#/components/schemas/Pet', required: ['name'] },
    Either: { anyOf: [{ type: 'integer' }, { type: 'string' }], maximum: 5 },
    Excluded: { allOf: [{ $ref: '#/components/schemas/Count' }, { not: { const: 3 } }] },
    Described: { allOf: [{ $ref: '#/components/schemas/Pet' }, { description: 'a pet' }] },
    Capped: { allOf: [{ $ref: '#/components/schemas/Count' }, { maximum: 5, nullable: true }] },
    // A union of members that say nothing of the type, beside a type (#622), says nothing either.
    Coded: { type: 'string', oneOf: [{ maxLength: 1 }, { minLength: 3 }] },
    // A member with a combinator that gives another value than it was sent (a default) reads
    // the value into the combinator's type behind a check, and keeps that type.
    Joined: {
      allOf: [
        {
          type: 'object',
          required: ['a'],
          anyOf: [{ type: 'object', properties: { n: { type: 'string', default: 'x' } } }],
        },
        { type: 'object', properties: { b: { type: 'number' } } },
      ],
    },
  } as const

  it.each(libs)('%s: infers the type the keyword stands beside', { timeout: 30_000 }, (lib) => {
    const code = makeSchemasCode({ schemas }, makeAdapter(lib), { exportTypes: true })
    const check = `${code}\ntype IsAny<T> = 0 extends 1 & T ? true : false\nconst typed: [IsAny<Limited>, IsAny<Listed>, IsAny<Named>, IsAny<Either>, IsAny<Excluded>, IsAny<Described>, IsAny<Capped>, IsAny<Coded>, 'n' extends keyof Joined ? true : false] = [false, false, false, false, false, false, false, false, true]\nexport { typed }\n`
    expect(typecheck(`${lib}-847.ts`, check)).toBe('')
  })

  // With no member that gives the value a type, the intersection keeps the type it had: `any` in
  // Zod, Valibot and TypeBox, as the same keywords without an `allOf` are.
  it.each([
    ['zod', true],
    ['valibot', true],
    ['typebox', true],
    ['arktype', false],
    ['effect', false],
  ] as const)('%s: an allOf of checks alone keeps its type', { timeout: 30_000 }, (lib, isAny) => {
    const code = makeSchemasCode(
      {
        schemas: { Checks: { allOf: [{ not: { const: 3 } }, { required: ['a'] }] } },
      },
      makeAdapter(lib),
      { exportTypes: true },
    )
    const check = `${code}\nconst typed: 0 extends 1 & Checks ? true : false = ${String(isAny)}\nexport { typed }\n`
    expect(typecheck(`${lib}-847-checks.ts`, check)).toBe('')
  })

  // Code a host writes on a member reads the value as the library hands it over: it is left as
  // it is, and the member with it.
  it('valibot: leaves a member with code of its own as it is', { timeout: 30_000 }, () => {
    const code = makeSchemasCode(
      {
        schemas: {
          Range: {
            type: 'object',
            properties: { min: { type: 'number' }, max: { type: 'number' } },
          },
          Ordered: {
            allOf: [
              { $ref: '#/components/schemas/Range' },
              { 'x-check': 'v.check((input)=>input.min<=input.max,"min>max")' },
            ],
          },
        },
      } as unknown as Components,
      makeAdapter('valibot', { unsafeCodeExtensions: true }),
      { exportTypes: true },
    )
    expect(typecheck('valibot-847-code.ts', code)).toBe('')
  })
})

// A type named after a global type of TypeScript's library hides it in the module: Valibot's key
// check reads `Record<string,unknown>`, which failed with TS2315 beside `type Record` (#846).
// A type named after a global type of the web platform hid it from code a host keeps beside the
// schemas: a request handler in the module read the component `Response` for the global (#849).
describe('a type named after a global type of the web platform (#849)', () => {
  beforeEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true })
    fs.mkdirSync(tmpDir, { recursive: true })
  })

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true })
  })

  const schemas = {
    Response: { type: 'object', properties: { ok: { type: 'boolean' } } },
    Event: { type: 'object', properties: { name: { type: 'string' } } },
  } as const

  it('puts Type after the type a web global names', () => {
    expect(
      makeSchemaDeclarations(schemas, zod, { exportTypes: true }).map(({ typeName }) => typeName),
    ).toStrictEqual(['ResponseType', 'EventType'])
  })

  it.each(libs)(
    '%s: code beside the schemas reads the web globals as they are',
    { timeout: 30_000 },
    (lib) => {
      const code = makeSchemasCode({ schemas }, makeAdapter(lib), { exportTypes: true })
      const check = `${code}\nconst reply: Response = new globalThis.Response(null)\nconst sent: Event = new globalThis.Event('sent')\nexport { reply, sent }\n`
      expect(typecheck(`${lib}-849.ts`, check)).toBe('')
    },
  )
})

describe('a type named after a global type (#846)', () => {
  beforeEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true })
    fs.mkdirSync(tmpDir, { recursive: true })
  })

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true })
  })

  const schemas = {
    Record: {
      allOf: [{ type: 'object', properties: { a: { type: 'string' } } }],
      unevaluatedProperties: false,
    },
    Error: { type: 'object', properties: { message: { type: 'string' } } },
  } as const

  it('puts Type after the type a global type names, and says so in typeName', () => {
    const declarations = makeSchemaDeclarations(schemas, zod, { exportTypes: true }).map(
      ({ typeName, code }) => [typeName, code.slice(code.indexOf('export type'))],
    )
    expect(declarations).toStrictEqual([
      ['RecordType', 'export type RecordType=z.infer<typeof RecordSchema>'],
      ['ErrorType', 'export type ErrorType=z.infer<typeof ErrorSchema>'],
    ])
  })

  it('numbers the name when a component has it already', () => {
    const codes = makeSchemaDeclarations(
      { Record: { type: 'string' }, RecordType: { type: 'integer' } },
      zod,
      { exportTypes: true },
    ).map(({ code }) => code.slice(code.indexOf('export type')))
    expect(codes).toStrictEqual([
      'export type RecordType2=z.infer<typeof RecordSchema>',
      'export type RecordType=z.infer<typeof RecordTypeSchema>',
    ])
  })

  it.each(libs)(
    '%s: the module compiles, and the global types read as they are',
    { timeout: 30_000 },
    (lib) => {
      const code = makeSchemasCode({ schemas }, makeAdapter(lib), { exportTypes: true })
      const check = `${code}\nconst counts: Record<string, number> = { a: 1 }\nconst failure: Error = new globalThis.Error('a')\nexport { counts, failure }\n`
      expect(typecheck(`${lib}-846.ts`, check)).toBe('')
    },
  )
})

// The type of a schema `ErrorResponse` shared its name with the constant the response `Error` is
// declared as: a host that writes each kind to a module of its own and re-exports them together
// got TS2308 for the name both modules export (#851).
describe('a type named like the constant of another kind (#851)', () => {
  const components = {
    schemas: {
      ErrorResponse: { type: 'object', properties: { message: { type: 'string' } } },
      PetRequestBody: { type: 'object', properties: { name: { type: 'string' } } },
    },
    responses: {
      Error: {
        description: 'error',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
      },
    },
    requestBodies: {
      Pet: {
        content: {
          'application/json': { schema: { $ref: '#/components/schemas/PetRequestBody' } },
        },
      },
    },
  } as unknown as Components
  const schemas = components.schemas ?? {}

  it('puts Type after the type the constant of another kind names', () => {
    expect(
      makeSchemaDeclarations(schemas, zod, { exportTypes: true, components }).map(
        ({ typeName }) => typeName,
      ),
    ).toStrictEqual(['ErrorResponseType', 'PetRequestBodyType'])
  })

  it('keeps the name of an entry that its kind leaves out', () => {
    const left = {
      schemas: { RefCallback: { type: 'string' }, MissingResponse: { type: 'string' } },
      callbacks: { Ref: { $ref: '#/components/callbacks/Shared' }, Shared: {} },
      responses: { Missing: { $ref: '#/components/responses/Nowhere' } },
    } as unknown as Components
    expect(
      makeSchemaDeclarations(left.schemas ?? {}, zod, { exportTypes: true, components: left }).map(
        ({ typeName }) => typeName,
      ),
    ).toStrictEqual(['RefCallback', 'MissingResponse'])
  })

  it('keeps the name when it is given no other kind', () => {
    expect(
      makeSchemaDeclarations(schemas, zod, { exportTypes: true }).map(({ typeName }) => typeName),
    ).toStrictEqual(['ErrorResponse', 'PetRequestBody'])
  })

  it('makeSchemasCode reads the components it is given', () => {
    const code = makeSchemasCode(components, zod, { exportTypes: true })
    expect([...code.matchAll(/export type (\w+)/gu)].map((m) => m[1])).toStrictEqual([
      'ErrorResponseType',
      'PetRequestBodyType',
    ])
  })

  it.each(libs)('%s: each name the kinds export is exported once', (lib) => {
    const adapter = makeAdapter(lib)
    const options = { exportTypes: true, components }
    const codes = [
      ...makeSchemaDeclarations(schemas, adapter, options),
      ...makeResponsesDeclarations(components, adapter, options),
      ...makeRequestBodiesDeclarations(components, adapter, options),
    ].map(({ code }) => code)
    const exported = codes.flatMap((code) =>
      [...code.matchAll(/export (?:const|type) (\w+)/gu)].map((m) => m[1]),
    )
    expect(new Set(exported).size).toBe(exported.length)
  })
})

describe('a type named like another component constant (#842)', () => {
  beforeEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true })
    fs.mkdirSync(tmpDir, { recursive: true })
  })

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true })
  })

  const schemas = {
    Foo: { type: 'object', properties: { name: { type: 'string' } } },
    FooSchema: { type: 'object', properties: { foo: { $ref: '#/components/schemas/Foo' } } },
  } as const

  it('puts Type after the type the constant of another component names', () => {
    expect(
      makeSchemaDeclarations(schemas, zod, { exportTypes: true }).map(
        ({ name, varName, fileName, code }) => [name, varName, fileName, code],
      ),
    ).toStrictEqual([
      [
        'Foo',
        'FooSchema',
        'foo',
        'export const FooSchema=z.object({name:z.string().exactOptional()})\n\nexport type Foo=z.infer<typeof FooSchema>',
      ],
      [
        'FooSchema',
        'FooSchemaSchema',
        'fooSchema',
        'export const FooSchemaSchema=z.object({foo:FooSchema.exactOptional()})\n\nexport type FooSchemaType=z.infer<typeof FooSchemaSchema>',
      ],
    ])
  })

  it('numbers the name when a component has it already', () => {
    const codes = makeSchemaDeclarations({ ...schemas, FooSchemaType: { type: 'string' } }, zod, {
      exportTypes: true,
    }).map(({ code }) => code.slice(code.indexOf('export type')))
    expect(codes).toStrictEqual([
      'export type Foo=z.infer<typeof FooSchema>',
      'export type FooSchemaType2=z.infer<typeof FooSchemaSchema>',
      'export type FooSchemaType=z.infer<typeof FooSchemaTypeSchema>',
    ])
  })

  it('numbers a name the library takes when a component has it already', () => {
    const codes = makeSchemaDeclarations(
      { Compile: { type: 'string' }, CompileType: { type: 'integer' } },
      typebox,
      { exportTypes: true },
    ).map(({ code }) => code.slice(code.indexOf('export type')))
    expect(codes).toStrictEqual([
      'export type CompileType2=Static<typeof CompileSchema>',
      'export type CompileType=Static<typeof CompileTypeSchema>',
    ])
  })

  it.each(libs)(
    '%s: each export of the module names one declaration',
    { timeout: 30_000 },
    (lib) => {
      const code = makeSchemasCode({ schemas }, makeAdapter(lib), { exportTypes: true })
      const exported = [...code.matchAll(/export (?:const|type) (\w+)/gu)].map((m) => m[1])
      expect(new Set(exported).size).toBe(exported.length)
      const check = `${code}\nconst foo: Foo = {}\nconst wrapped: FooSchemaType = { foo }\nexport { wrapped }\n`
      expect(typecheck(`${lib}-842.ts`, check)).toBe('')
    },
  )
})
