import * as z from 'zod'

export const Beside = z.object({
  closed: z
    .intersection(
      z.union([
        z.string(),
        z.number(),
        z.boolean(),
        z.null(),
        z.array(z.any()),
        z.bigint(),
        z.looseObject({ b: z.string() }),
      ]),
      (() => {
        const Schema = z.object({ a: z.string().exactOptional() })
        return z
          .unknown()
          .check((ctx) => {
            const o = ctx.value
            if (typeof o !== 'object' || o === null || globalThis.Array.isArray(o)) return
            for (const [k, v] of globalThis.Object.entries(o)) {
              if (!['b', 'a'].includes(k)) {
                ctx.issues.push({
                  code: 'custom',
                  input: o,
                  path: [k],
                  message: `Unrecognized key: "${k}"`,
                })
              }
            }
          })
          .pipe(Schema)
      })(),
    )
    .exactOptional(),
  either: z.xor([z.string(), z.number()], { error: 'a string or a number' }).exactOptional(),
  any: z.union([z.string(), z.boolean()], { error: 'a string or a boolean' }).exactOptional(),
  both: (() => {
    const Schema = z.string().min(2)
    return z
      .unknown()
      .check((ctx) => {
        const result = Schema.safeParse(ctx.value)
        if (!result.success) {
          for (const issue of result.error.issues) {
            if (issue.code === 'invalid_type') {
              ctx.issues.push({ ...issue, input: issue.input, message: 'two characters or more' })
            } else if (issue.code === 'too_big') {
              ctx.issues.push({ ...issue, input: issue.input, message: 'two characters or more' })
            } else if (issue.code === 'too_small') {
              ctx.issues.push({ ...issue, input: issue.input, message: 'two characters or more' })
            } else if (issue.code === 'invalid_format') {
              ctx.issues.push({ ...issue, input: issue.input, message: 'two characters or more' })
            } else if (issue.code === 'not_multiple_of') {
              ctx.issues.push({ ...issue, input: issue.input, message: 'two characters or more' })
            } else if (issue.code === 'unrecognized_keys') {
              ctx.issues.push({ ...issue, input: issue.input, message: 'two characters or more' })
            } else if (issue.code === 'invalid_union') {
              ctx.issues.push({ ...issue, input: issue.input, message: 'two characters or more' })
            } else if (issue.code === 'invalid_key') {
              ctx.issues.push({ ...issue, input: issue.input, message: 'two characters or more' })
            } else if (issue.code === 'invalid_element') {
              ctx.issues.push({ ...issue, input: issue.input, message: 'two characters or more' })
            } else if (issue.code === 'invalid_value') {
              ctx.issues.push({ ...issue, input: issue.input, message: 'two characters or more' })
            } else if (issue.code === 'custom') {
              ctx.issues.push({ ...issue, input: issue.input, message: 'two characters or more' })
            }
          }
        }
      })
      .pipe(Schema)
  })().exactOptional(),
})

export type Beside = z.infer<typeof Beside>
