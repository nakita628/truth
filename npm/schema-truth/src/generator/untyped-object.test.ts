import { describe, expect, it } from 'vite-plus/test'

import { arktype } from './arktype/arktype.js'
import { effect } from './effect/effect.js'
import { typebox } from './typebox/typebox.js'
import { valibot } from './valibot/valibot.js'
import { zod } from './zod/zod.js'

// Keywords that read an object's keys, with no `type`, hold only when the value is an
// object; they compiled to "any value" before (#170).
describe('an untyped node of object keywords is an object check (#170)', () => {
  it.each([
    ['zod', zod, "typeof val!=='object'||val===null||globalThis.Array.isArray(val)||"],
    [
      'valibot',
      valibot,
      "typeof input!=='object'||input===null||globalThis.Array.isArray(input)||",
    ],
    ['effect', effect, "typeof input!=='object'||input===null||globalThis.Array.isArray(input)||"],
    [
      'arktype',
      arktype,
      "typeof data !== 'object' || data === null || globalThis.Array.isArray(data) ||",
    ],
    [
      'typebox',
      typebox,
      'Type.String(),Type.Number(),Type.Boolean(),Type.Null(),Type.Array(Type.Unknown())])',
    ],
  ] as const)('%s', (_, generate, expected) => {
    expect(generate({ required: ['b'] })).toContain(expected)
  })

  it('typebox: an open object with no properties keeps its key keywords', () => {
    expect(typebox({ type: 'object', additionalProperties: true, minProperties: 2 })).toBe(
      'Type.Object({},{minProperties:2})',
    )
  })

  it('typebox: keeps the meta of the node and a $ref under it, typed any', () => {
    const code = typebox(
      { description: 'd', minProperties: 1, dependentSchemas: { a: { $ref: '#/$defs/X' } } },
      'Schema',
    )
    expect(code.startsWith('Type.Unsafe<any>(Type.Union([')).toBe(true)
    expect(code).toContain('description:"d"')
    expect(code).not.toContain('"$ref"')
  })

  it.each([
    ['zod', zod, '.success,{error:"boom"})'],
    ['valibot', valibot, '.success,"boom"))'],
    ['effect', effect, '(input),{message:"boom"}))'],
    ['arktype', arktype, '|| ctx.mustBe("boom"))'],
  ] as const)('%s: reports the node message on the object check', (_, generate, expected) => {
    expect(generate({ required: ['b'], 'x-error-message': 'boom' }).endsWith(expected)).toBe(true)
  })

  it.each([
    ['zod', zod, 'z.any()'],
    ['valibot', valibot, 'v.any()'],
    ['effect', effect, 'Schema.Unknown'],
    ['arktype', arktype, '"unknown"'],
  ] as const)(
    '%s: leaves a bare additionalProperties: false member as it was',
    (_, generate, expected) => {
      expect(generate({ additionalProperties: false })).toBe(expected)
    },
  )
})

describe('Effect: an allOf with an open object member (#170 review)', () => {
  it('merges the fields and keeps the object open', () => {
    expect(
      effect({
        allOf: [
          { type: 'object', properties: { a: { type: 'string' } }, required: ['a'] },
          {
            type: 'object',
            properties: { b: { type: 'string' } },
            required: ['b'],
            additionalProperties: true,
          },
        ],
      }),
    ).toBe(
      'Schema.StructWithRest(Schema.Struct({...Schema.Struct({a:Schema.String}).fields,...Schema.Struct({b:Schema.String}).fields}),[Schema.Record(Schema.String,Schema.Unknown)])',
    )
  })
})

describe('the untyped object check, second review of #170', () => {
  it('zod: keeps the node wrappers out of the inner object', () => {
    const code = zod({ required: ['b'], 'x-catch': {} })
    expect(code.split('.catch(')).toHaveLength(2)
  })

  it.each([
    ['zod', zod, 'strictObject'],
    ['valibot', valibot, 'strictObject'],
    ['arktype', arktype, '"+":"reject"'],
  ] as const)(
    '%s: leaves additionalProperties out of the object a key keyword checks',
    (_, generate, closed) => {
      expect(generate({ required: ['x'], additionalProperties: false })).not.toContain(closed)
    },
  )

  it('typebox: reports the node message on the union', () => {
    expect(typebox({ required: ['b'], 'x-error-message': 'boom' })).toContain('errorMessage:"boom"')
  })

  it('effect: merges an open member that carries an annotation', () => {
    const code = effect({
      allOf: [
        { type: 'object', properties: { a: { type: 'string' } } },
        {
          type: 'object',
          description: 'x',
          properties: { b: { type: 'string' } },
          additionalProperties: true,
        },
      ],
    })
    expect(code.startsWith('Schema.StructWithRest(Schema.Struct({...')).toBe(true)
  })
})
