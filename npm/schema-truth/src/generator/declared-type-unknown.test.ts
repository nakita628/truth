import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../parser/index.js'
import { schemaToEffect } from './effect/index.js'
import { schemaToZod } from './zod/index.js'

// `unknown` adds nothing to an intersection, and `typescript/no-redundant-type-constituents`
// reports it there in the generated file (#593).
describe('a declared type holds no `unknown` in an intersection (#593)', () => {
  const schema: JSONSchema = {
    title: 'T',
    type: 'object',
    properties: { a: { allOf: [{ $ref: '#/$defs/Tags' }, { maxItems: 2 }] } },
    $defs: { Tags: { type: 'array', items: { type: 'string' } } },
  }

  it('zod: a keyword-only allOf member is left out of the declared type', () => {
    expect(schemaToZod(schema)).toBe(
      "import * as z from 'zod'\n\ntype _T = {a?: _Tags}\n\ntype _Tags = string[]\n\nconst Tags: z.ZodType<_Tags> = z.array(z.string())\n\nexport const T: z.ZodType<_T> = z.object({a:z.intersection(z.lazy(() => Tags),z.any().refine((val)=>(!globalThis.Array.isArray(val)||z.array(z.any()).max(2).safeParse(val).success))).exactOptional()})\n\nexport type T = z.infer<typeof T>",
    )
  })

  it('effect: the guard of a decoded intersection names the typed members alone', () => {
    const code = schemaToEffect(schema)
    expect(code.slice(code.indexOf('const isAll'), code.indexOf('=>Schema.is(M0)'))).toBe(
      'const isAll=(input:unknown):input is typeof M0.Type',
    )
    expect(code.slice(code.indexOf('type _T'), code.indexOf('\n\ntype _Tags'))).toBe(
      'type _T = {readonly a?: _Tags}',
    )
  })
})
