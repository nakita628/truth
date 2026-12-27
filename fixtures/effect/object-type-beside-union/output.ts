import { Schema } from 'effect'

export const LookupSchema = Schema.Struct({
  key: Schema.optionalKey(
    Schema.Record(Schema.String, Schema.Unknown).check(
      Schema.makeFilter((input) =>
        Schema.is(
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
                        ['slug'].every((key) => globalThis.Object.hasOwn(input, key)),
                      ),
                    ),
                  )(input),
              ),
            ),
          ]),
        )(input),
      ),
    ),
  ),
  maybe: Schema.optionalKey(
    Schema.NullOr(
      Schema.Record(Schema.String, Schema.Unknown).check(
        Schema.makeFilter((input) =>
          Schema.is(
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
                          ['slug'].every((key) => globalThis.Object.hasOwn(input, key)),
                        ),
                      ),
                    )(input),
                ),
              ),
            ]),
          )(input),
        ),
      ),
    ),
  ),
  both: Schema.optionalKey(
    Schema.Record(Schema.String, Schema.Unknown).check(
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
                    Schema.makeFilter((input) =>
                      ['id'].every((key) => globalThis.Object.hasOwn(input, key)),
                    ),
                  ),
                )(input),
            ),
          ).check(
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
                          Schema.makeFilter((input) =>
                            ['slug'].every((key) => globalThis.Object.hasOwn(input, key)),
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

export type Lookup = typeof LookupSchema.Type
