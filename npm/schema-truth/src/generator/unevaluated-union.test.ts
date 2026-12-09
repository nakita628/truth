import { describe, expect, it } from 'vite-plus/test'

import { isEvaluatedKeyInline, isKeyCheckedUnion } from '../helper/unevaluated.js'
import type { JSONSchema } from '../parser/index.js'
import { arktype } from './arktype/arktype.js'
import { effect } from './effect/effect.js'
import { typebox } from './typebox/typebox.js'
import { valibot } from './valibot/valibot.js'
import { zod } from './zod/zod.js'

const members: readonly JSONSchema[] = [
  { type: 'object', properties: { a: { type: 'string' } } },
  { type: 'object', properties: { d: { type: 'number' } } },
]

// `unevaluatedProperties` beside an `anyOf` / `oneOf` refuses a key no member names (#381).
describe('unevaluatedProperties beside a union (#381)', () => {
  it.each<[string, (schema: JSONSchema) => string, string]>([
    ['zod', zod, 'if(!(["a","d"].includes(k))){ctx.issues.push('],
    [
      'valibot',
      valibot,
      `if(!(["a","d"].includes(k))){addIssue({message:'Unevaluated property: '+k,path:[{type:'object' as const,origin:'value' as const,input:o as Record<string,unknown>,key:k,value:val}]})}`,
    ],
    [
      'effect',
      effect,
      'for(const k of globalThis.Object.keys(input)){if(!(["a","d"].includes(k))){return {path:[k],issue:"Unexpected key"}}}return true})',
    ],
    [
      'typebox',
      typebox,
      'globalThis.Object.keys(value).every((key)=>["a","d"].includes(key)),()=>"must not have unevaluated properties")',
    ],
    ['arktype', arktype, '.and({"[/^(?!(?:a|d)$)/]":"never"})'],
  ])('%s: oneOf and anyOf', (_, generate, expected) => {
    expect(generate({ oneOf: members, unevaluatedProperties: false })).toContain(expected)
    expect(generate({ anyOf: members, unevaluatedProperties: false })).toContain(expected)
  })

  it('arktype: lets other values through beside a member that takes them', () => {
    expect(
      arktype({ anyOf: [{ type: 'string' }, ...members], unevaluatedProperties: false }),
    ).toContain(
      '.and(type({"[/^(?!(?:a|d)$)/]":"never"}).or("string | number | boolean | null | unknown[] | bigint"))',
    )
  })

  it('arktype: joins the other value types as a scope tuple in scope mode', () => {
    const code = arktype(
      {
        anyOf: [{ type: 'string' }, ...members],
        patternProperties: { '^x': { type: 'string' } },
        unevaluatedProperties: false,
      },
      'Root',
      true,
    )
    expect(code.endsWith(',"|","string | number | boolean | null | unknown[] | bigint"]]')).toBe(
      true,
    )
    expect(code).not.toContain('.or(')
  })

  it.each<[string, (schema: JSONSchema) => string, string]>([
    ['zod', zod, 'z.xor(['],
    ['valibot', valibot, 'v.union(['],
  ])(
    '%s: a discriminated oneOf with a key-checked union member is no discriminated union',
    (_, generate, expected) => {
      const code = generate({
        discriminator: { propertyName: 'k' },
        oneOf: [
          { anyOf: members, unevaluatedProperties: false },
          { type: 'object', properties: { k: { const: 'b' } } },
        ],
      })
      expect(code.startsWith(expected)).toBe(true)
    },
  )

  it('typebox: reports x-unevaluatedProperties-message', () => {
    expect(
      typebox({
        oneOf: members,
        unevaluatedProperties: false,
        'x-unevaluatedProperties-message': 'no extra keys',
      }),
    ).toContain(',()=>"no extra keys")')
  })

  it('typebox: leaves an unevaluatedProperties schema unread', () => {
    expect(typebox({ oneOf: members, unevaluatedProperties: { type: 'string' } })).not.toContain(
      'Type.Refine(',
    )
  })
})

describe('isEvaluatedKeyInline (#381)', () => {
  it.each<[{ names: string[]; patterns: string[] }, string]>([
    [
      { names: ['a'], patterns: ['^x-'] },
      '["a"].includes(key)||new globalThis.RegExp("^x-").test(key)',
    ],
    [{ names: [], patterns: [] }, 'false'],
  ])('%j -> %s', (evaluated, expected) => {
    expect(isEvaluatedKeyInline(evaluated, 'key')).toBe(expected)
  })
})

describe('effect: keys beside a union with unevaluatedProperties and a default (#387 review)', () => {
  it('keeps the default outside the key check, so the key stays optional', () => {
    const code = effect({
      type: 'object',
      properties: {
        p: {
          oneOf: members,
          properties: { b: { type: 'string' } },
          default: { a: 'x' },
          unevaluatedProperties: false,
        },
      },
    })
    expect(code.endsWith(').pipe(Schema.withDecodingDefault(Effect.succeed({"a":"x"})))})')).toBe(
      true,
    )
  })

  it('isKeyCheckedUnion: unevaluatedProperties: true wraps nothing', () => {
    expect(isKeyCheckedUnion({ oneOf: members, unevaluatedProperties: true })).toBe(false)
    expect(isKeyCheckedUnion({ oneOf: members, unevaluatedProperties: false })).toBe(true)
  })
})

describe('key keywords beside a union (#388)', () => {
  it('arktype: holds the key guard on a wire union', () => {
    expect(
      arktype(
        { anyOf: [{ type: 'integer' }, ...members], unevaluatedProperties: false },
        'X',
        false,
        { paramIn: 'query' },
      ),
    ).toContain(').and(type({"[/^(?!(?:a|d)$)/]":"never"}).or(')
  })

  it('arktype: reads a key value on the wire without coercion', () => {
    const code = arktype(
      {
        anyOf: [{ type: 'integer' }, ...members],
        patternProperties: { '^x': { type: 'integer' } },
        unevaluatedProperties: false,
      },
      'X',
      false,
      { paramIn: 'query' },
    )
    expect(code).toContain('type({"[/^x/]":"number.integer"})')
  })

  it.each<[string, JSONSchema]>([
    [
      'keywords',
      {
        anyOf: [{ type: 'integer' }, ...members],
        properties: { b: { type: 'integer' } },
        required: ['b'],
        unevaluatedProperties: false,
      },
    ],
    [
      'patterns',
      {
        anyOf: [{ type: 'integer' }, ...members],
        patternProperties: { '^x': { type: 'string' } },
        unevaluatedProperties: false,
      },
    ],
  ])('typebox: leaves the %s beside a wire union as they were', (_, schema) => {
    const code = typebox(schema, 'X', false, { paramIn: 'query' })
    expect(code.startsWith('Type.Refine(Type.Union([')).toBe(true)
    expect(code).not.toContain('patternProperties')
  })

  it('typebox: holds pattern values beside the union', () => {
    expect(
      typebox({
        oneOf: members,
        patternProperties: { '^x': { type: 'string' } },
        unevaluatedProperties: false,
      }),
    ).toContain(',Type.Object({},{patternProperties:{"^x":Type.String()}})])')
  })

  it('typebox: holds pattern values when every key is evaluated', () => {
    expect(
      typebox({
        oneOf: [{ type: 'object', additionalProperties: true }, ...members],
        patternProperties: { '^x': { type: 'string' } },
        unevaluatedProperties: false,
      }),
    ).toContain(',Type.Object({},{patternProperties:{"^x":Type.String()}})])')
  })

  it('typebox: checks the keywords beside a union whose members take other values', () => {
    expect(
      typebox({
        anyOf: [{ type: 'string' }, ...members],
        properties: { b: { type: 'number' } },
        required: ['b'],
        unevaluatedProperties: false,
      }),
    ).toContain('Type.Object({b:Type.Number()})')
  })
})

describe('typebox: unevaluatedProperties holding a schema beside a union (#392)', () => {
  it.each<[string, JSONSchema, string]>([
    [
      'puts it on an intersection around the union',
      { oneOf: members, unevaluatedProperties: { type: 'string' } },
      'Type.Intersect([Type.Union([Type.Object({a:Type.Optional(Type.String())}),Type.Object({d:Type.Optional(Type.Number())})])],{unevaluatedProperties:Type.String()})',
    ],
    [
      'holds the patterns beside it in the same intersection',
      {
        anyOf: members,
        patternProperties: { '^x-': { type: 'boolean' } },
        unevaluatedProperties: { type: 'string' },
      },
      'Type.Intersect([Type.Union([Type.Object({a:Type.Optional(Type.String())}),Type.Object({d:Type.Optional(Type.Number())})]),Type.Object({},{patternProperties:{"^x-":Type.Boolean()}})],{unevaluatedProperties:Type.String()})',
    ],
    [
      'leaves an empty schema out',
      { anyOf: members, unevaluatedProperties: {} },
      'Type.Union([Type.Object({a:Type.Optional(Type.String())}),Type.Object({d:Type.Optional(Type.Number())})])',
    ],
  ])('%s', (_, schema, expected) => {
    expect(typebox(schema)).toBe(expected)
  })
})
