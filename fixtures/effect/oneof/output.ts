import { Schema } from 'effect'

export const ShapeSchema = Schema.Union([
  Schema.Struct({ kind: Schema.Literal('circle'), radius: Schema.Number }),
  Schema.Struct({ kind: Schema.Literal('rectangle'), width: Schema.Number, height: Schema.Number }),
]).annotate({ message: 'Must be a valid shape' })

export type Shape = typeof ShapeSchema.Type
