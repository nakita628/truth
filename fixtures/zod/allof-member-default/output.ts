import * as z from 'zod'

export const SettingsSchema = z.object({
  retries: z
    .int()
    .min(0)
    .default(3)
    .meta({ description: 'How many times a request is retried' })
    .exactOptional(),
  mode: z.enum(['strict', 'lenient']).exactOptional(),
  label: z.string().default('none').brand<'Label'>().exactOptional(),
})

export type Settings = z.infer<typeof SettingsSchema>
