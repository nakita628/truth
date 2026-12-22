import * as z from 'zod'

const BaseSchema = z.object({ meta: z.string().exactOptional() })

export const BucketSchema = (() => {
  const Schema = z.intersection(BaseSchema, z.object({ doc_count: z.int() }))
  return z
    .unknown()
    .check((ctx) => {
      const o = ctx.value
      if (typeof o !== 'object' || o === null || globalThis.Array.isArray(o)) return
      for (const [k, v] of globalThis.Object.entries(o)) {
        if (!['meta', 'doc_count'].includes(k)) {
          const result = BaseSchema.safeParse(v)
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
      }
    })
    .pipe(Schema)
})()

export type Bucket = z.infer<typeof BucketSchema>
