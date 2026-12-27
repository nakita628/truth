import { Schema } from 'effect'

export const PatternsSchema = Schema.Struct({
  action: Schema.optionalKey(Schema.String.check(Schema.isPattern(/^(pay|details)$/i))),
  text: Schema.optionalKey(Schema.String.check(Schema.isPattern(/^a.b$/su))),
  lines: Schema.optionalKey(Schema.String.check(Schema.isPattern(/^end$/im))),
  mime: Schema.optionalKey(Schema.String.check(Schema.isPattern(/^(?<type>[a-z]+)\/\k<type>$/))),
  name: Schema.optionalKey(Schema.String.check(Schema.isPattern(/^([A-Za-z]|\p{Letter})*$/u))),
  script: Schema.optionalKey(Schema.String.check(Schema.isPattern(/^\p{Script=Latin}+$/u))),
  printable: Schema.optionalKey(Schema.String.check(Schema.isPattern(/^[\x20-\x7E]+$/))),
  token: Schema.optionalKey(Schema.String.check(Schema.isPattern(/^[a-zA-Z0-9_-]+$/))),
  symbols: Schema.optionalKey(Schema.String.check(Schema.isPattern(/^[^a-zA-Z0-9]+$/u))),
})

export type Patterns = typeof PatternsSchema.Type
