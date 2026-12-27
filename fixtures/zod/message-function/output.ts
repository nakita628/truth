import * as z from 'zod'

export const FormSchema = z.object({
  required: z
    .object({
      name: z.string({
        error: (issue) =>
          issue.input === undefined ? ((issue) => `Got ${issue.code}`)(issue) : undefined,
      }),
    })
    .exactOptional(),
  typed: z
    .object({
      name: z.string({
        error: (issue) =>
          issue.input === undefined ? 'needed' : ((issue) => `Got ${issue.code}`)(issue),
      }),
    })
    .exactOptional(),
  closed: z
    .strictObject(
      { a: z.string().exactOptional() },
      {
        error: (issue) =>
          issue.code === 'unrecognized_keys'
            ? ((issue) => `Got ${issue.code}`)(issue)
            : ((issue) => `Got ${issue.code}`)(issue),
      },
    )
    .exactOptional(),
  unevaluated: (() => {
    const Schema = z.object({ a: z.string().exactOptional() })
    return z
      .unknown()
      .check((ctx) => {
        const o = ctx.value
        if (typeof o !== 'object' || o === null || globalThis.Array.isArray(o)) return
        for (const k of globalThis.Object.keys(o)) {
          if (!['a'].includes(k)) {
            const issue = { code: 'custom' as const, input: o, path: [k] }
            ctx.issues.push({ ...issue, message: ((issue) => `Got ${issue.code}`)(issue) })
          }
        }
      })
      .pipe(Schema)
  })().exactOptional(),
  rest: (() => {
    const Schema = z.object({ a: z.string().exactOptional() })
    return z
      .unknown()
      .check((ctx) => {
        const o = ctx.value
        if (typeof o !== 'object' || o === null || globalThis.Array.isArray(o)) return
        for (const [k, v] of globalThis.Object.entries(o)) {
          if (!['a'].includes(k)) {
            const result = z.number().safeParse(v)
            if (!result.success) {
              for (const { path } of result.error.issues) {
                const issue = { code: 'custom' as const, input: v, path: [k, ...path] }
                ctx.issues.push({ ...issue, message: ((issue) => `Got ${issue.code}`)(issue) })
              }
            }
          }
        }
      })
      .pipe(Schema)
  })().exactOptional(),
  patterns: z
    .intersection(
      z.union([
        z.string(),
        z.number(),
        z.boolean(),
        z.null(),
        z.array(z.any()),
        z.bigint(),
        z
          .looseObject({})
          .refine(
            (val) =>
              (($re0: globalThis.RegExp | undefined) =>
                globalThis.Object.entries(val).every(
                  ([key, value]) =>
                    !($re0 ??= new globalThis.RegExp('^n')).test(key) ||
                    z.number().safeParse(value).success,
                ))(undefined),
            { error: (issue) => `Got ${issue.code}` },
          ),
      ]),
      z.object({ a: z.string().exactOptional() }),
    )
    .exactOptional(),
})

export type Form = z.infer<typeof FormSchema>
