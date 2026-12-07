import { Schema } from 'effect'

type _Doc = {
  readonly a?: string
  readonly list?: readonly { [key: string]: unknown }[]
  readonly kind?: string
}

type _Base = { readonly meta: string }

type _NeedsKind = { readonly kind: string }

const Base: Schema.Schema<_Base> = Schema.Struct({ meta: Schema.String })

const NeedsKind: Schema.Schema<_NeedsKind> = Schema.Struct({ kind: Schema.String })

export const Doc: Schema.Schema<_Doc> = Schema.Unknown.check(
  Schema.makeFilter(
    (input) =>
      Schema.is(
        Schema.StructWithRest(
          Schema.Struct({
            a: Schema.optionalKey(Schema.String),
            list: Schema.optionalKey(
              Schema.Array(Schema.Struct({})).check(
                Schema.makeFilter(
                  (input) =>
                    input.filter((item) => Schema.is(Schema.suspend(() => Base))(item)).length >= 1,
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
            Schema.Array(Schema.Struct({})).check(
              Schema.makeFilter(
                (input) =>
                  input.filter((item) => Schema.is(Schema.suspend(() => Base))(item)).length >= 1,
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
            Schema.is(Schema.toEncoded(Schema.suspend(() => Base)))(value),
        ))(undefined),
    ),
    Schema.makeFilter((input) =>
      (($re0: globalThis.RegExp | undefined) =>
        globalThis.Object.entries(input).every(
          ([key, value]) =>
            ['a', 'list', 'kind'].includes(key) ||
            ($re0 ??= new globalThis.RegExp('^p-')).test(key) ||
            Schema.is(Schema.toEncoded(Schema.suspend(() => Base)))(value),
        ))(undefined),
    ),
    Schema.makeFilter(
      (input) =>
        !globalThis.Object.hasOwn(input, 'a') || Schema.is(Schema.suspend(() => NeedsKind))(input),
    ),
  )

export type Doc = typeof Doc.Type
