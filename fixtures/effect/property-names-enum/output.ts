import { Schema } from 'effect'

export const Schema_ = Schema.Struct({
  none: Schema.optionalKey(
    Schema.StructWithRest(Schema.Struct({ a: Schema.optionalKey(Schema.String) }), [
      Schema.Record(Schema.String, Schema.Unknown),
    ]).check(Schema.makeFilter((input) => globalThis.Object.keys(input).length === 0)),
  ),
  mixed: Schema.optionalKey(
    Schema.StructWithRest(Schema.Struct({ a: Schema.optionalKey(Schema.String) }), [
      Schema.Record(Schema.String, Schema.Unknown),
    ]).check(
      Schema.makeFilter((input) =>
        globalThis.Object.keys(input).every((key) => ['a'].includes(key)),
      ),
    ),
  ),
  record: Schema.optionalKey(
    Schema.Record(Schema.String, Schema.String).check(
      Schema.makeFilter((input) => globalThis.Object.keys(input).length === 0),
    ),
  ),
  bare: Schema.optionalKey(
    Schema.StructWithRest(Schema.Struct({}), [Schema.Record(Schema.String, Schema.Unknown)]).check(
      Schema.makeFilter((input) => globalThis.Object.keys(input).length === 0),
    ),
  ),
  pattern: Schema.optionalKey(
    Schema.StructWithRest(Schema.Struct({}), [Schema.Record(Schema.String, Schema.Unknown)]).check(
      Schema.makeFilter((input) =>
        ((re) => globalThis.Object.keys(input).every((key) => re.test(key)))(
          new globalThis.RegExp('^a'),
        ),
      ),
    ),
  ),
  open: Schema.optionalKey(
    Schema.StructWithRest(Schema.Struct({}), [Schema.Record(Schema.String, Schema.Unknown)]).check(
      Schema.makeFilter((input) =>
        ((re) => globalThis.Object.keys(input).every((key) => re.test(key)))(
          new globalThis.RegExp('^a'),
        ),
      ),
    ),
  ),
  both: Schema.optionalKey(
    Schema.StructWithRest(Schema.Struct({}), [Schema.Record(Schema.String, Schema.Unknown)]).check(
      Schema.makeFilter(
        (input) =>
          ((re) => globalThis.Object.keys(input).every((key) => re.test(key)))(
            new globalThis.RegExp('^[a-z]+$'),
          ) && globalThis.Object.keys(input).every((key) => ['a', 'B'].includes(key)),
      ),
    ),
  ),
  closed: Schema.optionalKey(
    Schema.StructWithRest(Schema.Struct({}), [Schema.Record(Schema.String, Schema.Unknown)]).check(
      Schema.makeFilter((input) => globalThis.Object.keys(input).length === 0),
    ),
  ),
  single: Schema.optionalKey(
    Schema.StructWithRest(Schema.Struct({}), [Schema.Record(Schema.String, Schema.Unknown)]).check(
      Schema.makeFilter((input) =>
        globalThis.Object.keys(input).every((key) => ['a'].includes(key)),
      ),
    ),
  ),
  letters: Schema.optionalKey(
    Schema.StructWithRest(Schema.Struct({}), [Schema.Record(Schema.String, Schema.Unknown)]).check(
      Schema.makeFilter((input) =>
        ((re) => globalThis.Object.keys(input).every((key) => re.test(key)))(
          new globalThis.RegExp('^\\p{L}+$', 'u'),
        ),
      ),
    ),
  ),
  short: Schema.optionalKey(
    Schema.StructWithRest(Schema.Struct({}), [Schema.Record(Schema.String, Schema.Unknown)]).check(
      Schema.makeFilter(
        (input) =>
          globalThis.Object.keys(input).every((key) => globalThis.Array.from(key).length >= 1) &&
          globalThis.Object.keys(input).every((key) => globalThis.Array.from(key).length <= 2),
      ),
    ),
  ),
})

export type Schema_ = typeof Schema_.Type
