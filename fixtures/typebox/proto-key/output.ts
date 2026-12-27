import { Type, type Static } from 'typebox'

export const ProtoSchema = Type.Object({
  ['__proto__']: Type.Object({ a: Type.String() }),
  opts: Type.Optional(
    Type.Record(Type.String(), Type.Any(), { default: { ['__proto__']: { x: 1 } } }),
  ),
})

export type Proto = Static<typeof ProtoSchema>
