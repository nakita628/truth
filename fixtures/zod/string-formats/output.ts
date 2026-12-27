import * as z from 'zod'

export const FormatsSchema = z.object({
  id: z
    .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
    .transform((val) => globalThis.BigInt(val))
    .pipe(z.int64().min(0n))
    .exactOptional(),
  size: z
    .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
    .transform((val) => globalThis.BigInt(val))
    .pipe(z.uint64())
    .exactOptional(),
  kind: z
    .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
    .transform((val) => globalThis.BigInt(val))
    .pipe(z.union([z.literal(1n), z.literal(2n)]))
    .exactOptional(),
  at: z.iso.datetime({ offset: true }).exactOptional(),
  time: z
    .string()
    .regex(/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)?$/)
    .exactOptional(),
  guid: z.guid().exactOptional(),
  site: z.httpUrl().exactOptional(),
  card: z.creditCard().exactOptional(),
  iban: z.iban().exactOptional(),
  currency: z.currencyCode().exactOptional(),
  slug: z.string().trim().exactOptional(),
  email: z.string().trim().pipe(z.email()).exactOptional(),
})

export type Formats = z.infer<typeof FormatsSchema>
