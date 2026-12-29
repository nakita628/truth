import { Effect, Schema, SchemaGetter, SchemaIssue, SchemaTransformation } from 'effect'

const CodeSchema = Schema.Unknown.check(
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
            ['code'].every((key) => globalThis.Object.hasOwn(input, key)),
          ),
        ),
      )(input),
  ),
)

const SeqSchema = Schema.Struct({
  seq: Schema.optionalKey(
    Schema.Union([
      Schema.BigInt,
      Schema.Number.check(Schema.isInt()),
      Schema.String.check(Schema.isPattern(/^-?\d+$/)),
    ])
      .pipe(
        Schema.decodeTo(
          Schema.BigInt,
          SchemaTransformation.transform({
            decode: (input) => globalThis.BigInt(input),
            encode: (output) => output,
          }),
        ),
      )
      .check(
        Schema.isBetweenBigInt({ minimum: -9223372036854775808n, maximum: 9223372036854775807n }),
      ),
  ),
})

export const RequestSchema = Schema.Struct({
  first: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter(
        (input) =>
          !Schema.is(
            Schema.Unknown.check(
              Schema.makeFilter(
                (input) =>
                  !Schema.is(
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
                                ['code'].every((key) => globalThis.Object.hasOwn(input, key)),
                              ),
                            ),
                          )(input),
                      ),
                    ),
                  )(input),
              ),
            ),
          )(input),
      ),
    ).pipe(
      Schema.decodeTo(
        Schema.Struct({
          ...Schema.Struct({
            seq: Schema.optionalKey(
              Schema.Union([
                Schema.BigInt,
                Schema.Number.check(Schema.isInt()),
                Schema.String.check(Schema.isPattern(/^-?\d+$/)),
              ])
                .pipe(
                  Schema.decodeTo(
                    Schema.BigInt,
                    SchemaTransformation.transform({
                      decode: (input) => globalThis.BigInt(input),
                      encode: (output) => output,
                    }),
                  ),
                )
                .check(
                  Schema.isBetweenBigInt({
                    minimum: -9223372036854775808n,
                    maximum: 9223372036854775807n,
                  }),
                ),
            ),
          }).fields,
          ...Schema.Struct({ code: Schema.optionalKey(Schema.Unknown) }).fields,
        }),
      ),
    ),
  ),
  last: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter(
        (input) =>
          !Schema.is(
            Schema.Unknown.check(
              Schema.makeFilter(
                (input) =>
                  !Schema.is(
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
                                ['code'].every((key) => globalThis.Object.hasOwn(input, key)),
                              ),
                            ),
                          )(input),
                      ),
                    ),
                  )(input),
              ),
            ),
          )(input),
      ),
    ).pipe(
      Schema.decodeTo(
        Schema.Struct({
          ...Schema.Struct({
            seq: Schema.optionalKey(
              Schema.Union([
                Schema.BigInt,
                Schema.Number.check(Schema.isInt()),
                Schema.String.check(Schema.isPattern(/^-?\d+$/)),
              ])
                .pipe(
                  Schema.decodeTo(
                    Schema.BigInt,
                    SchemaTransformation.transform({
                      decode: (input) => globalThis.BigInt(input),
                      encode: (output) => output,
                    }),
                  ),
                )
                .check(
                  Schema.isBetweenBigInt({
                    minimum: -9223372036854775808n,
                    maximum: 9223372036854775807n,
                  }),
                ),
            ),
          }).fields,
          ...Schema.Struct({ code: Schema.optionalKey(Schema.Unknown) }).fields,
        }),
      ),
    ),
  ),
  named: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter(
        (input) =>
          !Schema.is(
            Schema.Unknown.check(Schema.makeFilter((input) => !Schema.is(CodeSchema)(input))),
          )(input),
      ),
    ).pipe(
      Schema.decodeTo(
        (() => {
          const M0 = SeqSchema
          const M1 = Schema.Struct({ code: Schema.optionalKey(Schema.Unknown) })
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
                        typeof value === 'object' &&
                        value !== null &&
                        !globalThis.Array.isArray(value),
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
    ),
  ),
  either: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter(
        (input) =>
          !Schema.is(
            Schema.Unknown.check(
              Schema.makeFilter(
                (input) =>
                  !Schema.is(
                    Schema.Union([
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
                                  ['code'].every((key) => globalThis.Object.hasOwn(input, key)),
                                ),
                              ),
                            )(input),
                        ),
                      ),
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
                                  ['name'].every((key) => globalThis.Object.hasOwn(input, key)),
                                ),
                              ),
                            )(input),
                        ),
                      ),
                    ]),
                  )(input),
              ),
            ),
          )(input),
      ),
    ).pipe(
      Schema.decodeTo(
        Schema.Struct({
          ...Schema.Struct({
            seq: Schema.optionalKey(
              Schema.Union([
                Schema.BigInt,
                Schema.Number.check(Schema.isInt()),
                Schema.String.check(Schema.isPattern(/^-?\d+$/)),
              ])
                .pipe(
                  Schema.decodeTo(
                    Schema.BigInt,
                    SchemaTransformation.transform({
                      decode: (input) => globalThis.BigInt(input),
                      encode: (output) => output,
                    }),
                  ),
                )
                .check(
                  Schema.isBetweenBigInt({
                    minimum: -9223372036854775808n,
                    maximum: 9223372036854775807n,
                  }),
                ),
            ),
          }).fields,
          ...Schema.Struct({
            code: Schema.optionalKey(Schema.Unknown),
            name: Schema.optionalKey(Schema.Unknown),
          }).fields,
        }),
      ),
    ),
  ),
})

export type RequestType = typeof RequestSchema.Type
