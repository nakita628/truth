import { Schema } from 'effect'

export const NotsSchema = Schema.Struct({
  short: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter(
        (input) => !Schema.is(Schema.String.check(Schema.isMaxCodePoints(1)))(input),
      ),
    ),
  ),
  name: Schema.optionalKey(
    Schema.String.check(Schema.makeFilter((input) => !Schema.is(Schema.Literal('root'))(input))),
  ),
  small: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter(
        (input) => !Schema.is(Schema.Number.check(Schema.isGreaterThanOrEqualTo(0)))(input),
      ),
    ),
  ),
})

export type Nots = typeof NotsSchema.Type
