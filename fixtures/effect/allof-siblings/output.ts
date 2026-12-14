import { Effect, Schema } from 'effect'

export const Beside = Schema.Struct({
  union: Schema.optionalKey(
    Schema.Union([Schema.Number.check(Schema.isInt()), Schema.String]).check(
      Schema.makeFilter((input) =>
        Schema.is(
          Schema.Unknown.check(
            Schema.makeFilter(
              (input) => (typeof input !== 'number' && typeof input !== 'bigint') || input >= 5,
            ),
          ),
        )(input),
      ),
    ),
  ),
  filled: Schema.Union([Schema.Number.check(Schema.isInt()), Schema.String]).pipe(
    Schema.withDecodingDefault(Effect.succeed(1)),
  ),
  text: Schema.optionalKey(
    Schema.String.check(
      Schema.makeFilter((input) => globalThis.Array.from(input).length >= 1, {
        expected: 'a string of at least 1 character',
      }),
    ),
  ),
  list: Schema.optionalKey(
    Schema.Array(Schema.Number.check(Schema.isInt())).check(
      Schema.makeFilter((input) =>
        Schema.is(
          Schema.Unknown.check(
            Schema.makeFilter(
              (input) =>
                !globalThis.Array.isArray(input) ||
                Schema.is(Schema.Array(Schema.Unknown).check(Schema.isMinLength(1)))(input),
            ),
          ),
        )(input),
      ),
    ),
  ),
})

export type Beside = typeof Beside.Type
