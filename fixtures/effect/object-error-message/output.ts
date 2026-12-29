import { Schema } from 'effect'

export const RequestSchema = Schema.Struct({
  plain: Schema.optionalKey(
    Schema.Struct({ a: Schema.optionalKey(Schema.String) }).annotate({ message: 'bad' }),
  ),
  open: Schema.optionalKey(
    Schema.Record(Schema.String, Schema.Unknown).annotate({ message: 'bad' }),
  ),
  record: Schema.optionalKey(
    Schema.Record(Schema.String, Schema.String).annotate({ message: 'bad' }),
  ),
  least: Schema.optionalKey(
    Schema.StructWithRest(Schema.Struct({ a: Schema.optionalKey(Schema.String) }), [
      Schema.Record(Schema.String, Schema.Unknown),
    ])
      .annotate({ message: 'bad' })
      .check(
        Schema.makeFilter((input) => globalThis.Object.keys(input).length >= 1, { message: 'bad' }),
      ),
  ),
  most: Schema.optionalKey(
    Schema.StructWithRest(Schema.Struct({}), [Schema.Record(Schema.String, Schema.Unknown)])
      .annotate({ message: 'bad' })
      .check(
        Schema.makeFilter((input) => globalThis.Object.keys(input).length <= 1, { message: 'bad' }),
      ),
  ),
  names: Schema.optionalKey(
    Schema.StructWithRest(Schema.Struct({}), [Schema.Record(Schema.String, Schema.Unknown)])
      .annotate({ message: 'bad' })
      .check(
        Schema.makeFilter(
          (input) =>
            globalThis.Object.keys(input).every((key) => globalThis.Array.from(key).length <= 1),
          { message: 'bad' },
        ),
      ),
  ),
  patterns: Schema.optionalKey(
    Schema.Record(Schema.String, Schema.Unknown)
      .annotate({ message: 'bad' })
      .check(
        Schema.makeFilter(
          (input) =>
            (($re0: globalThis.RegExp | undefined) =>
              globalThis.Object.entries(input).every(
                ([key, value]) =>
                  !($re0 ??= new globalThis.RegExp('^a')).test(key) ||
                  Schema.is(Schema.toEncoded(Schema.String))(value),
              ))(undefined),
          { message: 'bad' },
        ),
      ),
  ),
  closed: Schema.optionalKey(
    Schema.StructWithRest(Schema.Struct({ a: Schema.optionalKey(Schema.String) }), [
      Schema.Record(Schema.String, Schema.Unknown),
    ])
      .annotate({ message: 'bad' })
      .check(
        Schema.makeFilter(
          (input) => globalThis.Object.keys(input).every((key) => ['a'].includes(key)),
          { message: 'extra' },
        ),
      ),
  ),
  list: Schema.optionalKey(Schema.Array(Schema.String).annotate({ message: 'bad' })),
  nullable: Schema.optionalKey(
    Schema.NullOr(Schema.String.annotate({ message: 'bad' })).annotate({ message: 'bad' }),
  ),
})

export type RequestType = typeof RequestSchema.Type
