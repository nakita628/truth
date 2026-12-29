import { Schema } from 'effect'

export const RequestSchema = Schema.Struct({
  need: Schema.optionalKey(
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
          ...Schema.Struct({ name: Schema.optionalKey(Schema.String) }).fields,
          ...Schema.Struct({ code: Schema.optionalKey(Schema.Unknown) }).fields,
        }),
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
                                  ['id'].every((key) => globalThis.Object.hasOwn(input, key)),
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
          ...Schema.Struct({ name: Schema.optionalKey(Schema.String) }).fields,
          ...Schema.Struct({
            code: Schema.optionalKey(Schema.Unknown),
            id: Schema.optionalKey(Schema.Unknown),
          }).fields,
        }),
      ),
    ),
  ),
  least: Schema.optionalKey(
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
    ).pipe(Schema.decodeTo(Schema.Struct({ name: Schema.optionalKey(Schema.String) }))),
  ),
  most: Schema.optionalKey(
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
                                (input) => globalThis.Object.keys(input).length <= 1,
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
    ).pipe(Schema.decodeTo(Schema.Struct({ name: Schema.optionalKey(Schema.String) }))),
  ),
  names: Schema.optionalKey(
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
                                globalThis.Object.keys(input).every(
                                  (key) => globalThis.Array.from(key).length <= 4,
                                ),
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
    ).pipe(Schema.decodeTo(Schema.Struct({ name: Schema.optionalKey(Schema.String) }))),
  ),
  then: Schema.optionalKey(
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
                                                ['name'].every((key) =>
                                                  globalThis.Object.hasOwn(input, key),
                                                ),
                                              ),
                                            ),
                                          )(input),
                                      ),
                                    ),
                                  )(input) ||
                                  Schema.is(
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
                                                ['code'].every((key) =>
                                                  globalThis.Object.hasOwn(input, key),
                                                ),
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
                    ),
                  )(input),
              ),
            ),
          )(input),
      ),
    ).pipe(
      Schema.decodeTo(
        Schema.Struct({
          ...Schema.Struct({ name: Schema.optionalKey(Schema.String) }).fields,
          ...Schema.Struct({ code: Schema.optionalKey(Schema.Unknown) }).fields,
        }),
      ),
    ),
  ),
})

export type RequestType = typeof RequestSchema.Type
