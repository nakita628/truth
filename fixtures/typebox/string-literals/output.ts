import { Type, type Static } from 'typebox'

export const LabelSchema = Type.Object({
  one: Type.Optional(Type.Literal('it\'s "a"\n\\')),
  mixed: Type.Optional(Type.Union([Type.Literal('it\'s "a"\n\\'), Type.Literal(1)])),
  listed: Type.Optional(Type.Unsafe<['it\'s "a"\n\\'] | 1>({ enum: [['it\'s "a"\n\\'], 1] })),
  constant: Type.Optional(Type.Literal('it\'s "a"\n\\')),
  lines: Type.Optional(Type.Union([Type.Literal('a\nb'), Type.Literal('c')])),
  line: Type.Optional(Type.Literal('a\nb')),
  branded: Type.Optional(Type.String()),
  tagged: Type.Optional(
    Type.Union([
      Type.Object({ 'it\'s "a"\n\\': Type.Literal('a') }),
      Type.Object({ 'it\'s "a"\n\\': Type.Literal('b') }),
    ]),
  ),
})

export type Label = Static<typeof LabelSchema>
