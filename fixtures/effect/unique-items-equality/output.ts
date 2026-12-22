import { Effect, Schema } from 'effect'

export const BatchSchema = Schema.Struct({
  lines: Schema.optionalKey(
    Schema.Array(Schema.Unknown)
      .check(Schema.isUnique())
      .pipe(
        Schema.decodeTo(
          Schema.Array(
            Schema.Struct({ sku: Schema.String, qty: Schema.Number.check(Schema.isInt()) }),
          ),
        ),
      ),
  ),
  grid: Schema.optionalKey(
    Schema.Array(Schema.Unknown)
      .check(Schema.isUnique())
      .pipe(Schema.decodeTo(Schema.Array(Schema.Array(Schema.Number.check(Schema.isInt()))))),
  ),
  anything: Schema.optionalKey(Schema.Array(Schema.Unknown).check(Schema.isUnique())),
  defaults: Schema.optionalKey(
    Schema.Array(Schema.Unknown)
      .check(Schema.isUnique())
      .pipe(
        Schema.decodeTo(
          Schema.Array(
            Schema.Struct({
              qty: Schema.Number.check(Schema.isInt()).pipe(
                Schema.withDecodingDefault(Effect.succeed(1)),
              ),
            }),
          ),
        ),
      ),
  ),
  tags: Schema.optionalKey(Schema.Array(Schema.String).check(Schema.isUnique())),
})

export type Batch = typeof BatchSchema.Type
