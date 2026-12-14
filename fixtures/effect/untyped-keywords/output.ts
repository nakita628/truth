import { Effect, Schema, SchemaGetter, SchemaIssue } from 'effect'

type _Untyped = {
  readonly sized?: unknown
  readonly listed?: unknown
  readonly short?: unknown
  readonly positive?: unknown
  readonly mixed?: unknown
  readonly refSized?: _Tags & unknown
  readonly bounded?: readonly string[] & unknown
}

type _Tags = readonly string[]

const Tags: Schema.Schema<_Tags> = Schema.Array(Schema.String)

export const Untyped: Schema.Schema<_Untyped> = Schema.Struct({
  sized: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter(
        (input) =>
          !globalThis.Array.isArray(input) ||
          Schema.is(
            Schema.Array(Schema.Unknown).check(
              Schema.isMinLength(1),
              Schema.isMaxLength(2),
              Schema.isUnique(),
            ),
          )(input),
      ),
    ),
  ),
  listed: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter(
        (input) =>
          !globalThis.Array.isArray(input) || Schema.is(Schema.Array(Schema.String))(input),
      ),
    ),
  ),
  short: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter(
        (input) =>
          typeof input !== 'string' ||
          Schema.is(
            Schema.String.check(
              Schema.makeFilter((input) => globalThis.Array.from(input).length <= 3, {
                expected: 'a string of at most 3 characters',
              }),
            ),
          )(input),
      ),
    ),
  ),
  positive: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter(
        (input) =>
          typeof input !== 'number' ||
          Schema.is(Schema.Number.check(Schema.isGreaterThan(0)))(input),
      ),
    ),
  ),
  mixed: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter(
        (input) =>
          (!globalThis.Array.isArray(input) ||
            Schema.is(Schema.Array(Schema.Unknown).check(Schema.isMinLength(1)))(input)) &&
          (typeof input !== 'string' ||
            Schema.is(
              Schema.String.check(
                Schema.makeFilter((input) => globalThis.Array.from(input).length >= 2, {
                  expected: 'a string of at least 2 characters',
                }),
              ),
            )(input)),
        { message: 'Too small' },
      ),
    ),
  ),
  refSized: Schema.optionalKey(
    (() => {
      const M0 = Schema.suspend(() => Tags)
      const M1 = Schema.Unknown.check(
        Schema.makeFilter(
          (input) =>
            !globalThis.Array.isArray(input) ||
            Schema.is(Schema.Array(Schema.Unknown).check(Schema.isMinLength(1)))(input),
        ),
      )
      const isAll = (input: unknown): input is typeof M0.Type & typeof M1.Type =>
        Schema.is(M0)(input) && Schema.is(M1)(input)
      return Schema.Unknown.pipe(
        Schema.decodeTo(Schema.declare(isAll), {
          decode: SchemaGetter.transformEffect((input) =>
            Effect.all([
              Schema.decodeUnknownEffect(M0)(input),
              Schema.decodeUnknownEffect(M1)(input),
            ]).pipe(
              Effect.mapError((error) => error.issue),
              Effect.flatMap((values) => {
                const merged = values.every(
                  (value) =>
                    typeof value === 'object' && value !== null && !globalThis.Array.isArray(value),
                )
                  ? values.reduce((out, value: unknown) => {
                      const source = value as { readonly [key: PropertyKey]: unknown }
                      for (const k of globalThis.Reflect.ownKeys(source))
                        if (globalThis.Object.prototype.propertyIsEnumerable.call(source, k))
                          globalThis.Object.defineProperty(out, k, {
                            value: source[k],
                            enumerable: true,
                            writable: true,
                            configurable: true,
                          })
                      return out
                    }, {})
                  : values[0]
                return isAll(merged)
                  ? Effect.succeed(merged)
                  : Effect.fail(new SchemaIssue.InvalidValue(undefined, merged))
              }),
            ),
          ),
          encode: SchemaGetter.passthrough({ strict: false }),
        }),
      )
    })(),
  ),
  bounded: Schema.optionalKey(
    Schema.Array(Schema.String).check(
      Schema.makeFilter((input) =>
        Schema.is(
          Schema.Unknown.check(
            Schema.makeFilter(
              (input) =>
                !globalThis.Array.isArray(input) ||
                Schema.is(Schema.Array(Schema.Unknown).check(Schema.isMaxLength(1)))(input),
            ),
          ),
        )(input),
      ),
    ),
  ),
})

export type Untyped = typeof Untyped.Type
