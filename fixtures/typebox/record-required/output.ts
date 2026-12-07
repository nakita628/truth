import { Type, type Static } from 'typebox'

export const Labels = Type.Intersect([
  Type.Record(Type.String(), Type.String(), { required: ['name'] }),
  Type.Object({ name: Type.Unknown() }),
])

export type Labels = Static<typeof Labels>
