import * as z from 'zod'

const ShortSchema = z.string().max(2)

export const ParcelSchema = z.object({
  code: z
    .string()
    .min(1)
    .nullable()
    .refine(
      (val) =>
        !ShortSchema.safeParse(val).success ||
        z
          .any()
          .refine((val) => typeof val !== 'string' || z.string().regex(/^x/).safeParse(val).success)
          .safeParse(val).success,
    )
    .exactOptional(),
  size: z
    .enum(["child's", 'xs', 's', 'large'])
    .refine(
      (val) => !ShortSchema.safeParse(val).success || z.string().regex(/^x/).safeParse(val).success,
    )
    .exactOptional(),
})

export type Parcel = z.infer<typeof ParcelSchema>
