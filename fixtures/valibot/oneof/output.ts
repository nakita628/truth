import * as v from 'valibot'

export const ShapeSchema = v.variant(
  'kind',
  [
    v.object({ kind: v.literal('circle'), radius: v.number() }),
    v.object({ kind: v.literal('rectangle'), width: v.number(), height: v.number() }),
  ],
  'Must be a valid shape',
)

export type Shape = v.InferOutput<typeof ShapeSchema>
