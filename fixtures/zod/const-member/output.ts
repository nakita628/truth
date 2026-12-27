import * as z from 'zod'

const IdSchema = z
  .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
  .transform((val) => globalThis.BigInt(val))
  .pipe(z.int64())

const ModeSchema = z.enum(['draft', 'publish'])

const NoteSchema = z.string().nullable()

export const CommandSchema = z.object({
  either: z
    .xor([
      z.object({ mode: z.intersection(ModeSchema, z.literal('draft')) }),
      z.object({ mode: z.intersection(ModeSchema, z.literal('publish')), title: z.string() }),
    ])
    .exactOptional(),
  mode: z.intersection(ModeSchema, z.literal('draft')).exactOptional(),
  id: z
    .union([z.bigint(), z.number().int(), z.string().regex(/^-?\d+$/)])
    .transform((val) => globalThis.BigInt(val))
    .pipe(z.literal(5n))
    .exactOptional(),
  none: z.intersection(NoteSchema, z.literal(null)).exactOptional(),
})

export type Command = z.infer<typeof CommandSchema>
