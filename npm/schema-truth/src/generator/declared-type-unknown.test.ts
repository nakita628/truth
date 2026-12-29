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

  it('zod: a keyword-only allOf member is read beside the definition it names', () => {
    expect(schemaToZod(schema)).toBe(
      "import * as z from 'zod'\n\nconst TagsSchema = z.array(z.string())\n\nexport const TSchema = z.object({a:z.intersection(TagsSchema,z.any().check((ctx)=>{const val=ctx.value;if(!globalThis.Array.isArray(val))return;const result=z.array(z.any()).max(2).safeParse(val);if(!result.success){for(const issue of result.error.issues){ctx.issues.push({...issue,input:ctx.value,continue:true})}}}) as z.ZodType<unknown>).exactOptional()})\n\nexport type T = z.infer<typeof TSchema>",
    )
  })

  it('effect: the guard of a decoded intersection names the typed members alone', () => {
    const code = schemaToEffect(schema)
    expect(code.slice(code.indexOf('const isAll'), code.indexOf('=>Schema.is(M0)'))).toBe(
      'const isAll=(input:unknown):input is typeof M0.Type',
    )
    expect(code.slice(code.indexOf('type _T'), code.indexOf('\n\ntype _Tags'))).toBe('')
  })
})
