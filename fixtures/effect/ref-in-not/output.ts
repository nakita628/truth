import { Schema } from 'effect'

const ShortSchema = Schema.String.check(Schema.isMaxCodePoints(2))

const TeamSchema = Schema.Literals(['core', 'docs'])

export const TicketSchema = Schema.Struct({
  owner: Schema.optionalKey(
    Schema.Unknown.check(
      Schema.makeFilter((input) => !Schema.is(Schema.Struct({ team: TeamSchema }))(input)),
    ),
  ),
  reviewer: Schema.optionalKey(
    Schema.NullOr(
      Schema.Unknown.check(
        Schema.makeFilter((input) => !Schema.is(Schema.Struct({ team: TeamSchema }))(input)),
      ),
    ),
  ),
  title: Schema.optionalKey(
    Schema.Literals(["it's open", 'closed', 'ab']).check(
      Schema.makeFilter((input) => !Schema.is(ShortSchema)(input)),
    ),
  ),
  labels: Schema.optionalKey(
    Schema.Array(Schema.String)
      .pipe(Schema.brand('Labels'))
      .check(
        Schema.makeFilter(
          (input) => !Schema.is(Schema.Array(ShortSchema).check(Schema.isMinLength(1)))(input),
        ),
      ),
  ),
})

export type Ticket = typeof TicketSchema.Type
