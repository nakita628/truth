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
    ]).check(
      Schema.makeFilter((input) => Schema.is(Schema.Record(Schema.String, Schema.Unknown))(input)),
    ),
  ),
  required: Schema.optionalKey(
    Schema.StructWithRest(Schema.Struct({ a: Schema.String }), [
      Schema.Record(Schema.String, Schema.Unknown),
    ]).check(
      Schema.makeFilter((input) => Schema.is(Schema.Record(Schema.String, Schema.Unknown))(input)),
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
        Schema.is(Schema.Union([Schema.Number, Schema.Record(Schema.String, Schema.Unknown)]))(
          input,
        ),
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
        Schema.is(Schema.Union([Schema.String, Schema.Record(Schema.String, Schema.Unknown)]))(
          input,
        ),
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
