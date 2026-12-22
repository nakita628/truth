import * as z from 'zod'

export const ConditionalsSchema = z.object({
  code: z
    .string()
    .refine(
      (val) =>
        !z.string().max(1).safeParse(val).success || z.string().regex(/^x$/).safeParse(val).success,
    )
    .exactOptional(),
  level: z
    .int()
    .refine(
      (val) =>
        !z.int().min(10).safeParse(val).success || z.int().multipleOf(5).safeParse(val).success,
    )
    .refine(
      (val) => z.int().min(10).safeParse(val).success || z.int().max(3).safeParse(val).success,
    )
    .exactOptional(),
  tags: z
    .array(z.number())
    .refine(
      (val) =>
        !z.array(z.any()).max(1).safeParse(val).success ||
        z.array(z.any()).min(1).safeParse(val).success,
    )
    .exactOptional(),
})

export type Conditionals = z.infer<typeof ConditionalsSchema>
