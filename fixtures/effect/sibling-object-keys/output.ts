import { Schema } from 'effect'

export const Siblings = Schema.Struct({
  bare: Schema.optionalKey(
    Schema.Union([
      Schema.NullOr(Schema.String),
      Schema.StructWithRest(Schema.Struct({ a: Schema.optionalKey(Schema.String) }), [
        Schema.Record(Schema.String, Schema.Unknown),
      ]),
    ]).check(Schema.makeFilter((input) => Schema.is(Schema.Struct({}))(input))),
  ),
  required: Schema.optionalKey(
    Schema.StructWithRest(
      Schema.Struct({ ...Schema.Struct({ a: Schema.String }).fields, ...Schema.Struct({}).fields }),
      [Schema.Record(Schema.String, Schema.Unknown)],
    ),
  ),
  either: Schema.optionalKey(
    Schema.StructWithRest(Schema.Struct({}), [Schema.Record(Schema.String, Schema.Unknown)])
      .check(Schema.makeFilter((input) => ['kind'].every((key) => Object.hasOwn(input, key))))
      .check(
        Schema.makeFilter((input) =>
          Schema.is(
            Schema.Union([
              Schema.Struct({ a: Schema.String }),
              Schema.Struct({ b: Schema.String }),
            ]),
          )(input),
        ),
      ),
  ),
})

export type Siblings = typeof Siblings.Type
