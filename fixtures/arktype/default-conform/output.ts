import { scope } from 'arktype'

const types = scope({
  ModeSchema: "'coerce' | 'ignore_malformed' | 'strict'",
  PrecisionSchema: 'number',
  SettingsSchema: [
    {
      'precision?': 'PrecisionSchema',
      'mode?': 'ModeSchema',
      'fallbackMode?': 'ModeSchema',
      'ratio?': 'number',
      'count?': 'number.integer | null',
      'attachments?': ["'cover' | boolean", '&', 'string'],
    },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
}).export()

export const SettingsSchema = types.SettingsSchema

export type Settings = typeof SettingsSchema.infer
