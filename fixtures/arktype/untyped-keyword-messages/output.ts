import { type } from 'arktype'

export const KeysSchema = type({
  'bounded?': type('unknown')
    .narrow(
      (data, ctx) =>
        typeof data !== 'object' ||
        data === null ||
        globalThis.Array.isArray(data) ||
        type({})
          .narrow((data) => globalThis.Object.keys(data).length >= 1)
          .and(
            type('object').narrow(
              (data, ctx) =>
                (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
                ctx.mustBe('an object'),
            ),
          )
          .allows(data) ||
        ctx.mustBe('need one'),
    )
    .narrow(
      (data, ctx) =>
        typeof data !== 'object' ||
        data === null ||
        globalThis.Array.isArray(data) ||
        type({})
          .narrow((data) => globalThis.Object.keys(data).length <= 2)
          .and(
            type('object').narrow(
              (data, ctx) =>
                (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
                ctx.mustBe('an object'),
            ),
          )
          .allows(data) ||
        ctx.mustBe('bad keys'),
    ),
  'dependent?': type('unknown')
    .narrow(
      (data) =>
        typeof data !== 'object' ||
        data === null ||
        globalThis.Array.isArray(data) ||
        type({})
          .narrow((data) => globalThis.Object.keys(data).length >= 1)
          .and(
            type('object').narrow(
              (data, ctx) =>
                (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
                ctx.mustBe('an object'),
            ),
          )
          .allows(data),
    )
    .narrow(
      (data, ctx) =>
        typeof data !== 'object' ||
        data === null ||
        globalThis.Array.isArray(data) ||
        type({})
          .narrow(
            (data) => !globalThis.Object.hasOwn(data, 'a') || globalThis.Object.hasOwn(data, 'b'),
          )
          .and(
            type('object').narrow(
              (data, ctx) =>
                (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
                ctx.mustBe('an object'),
            ),
          )
          .allows(data) ||
        ctx.mustBe('b goes with a'),
    ),
  'conditional?': type('unknown')
    .narrow(
      (data, ctx) =>
        typeof data !== 'object' ||
        data === null ||
        globalThis.Array.isArray(data) ||
        type({})
          .narrow(
            (data) =>
              !type('unknown')
                .narrow(
                  (data) =>
                    typeof data !== 'object' ||
                    data === null ||
                    globalThis.Array.isArray(data) ||
                    type({ kind: 'unknown' }).allows(data),
                )
                .allows(data) ||
              type('unknown')
                .narrow(
                  (data) =>
                    typeof data !== 'object' ||
                    data === null ||
                    globalThis.Array.isArray(data) ||
                    type({ name: 'unknown' })
                      .and(
                        type('object').narrow(
                          (data, ctx) =>
                            (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
                            ctx.mustBe('an object'),
                        ),
                      )
                      .allows(data),
                )
                .allows(data),
          )
          .and(
            type('object').narrow(
              (data, ctx) =>
                (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
                ctx.mustBe('an object'),
            ),
          )
          .allows(data) ||
        ctx.mustBe('a kind needs a name'),
    )
    .narrow(
      (data, ctx) =>
        typeof data !== 'object' ||
        data === null ||
        globalThis.Array.isArray(data) ||
        type({})
          .narrow(
            (data) =>
              type('unknown')
                .narrow(
                  (data) =>
                    typeof data !== 'object' ||
                    data === null ||
                    globalThis.Array.isArray(data) ||
                    type({ kind: 'unknown' }).allows(data),
                )
                .allows(data) ||
              type('unknown')
                .narrow(
                  (data) =>
                    typeof data !== 'object' ||
                    data === null ||
                    globalThis.Array.isArray(data) ||
                    type({})
                      .narrow((data) => globalThis.Object.keys(data).length <= 0)
                      .and(
                        type('object').narrow(
                          (data, ctx) =>
                            (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
                            ctx.mustBe('an object'),
                        ),
                      )
                      .allows(data),
                )
                .allows(data),
          )
          .and(
            type('object').narrow(
              (data, ctx) =>
                (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
                ctx.mustBe('an object'),
            ),
          )
          .allows(data) ||
        ctx.mustBe('bad keys'),
    ),
  'plain?': type('unknown').narrow(
    (data, ctx) =>
      typeof data !== 'object' ||
      data === null ||
      globalThis.Array.isArray(data) ||
      type({})
        .narrow((data) => globalThis.Object.keys(data).length >= 1)
        .and(
          type('object').narrow(
            (data, ctx) =>
              (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
              ctx.mustBe('an object'),
          ),
        )
        .allows(data) ||
      ctx.mustBe('bad keys'),
  ),
}).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type Keys = typeof KeysSchema.infer
