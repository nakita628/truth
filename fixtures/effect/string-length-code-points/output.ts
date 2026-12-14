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
  max: Schema.optionalKey(Schema.String.check(Schema.isMaxCodePoints(1))),
  min: Schema.optionalKey(Schema.String.check(Schema.isMinCodePoints(2))),
  nonEmpty: Schema.optionalKey(Schema.String.check(Schema.isMinCodePoints(1))),
  empty: Schema.optionalKey(Schema.String.check(Schema.isMaxCodePoints(0))),
  exact: Schema.optionalKey(Schema.String.check(Schema.isBetweenCodePoints(2, 2))),
  messages: Schema.optionalKey(
    Schema.String.check(
      Schema.isMinCodePoints(2, { message: 'too short' }),
      Schema.isMaxCodePoints(3, { message: 'too long' }),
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
