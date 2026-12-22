import * as z from 'zod'

const TextSchema = z.string()

export const LengthsSchema = z.object({
  max: z.string().max(1).exactOptional(),
  min: z.string().min(2).exactOptional(),
  nonEmpty: z.string().min(1).exactOptional(),
  empty: z.string().max(0).exactOptional(),
  exact: z.string().length(2).exactOptional(),
  messages: z.string().min(2, { error: 'too short' }).max(3, { error: 'too long' }).exactOptional(),
  member: z
    .intersection(
      TextSchema,
      z.any().refine((val) => typeof val !== 'string' || globalThis.Array.from(val).length <= 1),
    )
    .exactOptional(),
})

export type Lengths = z.infer<typeof LengthsSchema>
