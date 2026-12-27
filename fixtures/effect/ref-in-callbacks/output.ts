import { Schema } from 'effect'

const BaseSchema = Schema.Struct({ meta: Schema.String })

const NeedsKindSchema = Schema.Struct({ kind: Schema.String })

export const DocSchema = Schema.Unknown.check(
  Schema.makeFilter(
    (input) =>
      Schema.is(
        Schema.StructWithRest(
          Schema.Struct({
            a: Schema.optionalKey(Schema.String),
            list: Schema.optionalKey(
              Schema.Array(Schema.Record(Schema.String, Schema.Unknown)).check(
                Schema.makeFilter(
                  (input) => input.filter((item) => Schema.is(BaseSchema)(item)).length >= 1,
                ),
              ),
            ),
            kind: Schema.optionalKey(Schema.String),
          }),
          [Schema.Record(Schema.String, Schema.Unknown)],
        ),
      )(input),
    { message: 'bad doc' },
  ),
)
  .pipe(
    Schema.decodeTo(
      Schema.StructWithRest(
        Schema.Struct({
          a: Schema.optionalKey(Schema.String),
          list: Schema.optionalKey(
            Schema.Array(Schema.Record(Schema.String, Schema.Unknown)).check(
              Schema.makeFilter(
                (input) => input.filter((item) => Schema.is(BaseSchema)(item)).length >= 1,
              ),
            ),
          ),
          kind: Schema.optionalKey(Schema.String),
        }),
        [Schema.Record(Schema.String, Schema.Unknown)],
      ),
    ),
  )
  .check(
    Schema.makeFilter((input) =>
      (($re0: globalThis.RegExp | undefined) =>
        globalThis.Object.entries(input).every(
          ([key, value]) =>
            !($re0 ??= new globalThis.RegExp('^p-')).test(key) ||
            Schema.is(Schema.toEncoded(BaseSchema))(value),
        ))(undefined),
    ),
    Schema.makeFilter((input) =>
      (($re0: globalThis.RegExp | undefined) =>
        globalThis.Object.entries(input).every(
          ([key, value]) =>
            ['a', 'list', 'kind'].includes(key) ||
            ($re0 ??= new globalThis.RegExp('^p-')).test(key) ||
            Schema.is(Schema.toEncoded(BaseSchema))(value),
        ))(undefined),
    ),
    Schema.makeFilter(
      (input) => !globalThis.Object.hasOwn(input, 'a') || Schema.is(NeedsKindSchema)(input),
    ),
  )

export type Doc = typeof DocSchema.Type
