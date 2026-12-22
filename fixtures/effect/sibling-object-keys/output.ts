import { Schema } from 'effect'

export const SiblingsSchema = Schema.Struct({
  bare: Schema.optionalKey(
    Schema.Union([
      Schema.String,
      Schema.Number,
      Schema.Boolean,
      Schema.Null,
      Schema.Array(Schema.Unknown),
      Schema.BigInt,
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
  numberOrObject: Schema.optionalKey(
    Schema.Union([
      Schema.String,
      Schema.Number,
      Schema.Boolean,
      Schema.Null,
      Schema.Array(Schema.Unknown),
      Schema.BigInt,
      Schema.StructWithRest(Schema.Struct({ a: Schema.optionalKey(Schema.String) }), [
        Schema.Record(Schema.String, Schema.Unknown),
      ]),
    ]).check(
      Schema.makeFilter((input) =>
        Schema.is(Schema.Union([Schema.Number, Schema.Struct({})]))(input),
      ),
    ),
  ),
  stringOrObject: Schema.optionalKey(
    Schema.Union([
      Schema.String,
      Schema.Number,
      Schema.Boolean,
      Schema.Null,
      Schema.Array(Schema.Unknown),
      Schema.BigInt,
      Schema.StructWithRest(Schema.Struct({ a: Schema.optionalKey(Schema.String) }), [
        Schema.Record(Schema.String, Schema.Unknown),
      ]),
    ]).check(
      Schema.makeFilter((input) =>
        Schema.is(Schema.Union([Schema.String, Schema.Struct({})]))(input),
      ),
    ),
  ),
  either: Schema.optionalKey(
    Schema.StructWithRest(Schema.Struct({}), [Schema.Record(Schema.String, Schema.Unknown)])
      .check(
        Schema.makeFilter((input) => ['kind'].every((key) => globalThis.Object.hasOwn(input, key))),
      )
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

export type Siblings = typeof SiblingsSchema.Type
