import * as z from 'zod'

export const LimitsSchema = z.object({
  amount: z
    .intersection(
      z.union([z.string(), z.number()]),
      z
        .any()
        .refine(
          (val) =>
            !z.string().safeParse(val).success ||
            z
              .any()
              .refine(
                (val) =>
                  typeof val !== 'string' ||
                  z
                    .string()
                    .regex(/^[0-9]+$/)
                    .safeParse(val).success,
              )
              .safeParse(val).success,
          { error: 'digits only' },
        )
        .refine(
          (val) =>
            z.string().safeParse(val).success ||
            z
              .any()
              .refine((val) => typeof val !== 'number' || z.number().min(0).safeParse(val).success)
              .safeParse(val).success,
          { error: 'not below zero' },
        ),
    )
    .exactOptional(),
  size: z
    .union([z.literal('s'), z.literal('xl'), z.literal(1), z.literal(20)])
    .refine(
      (val) =>
        !z.number().safeParse(val).success ||
        z
          .any()
          .refine((val) => typeof val !== 'number' || z.number().max(9).safeParse(val).success)
          .safeParse(val).success,
    )
    .exactOptional(),
  note: z
    .any()
    .refine(
      (val) =>
        !z.string().safeParse(val).success ||
        z
          .any()
          .refine((val) => typeof val !== 'string' || z.string().min(2).safeParse(val).success)
          .safeParse(val).success,
    )
    .exactOptional(),
  contact: z
    .intersection(
      z.union([z.string(), z.object({ phone: z.string().exactOptional() })]),
      z.any().refine(
        (val) =>
          typeof val !== 'object' ||
          val === null ||
          globalThis.Array.isArray(val) ||
          z
            .looseObject({})
            .refine(
              (val) =>
                !z.object({}).safeParse(val).success ||
                z
                  .object({
                    phone: z
                      .any()
                      .refine(
                        (val) =>
                          typeof val !== 'string' || z.string().min(3).safeParse(val).success,
                      ),
                  })
                  .safeParse(val).success,
            )
            .safeParse(val).success,
      ),
    )
    .exactOptional(),
})

export type Limits = z.infer<typeof LimitsSchema>
