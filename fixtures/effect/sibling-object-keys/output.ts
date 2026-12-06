import { Schema } from 'effect'

export const Siblings = Schema.Struct({
  bare: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter((input) =>
        Schema.is(
          Schema.toEncoded(
            Schema.Union([
              Schema.String,
              Schema.Number,
              Schema.Boolean,
              Schema.Null,
              Schema.Array(Schema.Unknown),
              Schema.StructWithRest(Schema.Struct({ a: Schema.optionalKey(Schema.String) }), [
                Schema.Record(Schema.String, Schema.Unknown),
              ]),
            ]),
          ),
        )(input),
      ),
    ).pipe(Schema.decodeTo(Schema.Struct({}))),
  ),
  required: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter((input) =>
        Schema.is(
          Schema.toEncoded(
            Schema.StructWithRest(Schema.Struct({ a: Schema.String }), [
              Schema.Record(Schema.String, Schema.Unknown),
            ]),
          ),
        )(input),
      ),
    ).pipe(Schema.decodeTo(Schema.Struct({}))),
  ),
  numberOrObject: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter((input) =>
        Schema.is(
          Schema.toEncoded(
            Schema.Union([
              Schema.String,
              Schema.Number,
              Schema.Boolean,
              Schema.Null,
              Schema.Array(Schema.Unknown),
              Schema.StructWithRest(Schema.Struct({ a: Schema.optionalKey(Schema.String) }), [
                Schema.Record(Schema.String, Schema.Unknown),
              ]),
            ]),
          ),
        )(input),
      ),
    ).pipe(Schema.decodeTo(Schema.Union([Schema.Number, Schema.Struct({})]))),
  ),
  stringOrObject: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter((input) =>
        Schema.is(
          Schema.toEncoded(
            Schema.Union([
              Schema.String,
              Schema.Number,
              Schema.Boolean,
              Schema.Null,
              Schema.Array(Schema.Unknown),
              Schema.StructWithRest(Schema.Struct({ a: Schema.optionalKey(Schema.String) }), [
                Schema.Record(Schema.String, Schema.Unknown),
              ]),
            ]),
          ),
        )(input),
      ),
    ).pipe(Schema.decodeTo(Schema.Union([Schema.String, Schema.Struct({})]))),
  ),
  either: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter((input) =>
        Schema.is(
          Schema.toEncoded(
            Schema.StructWithRest(Schema.Struct({}), [
              Schema.Record(Schema.String, Schema.Unknown),
            ]).check(
              Schema.makeFilter((input) => ['kind'].every((key) => Object.hasOwn(input, key))),
            ),
          ),
        )(input),
      ),
    ).pipe(
      Schema.decodeTo(
        Schema.Union([Schema.Struct({ a: Schema.String }), Schema.Struct({ b: Schema.String })]),
      ),
    ),
  ),
})

export type Siblings = typeof Siblings.Type
