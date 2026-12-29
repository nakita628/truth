import { Schema, SchemaTransformation } from 'effect'

const PetSchema = Schema.Struct({
  id: Schema.optionalKey(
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
  name: Schema.optionalKey(Schema.String),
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
                                ['id'].every((key) => globalThis.Object.hasOwn(input, key)),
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
          id: Schema.optionalKey(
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
          name: Schema.optionalKey(Schema.String),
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
                                ['id'].every((key) => globalThis.Object.hasOwn(input, key)),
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
          id: Schema.optionalKey(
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
          name: Schema.optionalKey(Schema.String),
        }),
      ),
    ),
  ),
  named: Schema.optionalKey(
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
                                ['id'].every((key) => globalThis.Object.hasOwn(input, key)),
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
    ).pipe(Schema.decodeTo(PetSchema)),
  ),
  count: Schema.optionalKey(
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
                              Schema.makeFilter(
                                (input) => globalThis.Object.keys(input).length >= 2,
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
    ).pipe(Schema.decodeTo(PetSchema)),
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
                                  ['id'].every((key) => globalThis.Object.hasOwn(input, key)),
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
    ).pipe(Schema.decodeTo(PetSchema)),
  ),
  nested: Schema.optionalKey(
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
                                ['name'].every((key) => globalThis.Object.hasOwn(input, key)),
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
                                    ['id'].every((key) => globalThis.Object.hasOwn(input, key)),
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
        ).pipe(Schema.decodeTo(PetSchema)),
      ),
    ),
  ),
})

export type RequestType = typeof RequestSchema.Type
