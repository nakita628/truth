import * as z from 'zod'

export const UnionKeysSchema = z.object({
  mixed: z
    .intersection(
      z.union([
        z.string(),
        z.number(),
        z.boolean(),
        z.null(),
        z.array(z.any()),
        z.bigint(),
        z.looseObject({ b: z.number() }),
      ]),
      (() => {
        const Schema = z.union([z.string(), z.object({ a: z.string().exactOptional() })])
        return z.codec(
          z.any().check((ctx) => {
            const o = ctx.value
            if (typeof o !== 'object' || o === null || globalThis.Array.isArray(o)) return
            for (const k of globalThis.Object.keys(o)) {
              if (!['b', 'a'].includes(k)) {
                ctx.issues.push({
                  code: 'unrecognized_keys',
                  keys: [k],
                  input: { ...o },
                  path: [k],
                })
              }
            }
          }),
          Schema,
          { decode: (input) => input, encode: (output) => output },
        )
      })(),
    )
    .exactOptional(),
  patterned: (() => {
    const Schema = z.xor([z.object({ a: z.string() }), z.object({ d: z.number() })])
    return z.codec(
      z.any().check((ctx) => {
        const o = ctx.value
        if (typeof o !== 'object' || o === null || globalThis.Array.isArray(o)) return
        let $re0: globalThis.RegExp | undefined
        for (const [k, v] of globalThis.Object.entries(o)) {
          if (($re0 ??= new globalThis.RegExp('^x')).test(k)) {
            const result = z.string().safeParse(v)
            if (!result.success) {
              for (const issue of result.error.issues) {
                ctx.issues.push({
                  code: 'custom',
                  input: v,
                  path: [k, ...issue.path],
                  message: issue.message,
                })
              }
            }
          }
          if (!(['a', 'd'].includes(k) || ($re0 ??= new globalThis.RegExp('^x')).test(k))) {
            ctx.issues.push({ code: 'unrecognized_keys', keys: [k], input: { ...o }, path: [k] })
          }
        }
      }),
      Schema,
      { decode: (input) => input, encode: (output) => output },
    )
  })().exactOptional(),
})

export type UnionKeys = z.infer<typeof UnionKeysSchema>
