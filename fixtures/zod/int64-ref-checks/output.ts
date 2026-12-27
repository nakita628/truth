import * as z from 'zod'

const OrderIdSchema = z
  .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
  .transform((val) => globalThis.BigInt(val))
  .pipe(z.int64())

export const BatchSchema = z.object({
  ids: z
    .array(OrderIdSchema)
    .refine((val) => {
      const Schema = z.bigint().min(globalThis.BigInt(3)).max(globalThis.BigInt(3))
      return val.some((item) => Schema.safeParse(item).success)
    })
    .exactOptional(),
  others: z
    .array(OrderIdSchema)
    .refine(
      (val) =>
        !z
          .any()
          .check((ctx) => {
            const val = ctx.value
            if (!globalThis.Array.isArray(val)) return
            const result = z
              .array(z.any())
              .refine((val) => {
                const Schema = z.bigint().min(globalThis.BigInt(3)).max(globalThis.BigInt(3))
                return val.some((item) => Schema.safeParse(item).success)
              })
              .safeParse(val)
            if (!result.success) {
              for (const issue of result.error.issues) {
                ctx.issues.push({ ...issue, input: ctx.value, continue: true })
              }
            }
          })
          .safeParse(val).success,
    )
    .exactOptional(),
  owner: z
    .looseObject({ id: OrderIdSchema.exactOptional(), name: z.string().exactOptional() })
    .refine(
      (val) =>
        !z
          .object({ id: z.bigint().min(globalThis.BigInt(3)).max(globalThis.BigInt(3)) })
          .safeParse(val).success ||
        z
          .any()
          .check((ctx) => {
            const val = ctx.value
            if (typeof val !== 'object' || val === null || globalThis.Array.isArray(val)) return
            const result = z
              .looseObject({})
              .refine((val) => ['name'].every((key) => globalThis.Object.hasOwn(val, key)))
              .safeParse(val)
            if (!result.success) {
              for (const issue of result.error.issues) {
                ctx.issues.push({ ...issue, input: ctx.value, continue: true })
              }
            }
          })
          .safeParse(val).success,
    )
    .exactOptional(),
})

export type Batch = z.infer<typeof BatchSchema>
