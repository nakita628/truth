import { Effect, Schema, SchemaGetter, SchemaIssue } from 'effect'

type _Lengths = {
  readonly max?: string
  readonly min?: string
  readonly nonEmpty?: string
  readonly empty?: string
  readonly exact?: string
  readonly messages?: string
  readonly member?: _Text & unknown
}

type _Text = string

const Text: Schema.Schema<_Text> = Schema.String

export const Lengths: Schema.Schema<_Lengths> = Schema.Struct({
  max: Schema.optionalKey(
    Schema.String.check(
      Schema.makeFilter((input) => globalThis.Array.from(input).length <= 1, {
        expected: 'a string of at most 1 character',
      }),
    ),
  ),
  min: Schema.optionalKey(
    Schema.String.check(
      Schema.makeFilter((input) => globalThis.Array.from(input).length >= 2, {
        expected: 'a string of at least 2 characters',
      }),
    ),
  ),
  nonEmpty: Schema.optionalKey(
    Schema.String.check(
      Schema.makeFilter((input) => globalThis.Array.from(input).length >= 1, {
        expected: 'a string of at least 1 character',
      }),
    ),
  ),
  empty: Schema.optionalKey(
    Schema.String.check(
      Schema.makeFilter((input) => globalThis.Array.from(input).length <= 0, {
        expected: 'a string of at most 0 characters',
      }),
    ),
  ),
  exact: Schema.optionalKey(
    Schema.String.check(
      Schema.makeFilter((input) => globalThis.Array.from(input).length === 2, {
        expected: 'a string of 2 characters',
      }),
    ),
  ),
  messages: Schema.optionalKey(
    Schema.String.check(
      Schema.makeFilter((input) => globalThis.Array.from(input).length >= 2, {
        expected: 'a string of at least 2 characters',
        message: 'too short',
      }),
      Schema.makeFilter((input) => globalThis.Array.from(input).length <= 3, {
        expected: 'a string of at most 3 characters',
        message: 'too long',
      }),
    ),
  ),
  member: Schema.optionalKey(
    (() => {
      const M0 = Schema.suspend(() => Text)
      const M1 = Schema.Unknown.check(
        Schema.makeFilter(
          (input) => typeof input !== 'string' || globalThis.Array.from(input).length <= 1,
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
})

export type Lengths = typeof Lengths.Type
