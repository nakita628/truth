import { Schema } from 'effect'

export const ConditionalSchema = Schema.Struct({
  one: Schema.optionalKey(
    Schema.Union([Schema.Struct({})]).check(
      Schema.makeFilter((input) =>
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
                                      ['a'].every((key) => globalThis.Object.hasOwn(input, key)),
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
                                      ['b'].every((key) => globalThis.Object.hasOwn(input, key)),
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
  ),
  all: Schema.optionalKey(
    Schema.Struct({
      a: Schema.optionalKey(Schema.String),
      b: Schema.optionalKey(Schema.Number.check(Schema.isInt())),
      c: Schema.optionalKey(Schema.Number.check(Schema.isInt())),
    }).check(
      Schema.makeFilter((input) =>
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
                                      ['a'].every((key) => globalThis.Object.hasOwn(input, key)),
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
                                      ['b'].every((key) => globalThis.Object.hasOwn(input, key)),
                                    ),
                                  ),
                                )(input),
                            ),
                          ),
                        )(input),
                    ),
                    Schema.makeFilter(
                      (input) =>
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
                                      ['a'].every((key) => globalThis.Object.hasOwn(input, key)),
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
                                      ['c'].every((key) => globalThis.Object.hasOwn(input, key)),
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
  ),
  bare: Schema.optionalKey(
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
                                ['a'].every((key) => globalThis.Object.hasOwn(input, key)),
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
                                ['b'].every((key) => globalThis.Object.hasOwn(input, key)),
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
  ),
})

export type Conditional = typeof ConditionalSchema.Type
