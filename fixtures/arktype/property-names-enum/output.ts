import { type } from 'arktype'

export const Schema = type({
  'none?': type({ 'a?': 'string' })
    .narrow((data) => Object.keys(data).length === 0)
    .narrow(
      (data, ctx) =>
        (!Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ),
  'mixed?': type({ 'a?': 'string' })
    .narrow((data) => Object.keys(data).every((key) => ['a'].includes(key)))
    .narrow(
      (data, ctx) =>
        (!Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ),
  'record?': type({ '[string]': 'string' })
    .narrow((data) => Object.keys(data).length === 0)
    .narrow(
      (data, ctx) =>
        (!Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ),
  'bare?': type({})
    .narrow((data) => Object.keys(data).length === 0)
    .narrow(
      (data, ctx) =>
        (!Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ),
  'pattern?': type({})
    .narrow((data) => ((re) => Object.keys(data).every((key) => re.test(key)))(new RegExp('^a')))
    .narrow(
      (data, ctx) =>
        (!Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ),
  'open?': type({})
    .narrow((data) => ((re) => Object.keys(data).every((key) => re.test(key)))(new RegExp('^a')))
    .narrow(
      (data, ctx) =>
        (!Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ),
  'both?': type({})
    .narrow(
      (data) =>
        ((re) => Object.keys(data).every((key) => re.test(key)))(new RegExp('^[a-z]+$')) &&
        Object.keys(data).every((key) => ['a', 'B'].includes(key)),
    )
    .narrow(
      (data, ctx) =>
        (!Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ),
  'closed?': type({})
    .narrow((data) => Object.keys(data).length === 0)
    .narrow(
      (data, ctx) =>
        (!Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ),
  'single?': type({})
    .narrow((data) => Object.keys(data).every((key) => ['a'].includes(key)))
    .narrow(
      (data, ctx) =>
        (!Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ),
  'letters?': type({})
    .narrow((data) =>
      ((re) => Object.keys(data).every((key) => re.test(key)))(new RegExp('^\\p{L}+$', 'u')),
    )
    .narrow(
      (data, ctx) =>
        (!Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ),
  'short?': type({})
    .narrow(
      (data) =>
        Object.keys(data).every((key) => Array.from(key).length >= 1) &&
        Object.keys(data).every((key) => Array.from(key).length <= 2),
    )
    .narrow(
      (data, ctx) =>
        (!Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ),
}).narrow(
  (data, ctx) => (!Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
)

export type Schema = typeof Schema.infer
