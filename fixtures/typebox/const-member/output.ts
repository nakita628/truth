import { Type, type Static } from 'typebox'

const IdSchema = Type.Integer()

const ModeSchema = Type.Union([Type.Literal('draft'), Type.Literal('publish')])

const NoteSchema = Type.Union([Type.String(), Type.Null()])

export const CommandSchema = Type.Object({
  either: Type.Optional(
    Type.Union([
      Type.Object({ mode: Type.Intersect([ModeSchema, Type.Literal('draft')]) }),
      Type.Object({
        mode: Type.Intersect([ModeSchema, Type.Literal('publish')]),
        title: Type.String(),
      }),
    ]),
  ),
  mode: Type.Optional(Type.Intersect([ModeSchema, Type.Literal('draft')])),
  id: Type.Optional(Type.Intersect([IdSchema, Type.Literal(5)])),
  none: Type.Optional(Type.Intersect([NoteSchema, Type.Null()])),
})

export type Command = Static<typeof CommandSchema>
