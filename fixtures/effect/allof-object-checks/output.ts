import { Schema } from 'effect'

export const Checked = Schema.Struct({
  sized: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter(
        (input) =>
          Schema.is(
            Schema.toEncoded(
              Schema.StructWithRest(Schema.Struct({}), [
                Schema.Record(Schema.String, Schema.Unknown),
              ]).check(Schema.makeFilter((input) => globalThis.Object.keys(input).length >= 2)),
            ),
          )(input),
        { message: 'two keys' },
      ),
    ).pipe(
      Schema.decodeTo(
        Schema.StructWithRest(
          Schema.Struct({
            ...Schema.Struct({ b: Schema.optionalKey(Schema.String) }).fields,
            ...Schema.Struct({ c: Schema.optionalKey(Schema.Unknown) }).fields,
          }),
          [Schema.Record(Schema.String, Schema.Unknown)],
        ),
      ),
    ),
  ),
  dependent: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter((input) =>
        Schema.is(
          Schema.toEncoded(
            Schema.StructWithRest(Schema.Struct({}), [
              Schema.Record(Schema.String, Schema.Unknown),
            ]).check(
              Schema.makeFilter(
                (input) =>
                  !globalThis.Object.hasOwn(input, 'b') || globalThis.Object.hasOwn(input, 'c'),
              ),
            ),
          ),
        )(input),
      ),
    ).pipe(
      Schema.decodeTo(
        Schema.StructWithRest(
          Schema.Struct({
            ...Schema.Struct({
              b: Schema.optionalKey(Schema.String),
              c: Schema.optionalKey(Schema.String),
            }).fields,
            ...Schema.Struct({ d: Schema.optionalKey(Schema.Unknown) }).fields,
          }),
          [Schema.Record(Schema.String, Schema.Unknown)],
        ),
      ),
    ),
  ),
})

export type Checked = typeof Checked.Type
