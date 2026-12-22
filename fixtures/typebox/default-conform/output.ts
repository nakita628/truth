import { Type, type Static } from 'typebox'

const ModeSchema = Type.Union([
  Type.Literal('coerce'),
  Type.Literal('ignore_malformed'),
  Type.Literal('strict'),
])

const PrecisionSchema = Type.Number()

export const SettingsSchema = Type.Object({
  precision: Type.Optional(Type.Intersect([PrecisionSchema], { default: 7 })),
  mode: Type.Optional(ModeSchema),
  fallbackMode: Type.Optional(Type.Intersect([ModeSchema], { default: 'coerce' })),
  ratio: Type.Optional(Type.Number({ default: 0.5 })),
  count: Type.Optional(Type.Union([Type.Integer(), Type.Null()])),
  attachments: Type.Optional(
    Type.Intersect([Type.Union([Type.Literal('cover'), Type.Boolean()]), Type.String()]),
  ),
})

export type Settings = Static<typeof SettingsSchema>
