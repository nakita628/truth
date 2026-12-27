import * as z from 'zod'

export const ExclusionsSchema = z.object({
  code: z
    .union([z.string(), z.number()])
    .refine((val: unknown) => val !== 'root')
    .exactOptional(),
  name: z
    .string()
    .min(2)
    .refine((val) => !z.string().regex(/^x/).safeParse(val).success)
    .exactOptional(),
  pet: z
    .unknown()
    .refine(
      (val) =>
        !z
          .looseObject({})
          .refine((val) => ['moo'].every((key) => globalThis.Object.hasOwn(val, key)))
          .safeParse(val).success,
      { error: 'a cow is no pet' },
    )
    .pipe(z.xor([z.object({ meow: z.string() }), z.object({ bark: z.string() })]))
    .exactOptional(),
  id: z
    .unknown()
    .refine((val) => ![0, false].some((item) => item === val))
    .pipe(
      z.union([
        z
          .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
          .transform((val) => globalThis.BigInt(val))
          .pipe(z.int64()),
        z.boolean(),
      ]),
    )
    .exactOptional(),
})

export type Exclusions = z.infer<typeof ExclusionsSchema>
