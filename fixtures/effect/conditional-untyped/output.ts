import { Schema } from 'effect'

export const LimitsSchema = Schema.Struct({
  amount: Schema.optionalKey(
    Schema.Union([Schema.String, Schema.Number]).check(
      Schema.makeFilter(
        (input) =>
          !Schema.is(Schema.String)(input) ||
          Schema.is(
            Schema.Unknown.check(
              Schema.makeFilter(
                (input) =>
                  typeof input !== 'string' ||
                  Schema.is(Schema.String.check(Schema.isPattern(/^[0-9]+$/)))(input),
              ),
            ),
          )(input),
        { message: 'digits only' },
      ),
      Schema.makeFilter(
        (input) =>
          Schema.is(Schema.String)(input) ||
          Schema.is(
            Schema.Unknown.check(
              Schema.makeFilter(
                (input) =>
                  typeof input !== 'number' ||
                  Schema.is(Schema.Number.check(Schema.isGreaterThanOrEqualTo(0)))(input),
              ),
            ),
          )(input),
        { message: 'not below zero' },
      ),
    ),
  ),
  size: Schema.optionalKey(
    Schema.Literals(['s', 'xl', 1, 20]).check(
      Schema.makeFilter(
        (input) =>
          !Schema.is(Schema.Number)(input) ||
          Schema.is(
            Schema.Unknown.check(
              Schema.makeFilter(
                (input) =>
                  typeof input !== 'number' ||
                  Schema.is(Schema.Number.check(Schema.isLessThanOrEqualTo(9)))(input),
              ),
            ),
          )(input),
      ),
    ),
  ),
  note: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter(
        (input) =>
          !Schema.is(Schema.String)(input) ||
          Schema.is(
            Schema.Unknown.check(
              Schema.makeFilter(
                (input) =>
                  typeof input !== 'string' ||
                  Schema.is(Schema.String.check(Schema.isMinCodePoints(2)))(input),
              ),
            ),
          )(input),
      ),
    ),
  ),
  contact: Schema.optionalKey(
    Schema.Union([
      Schema.String,
      Schema.Struct({ phone: Schema.optionalKey(Schema.String) }),
    ]).check(
      Schema.makeFilter(
        (input) =>
          typeof input !== 'object' ||
          input === null ||
          globalThis.Array.isArray(input) ||
          Schema.is(
            Schema.StructWithRest(Schema.Struct({}), [
              Schema.Record(Schema.String, Schema.Unknown),
            ]).check(
              Schema.makeFilter(
                (input) =>
                  !Schema.is(Schema.Record(Schema.String, Schema.Unknown))(input) ||
                  Schema.is(
                    Schema.Struct({
                      phone: Schema.Unknown.check(
                        Schema.makeFilter(
                          (input) =>
                            typeof input !== 'string' ||
                            Schema.is(Schema.String.check(Schema.isMinCodePoints(3)))(input),
                        ),
                      ),
                    }),
                  )(input),
              ),
            ),
          )(input),
      ),
    ),
  ),
})

export type Limits = typeof LimitsSchema.Type
