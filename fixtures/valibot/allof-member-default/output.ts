import * as v from 'valibot'

export const Settings = v.object({
  retries: v.pipe(
    v.optional(v.pipe(v.number(), v.integer(), v.minValue(0)), 3),
    v.description('How many times a request is retried'),
  ),
  mode: v.exactOptional(v.picklist(['strict', 'lenient'])),
  label: v.pipe(v.optional(v.string(), 'none'), v.brand('Label')),
})

export type SettingsOutput = v.InferOutput<typeof Settings>
