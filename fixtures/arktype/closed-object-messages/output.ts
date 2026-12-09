import { type } from 'arktype'

export const Closed = type({
  'own?': type({ a: 'string' }).and(
    type('object').narrow(
      (data, ctx) =>
        globalThis.Object.keys(data).every((key) => ['a'].includes(key)) ||
        ctx.mustBe('no extra keys'),
    ),
  ),
  'fallback?': type({ a: 'string' }).and(
    type('object').narrow(
      (data, ctx) =>
        globalThis.Object.keys(data).every((key) => ['a'].includes(key)) ||
        ctx.mustBe('a bad object'),
    ),
  ),
  'described?': type({ 'a?': 'string' })
    .and(
      type('object').narrow(
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
          ctx.mustBe('an object'),
      ),
    )
    .describe('an object with a'),
  'requiredExtra?': type({ a: 'string', b: 'unknown' }).and(
    type('object').narrow((data) =>
      globalThis.Object.keys(data).every((key) => ['a'].includes(key)),
    ),
  ),
  'besideOneOf?': type(
    type({ 'a?': 'string' })
      .and(
        type('object').narrow(
          (data, ctx) =>
            (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
            ctx.mustBe('an object'),
        ),
      )
      .describe('an object with a'),
  ).and(
    type('unknown')
      .narrow(
        (data) =>
          typeof data !== 'object' ||
          data === null ||
          globalThis.Array.isArray(data) ||
          type({ a: 'unknown' }).allows(data),
      )
      .describe('Described'),
  ),
  'besideClosed?': type(
    type(
      type({ 'a?': 'string' })
        .and(
          type('object').narrow(
            (data, ctx) =>
              (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
              ctx.mustBe('an object'),
          ),
        )
        .describe('an object with a'),
    ).and(
      type('unknown')
        .narrow(
          (data) =>
            typeof data !== 'object' ||
            data === null ||
            globalThis.Array.isArray(data) ||
            type({ a: 'unknown' }).allows(data),
        )
        .describe('Described'),
    ),
  ).and(
    type(
      type('unknown').narrow(
        (data: unknown) =>
          typeof data !== 'object' || data === null || globalThis.Array.isArray(data),
      ),
    ).or(
      type(
        type({}).and(
          type('object').narrow(
            (data, ctx) =>
              (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
              ctx.mustBe('an object'),
          ),
        ),
      ).and({ '[/^(?!(?:a)$)/]': 'never' }),
    ),
  ),
  'besideTransform?': type('unknown')
    .narrow(
      (data, ctx) =>
        type({ 'a?': 'string' })
          .and(
            type('object').narrow(
              (data, ctx) =>
                (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
                ctx.mustBe('an object'),
            ),
          )
          .describe('an object with a')
          .allows(data) || ctx.mustBe('an object with a'),
    )
    .pipe(
      type({
        'b?': type('bigint | number.integer')
          .or(/^-?\d+$/)
          .pipe((data) => globalThis.BigInt(data))
          .narrow(
            (data, ctx) =>
              (data >= -9223372036854775808n && data <= 9223372036854775807n) ||
              ctx.mustBe('an int64'),
          ),
      }).describe('Described'),
    ),
}).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type Closed = typeof Closed.infer
