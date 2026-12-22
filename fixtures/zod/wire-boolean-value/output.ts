import * as z from 'zod'

export const FlagsSchema = z.object({
  read: z.boolean().exactOptional(),
  text: z.stringbool().exactOptional(),
  either: z
    .union([
      z.boolean(),
      z.preprocess(
        (val) =>
          typeof val === 'string' && /^-?(?:0|[1-9]\d*)$/.test(val) ? globalThis.Number(val) : val,
        z.literal(1),
      ),
    ])
    .exactOptional(),
})

export type Flags = z.infer<typeof FlagsSchema>
