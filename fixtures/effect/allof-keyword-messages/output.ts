import { Schema } from 'effect'

export const MessagedSchema = Schema.Struct({
  n: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter(
        (input) => (typeof input !== 'number' && typeof input !== 'bigint') || input >= 5,
        { message: 'low' },
      ),
      Schema.makeFilter(
        (input) => (typeof input !== 'number' && typeof input !== 'bigint') || input <= 9,
        { message: 'high' },
      ),
    ),
  ),
  s: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter(
        (input) =>
          (typeof input !== 'string' || globalThis.Array.from(input).length >= 3) &&
          (typeof input !== 'string' || new globalThis.RegExp('^a').test(input)),
        { message: 'bad' },
      ),
    ),
  ),
})

export type Messaged = typeof MessagedSchema.Type
