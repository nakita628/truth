import { type } from 'arktype'

export const LabelSchema = type({
  'one?': type.enumerated('it\'s "a"\n\\'),
  'mixed?': type.enumerated('it\'s "a"\n\\', 1),
  'listed?': type('unknown').narrow(
    (data: unknown): data is ['it\'s "a"\n\\'] | 1 =>
      (globalThis.Array.isArray(data) && data.length === 1 && data[0] === 'it\'s "a"\n\\') ||
      data === 1,
  ),
  'constant?': type.unit('it\'s "a"\n\\'),
  'lines?': "'a\nb' | 'c'",
  'line?': "'a\nb'",
  'branded?': type('string').brand('it\'s "a"\n\\'),
  'tagged?': type(type({ 'it\'s "a"\n\\': "'a'" })).or(type({ 'it\'s "a"\n\\': "'b'" })),
}).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type Label = typeof LabelSchema.infer
