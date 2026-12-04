import { Type, type Static } from 'typebox'

const Flag = Type.Boolean()

const Text = Type.String()

export const Defaults = Type.Object({
  refBox: Type.Optional(Type.Object({ v: Type.Optional(Text) }, { default: { v: '5' } })),
  kept: Type.Optional(Type.Array(Text, { default: ['kept'] })),
  refList: Type.Optional(Type.Array(Flag, { default: [false] })),
  requiredFlags: Type.Array(Flag),
  box: Type.Optional(Type.Object({ n: Type.Optional(Type.String()) }, { default: { n: '5' } })),
  list: Type.Optional(Type.Array(Type.String(), { default: ['5', '6'] })),
})

export type Defaults = Static<typeof Defaults>
