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
    Schema.String.check(
      Schema.makeFilter((input) => globalThis.Array.from(input).length >= 2, {
        expected: 'a string of at least 2 characters',
      }),
    ).annotate({ message: 'bad name' }),
  ),
  code: Schema.optionalKey(
    Schema.String.check(
      Schema.makeFilter((input) => globalThis.Array.from(input).length >= 2, {
        expected: 'a string of at least 2 characters',
      }),
    ),
  ),
})

export type Fallbacks = typeof Fallbacks.Type
