import { Schema, SchemaTransformation } from 'effect'

export const ExclusionsSchema = Schema.Struct({
  code: Schema.optionalKey(
    Schema.Union([Schema.String, Schema.Number]).check(
      Schema.makeFilter((input: unknown) => input !== 'root'),
    ),
  ),
  name: Schema.optionalKey(
    Schema.String.check(Schema.isMinCodePoints(2)).check(
      Schema.makeFilter((input) => !Schema.is(Schema.String.check(Schema.isPattern(/^x/)))(input)),
    ),
  ),
  pet: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter(
        (input) =>
          !Schema.is(
            Schema.StructWithRest(Schema.Struct({}), [
              Schema.Record(Schema.String, Schema.Unknown),
            ]).check(
              Schema.makeFilter((input) =>
                ['moo'].every((key) => globalThis.Object.hasOwn(input, key)),
              ),
            ),
          )(input),
        { message: 'a cow is no pet' },
      ),
    ).pipe(
      Schema.decodeTo(
        Schema.Union([
          Schema.Struct({ meow: Schema.String }),
          Schema.Struct({ bark: Schema.String }),
        ]),
      ),
    ),
  ),
  id: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter((input) => ![0, false].some((item) => item === input)),
    ).pipe(
      Schema.decodeTo(
        Schema.Union([
          Schema.Union([
            Schema.BigInt,
            Schema.Number.check(Schema.isInt()),
            Schema.String.check(Schema.isPattern(/^-?\d+$/)),
          ])
            .pipe(
              Schema.decodeTo(
                Schema.BigInt,
                SchemaTransformation.transform({
                  decode: (input) => globalThis.BigInt(input),
                  encode: (output) => output,
                }),
              ),
            )
            .check(
              Schema.isBetweenBigInt({
                minimum: -9223372036854775808n,
                maximum: 9223372036854775807n,
              }),
            ),
          Schema.Boolean,
        ]),
      ),
    ),
  ),
})

export type Exclusions = typeof ExclusionsSchema.Type
