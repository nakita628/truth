import * as v from 'valibot'

const ModeSchema = v.picklist(['coerce', 'ignore_malformed', 'strict'])

const PrecisionSchema = v.number()

export const SettingsSchema = v.object({
  precision: v.optional(PrecisionSchema, 7),
  mode: v.exactOptional(ModeSchema),
  fallbackMode: v.optional(ModeSchema, 'coerce'),
  ratio: v.optional(v.number(), 0.5),
  count: v.exactOptional(v.nullable(v.pipe(v.number(), v.integer()))),
  attachments: v.exactOptional(
    v.intersect([v.union([v.literal('cover'), v.boolean()]), v.string()]),
  ),
})

export type Settings = v.InferOutput<typeof SettingsSchema>
