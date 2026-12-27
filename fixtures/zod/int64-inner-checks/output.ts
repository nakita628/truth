import * as z from 'zod'

export const OrderSchema = z.object({
  id: z
    .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
    .transform((val) => globalThis.BigInt(val))
    .pipe(z.int64())
    .refine((val) => !z.bigint().max(globalThis.BigInt(2)).safeParse(val).success)
    .exactOptional(),
  size: z
    .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
    .transform((val) => globalThis.BigInt(val))
    .pipe(z.int64())
    .refine(
      (val) =>
        !z.bigint().min(globalThis.BigInt(3)).safeParse(val).success ||
        z.bigint().max(globalThis.BigInt(10)).safeParse(val).success,
    )
    .exactOptional(),
  parent: z
    .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
    .transform((val) => globalThis.BigInt(val))
    .pipe(z.int64())
    .nullable()
    .refine((val) => !z.bigint().multipleOf(globalThis.BigInt(3)).safeParse(val).success)
    .exactOptional(),
  items: z
    .array(
      z
        .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
        .transform((val) => globalThis.BigInt(val))
        .pipe(z.int64()),
    )
    .refine((val) => {
      const Schema = z.bigint().min(globalThis.BigInt(3))
      return val.some((item) => Schema.safeParse(item).success)
    })
    .exactOptional(),
  owner: z
    .looseObject({
      id: z
        .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
        .transform((val) => globalThis.BigInt(val))
        .pipe(z.int64())
        .exactOptional(),
      name: z.string().exactOptional(),
    })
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

export type Order = z.infer<typeof OrderSchema>
