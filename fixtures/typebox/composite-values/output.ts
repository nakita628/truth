import { Type, type Static } from 'typebox'

export const SettingSchema = Type.Object({
  point: Type.Optional(Type.Unsafe<{ x: 1; y: 2 }>({ const: { x: 1, y: 2 } })),
  pair: Type.Optional(Type.Unsafe<[1, 2]>({ const: [1, 2] })),
  either: Type.Optional(Type.Unsafe<{ a: 1 } | 'off'>({ enum: [{ a: 1 }, 'off'] })),
  other: Type.Optional(Type.Any({ not: Type.Unsafe<{ a: 1 }>({ const: { a: 1 } }) })),
  others: Type.Optional(Type.Any({ not: Type.Unsafe<[1] | 'x'>({ enum: [[1], 'x'] }) })),
})

export type Setting = Static<typeof SettingSchema>
