import { Schema } from 'effect'

export const ConditionalsSchema = Schema.Struct({
  code: Schema.optionalKey(
    Schema.String.check(
      Schema.makeFilter(
        (input) =>
          !Schema.is(Schema.String.check(Schema.isMaxCodePoints(1)))(input) ||
          Schema.is(Schema.String.check(Schema.isPattern(/^x$/)))(input),
      ),
    ),
  ),
  level: Schema.optionalKey(
    Schema.Number.check(Schema.isInt()).check(
      Schema.makeFilter(
        (input) =>
          !Schema.is(Schema.Number.check(Schema.isInt(), Schema.isGreaterThanOrEqualTo(10)))(
            input,
          ) || Schema.is(Schema.Number.check(Schema.isInt(), Schema.isMultipleOf(5)))(input),
      ),
      Schema.makeFilter(
        (input) =>
          Schema.is(Schema.Number.check(Schema.isInt(), Schema.isGreaterThanOrEqualTo(10)))(
            input,
          ) || Schema.is(Schema.Number.check(Schema.isInt(), Schema.isLessThanOrEqualTo(3)))(input),
      ),
    ),
  ),
  tags: Schema.optionalKey(
    Schema.Array(Schema.Number).check(
      Schema.makeFilter(
        (input) =>
          !Schema.is(Schema.Array(Schema.Unknown).check(Schema.isMaxLength(1)))(input) ||
          Schema.is(Schema.Array(Schema.Unknown).check(Schema.isMinLength(1)))(input),
      ),
    ),
  ),
})

export type Conditionals = typeof ConditionalsSchema.Type
