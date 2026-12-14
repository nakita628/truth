import { Schema } from 'effect'

export const Fallbacks = Schema.Struct({
  tags: Schema.optionalKey(
    Schema.Array(Schema.String).check(
      Schema.isMinLength(1, { message: 'bad tags' }),
      Schema.isMaxLength(2, { message: 'too many tags' }),
      Schema.isUnique({ message: 'bad tags' }),
    ),
  ),
  name: Schema.optionalKey(
    Schema.String.check(Schema.isMinCodePoints(2)).annotate({ message: 'bad name' }),
  ),
  code: Schema.optionalKey(Schema.String.check(Schema.isMinCodePoints(2))),
})

export type Fallbacks = typeof Fallbacks.Type
