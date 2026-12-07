import { describe, expect, it } from 'vite-plus/test'

import { isEvaluatedKeyInline } from '../helper/unevaluated.js'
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
      `if(!(["a","d"].includes(k))){addIssue({message:'Unevaluated property: '+k})}`,
    ],
    ['effect', effect, 'globalThis.Object.keys(input).every((k)=>["a","d"].includes(k))'],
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
