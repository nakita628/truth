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
          .refine(
            (val) =>
              !globalThis.Array.isArray(val) ||
              z
                .array(z.any())
                .refine((val) => {
                  const Schema = z.bigint().min(globalThis.BigInt(3)).max(globalThis.BigInt(3))
                  return val.some((item) => Schema.safeParse(item).success)
                })
                .safeParse(val).success,
          )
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
          .refine(
            (val) =>
              typeof val !== 'object' ||
              val === null ||
              globalThis.Array.isArray(val) ||
              z
                .looseObject({})
                .refine((val) => ['name'].every((key) => globalThis.Object.hasOwn(val, key)))
                .safeParse(val).success,
          )
          .safeParse(val).success,
    )
    .exactOptional(),
})

export type Batch = z.infer<typeof BatchSchema>
