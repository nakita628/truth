import * as z from 'zod'

const ModeSchema = z.enum(['coerce', 'ignore_malformed', 'strict'])

const PrecisionSchema = z.number()

export const SettingsSchema = z.object({
  precision: PrecisionSchema.default(7).exactOptional(),
  mode: ModeSchema.exactOptional(),
  fallbackMode: ModeSchema.default('coerce').exactOptional(),
  ratio: z.number().default(0.5).exactOptional(),
  count: z.int().nullable().exactOptional(),
  attachments: z.intersection(z.xor([z.literal('cover'), z.boolean()]), z.string()).exactOptional(),
})

export type Settings = z.infer<typeof SettingsSchema>
