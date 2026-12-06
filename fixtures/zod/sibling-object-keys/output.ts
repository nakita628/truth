import * as z from 'zod'

export const Siblings = z.object({
  bare: z
    .any()
    .refine(
      (input) =>
        z
          .union([
            z.string(),
            z.number(),
            z.boolean(),
            z.null(),
            z.array(z.any()),
            z.bigint(),
            z.looseObject({ a: z.string().exactOptional() }),
          ])
          .safeParse(input).success,
    )
    .pipe(z.object({}))
    .exactOptional(),
  required: z.intersection(z.looseObject({ a: z.string() }), z.object({})).exactOptional(),
  numberOrObject: z
    .any()
    .refine(
      (input) =>
        z
          .union([
            z.string(),
            z.number(),
            z.boolean(),
            z.null(),
            z.array(z.any()),
            z.bigint(),
            z.looseObject({ a: z.string().exactOptional() }),
          ])
          .safeParse(input).success,
    )
    .pipe(z.union([z.number(), z.object({})]))
    .exactOptional(),
  stringOrObject: z
    .any()
    .refine(
      (input) =>
        z
          .union([
            z.string(),
            z.number(),
            z.boolean(),
            z.null(),
            z.array(z.any()),
            z.bigint(),
            z.looseObject({ a: z.string().exactOptional() }),
          ])
          .safeParse(input).success,
    )
    .pipe(z.union([z.string(), z.object({})]))
    .exactOptional(),
  either: z
    .intersection(
      z.looseObject({}).refine((val) => ['kind'].every((key) => Object.hasOwn(val, key))),
      z.xor([z.object({ a: z.string() }), z.object({ b: z.string() })]),
    )
    .exactOptional(),
})

export type Siblings = z.infer<typeof Siblings>
