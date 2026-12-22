import { Schema } from 'effect'

export const OpenSchema = Schema.Struct({
  open: Schema.optionalKey(
    Schema.StructWithRest(Schema.Struct({ a: Schema.optionalKey(Schema.String) }), [
      Schema.Record(Schema.String, Schema.Unknown),
    ]),
  ),
  counted: Schema.optionalKey(
    Schema.StructWithRest(Schema.Struct({}), [Schema.Record(Schema.String, Schema.Unknown)]).check(
      Schema.makeFilter((input) => globalThis.Object.keys(input).length >= 2),
    ),
  ),
  merged: Schema.optionalKey(
    Schema.StructWithRest(
      Schema.Struct({
        ...Schema.Struct({ a: Schema.String }).fields,
        ...Schema.Struct({ b: Schema.String }).fields,
      }),
      [Schema.Record(Schema.String, Schema.Unknown)],
    ),
  ),
  cond: Schema.optionalKey(
    Schema.StructWithRest(
      Schema.Struct({ a: Schema.optionalKey(Schema.String), b: Schema.optionalKey(Schema.String) }),
      [Schema.Record(Schema.String, Schema.Unknown)],
    ).check(
      Schema.makeFilter(
        (input) =>
          !Schema.is(Schema.Struct({ a: Schema.Literal('x') }))(input) ||
          Schema.is(
            Schema.Unknown.check(
              Schema.makeFilter(
                (input) =>
                  typeof input !== 'object' ||
                  input === null ||
                  globalThis.Array.isArray(input) ||
                  Schema.is(
                    Schema.StructWithRest(Schema.Struct({}), [
                      Schema.Record(Schema.String, Schema.Unknown),
                    ]).check(
                      Schema.makeFilter((input) =>
                        ['b'].every((key) => globalThis.Object.hasOwn(input, key)),
                      ),
                    ),
                  )(input),
              ),
            ),
          )(input),
      ),
    ),
  ),
})

export type Open = typeof OpenSchema.Type
