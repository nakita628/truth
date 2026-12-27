import { type } from 'arktype'

export const PatternsSchema = type({
  'action?': type('string').and(/^(pay|details)$/i),
  'text?': type('string').and(/^a.b$/su),
  'lines?': type('string').and(/^end$/im),
  'mime?': type('string').and(/^(?<type>[a-z]+)\/\k<type>$/),
  'name?': type('string').and(/^([A-Za-z]|\p{Letter})*$/u),
  'script?': type('string').and(/^\p{Script=Latin}+$/u),
  'printable?': type('string').and(/^[\x20-\x7E]+$/),
  'token?': type('string').and(/^[a-zA-Z0-9_-]+$/),
  'symbols?': type('string').and(/^[^a-zA-Z0-9]+$/u),
}).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type Patterns = typeof PatternsSchema.infer
