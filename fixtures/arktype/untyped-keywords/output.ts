import { scope, type } from 'arktype'

const $ = scope({
  TagsSchema: 'string[]',
  UntypedSchema: [
    {
      'sized?': type('unknown').narrow(
        (data): boolean =>
          !globalThis.Array.isArray(data) ||
          $.type([
            ['unknown[]', '&', '1 <= unknown[] <= 2'],
            ':',
            (data: unknown[]) =>
              ((elements: readonly unknown[]) => {
                const isPlain = (value: object) => {
                  const proto = globalThis.Object.getPrototypeOf(value)
                  return proto === globalThis.Object.prototype || proto === null
                }
                const equal = (a: unknown, b: unknown): boolean =>
                  a === b ||
                  (typeof a === 'object' &&
                    typeof b === 'object' &&
                    a !== null &&
                    b !== null &&
                    (globalThis.Array.isArray(a)
                      ? globalThis.Array.isArray(b) &&
                        a.length === b.length &&
                        a.every((element, i) => equal(element, b[i]))
                      : !globalThis.Array.isArray(b) &&
                        isPlain(a) &&
                        isPlain(b) &&
                        globalThis.Object.keys(a).length === globalThis.Object.keys(b).length &&
                        globalThis.Object.keys(a).every(
                          (key) =>
                            globalThis.Object.hasOwn(b, key) &&
                            equal(globalThis.Reflect.get(a, key), globalThis.Reflect.get(b, key)),
                        )))
                return elements.every(
                  (element, i) => elements.findIndex((other) => equal(element, other)) === i,
                )
              })(data),
          ]).allows(data),
      ),
      'listed?': type('unknown').narrow(
        (data): boolean => !globalThis.Array.isArray(data) || $.type('string[]').allows(data),
      ),
      'short?': type('unknown').narrow(
        (data) =>
          typeof data !== 'string' ||
          type('string')
            .narrow(
              (data, ctx) =>
                globalThis.Array.from(data).length <= 3 ||
                ctx.reject({
                  code: 'maxLength',
                  rule: 3,
                  actual: globalThis.String(globalThis.Array.from(data).length),
                }),
            )
            .allows(data),
      ),
      'positive?': type('unknown').narrow(
        (data): boolean => typeof data !== 'number' || $.type('number > 0').allows(data),
      ),
      'mixed?': type('unknown').narrow(
        (data, ctx): boolean =>
          ((!globalThis.Array.isArray(data) ||
            $.type(['unknown[]', '&', 'unknown[] >= 1']).allows(data)) &&
            (typeof data !== 'string' ||
              type('string')
                .narrow(
                  (data, ctx) =>
                    globalThis.Array.from(data).length >= 2 ||
                    ctx.reject({
                      code: 'minLength',
                      rule: 2,
                      actual: globalThis.String(globalThis.Array.from(data).length),
                    }),
                )
                .allows(data))) ||
          ctx.mustBe('Too small'),
      ),
      'refSized?': [
        'TagsSchema',
        '&',
        type('unknown').narrow(
          (data): boolean =>
            !globalThis.Array.isArray(data) ||
            $.type(['unknown[]', '&', 'unknown[] >= 1']).allows(data),
        ),
      ],
      'bounded?': [
        'string[]',
        '&',
        type('unknown').narrow(
          (data): boolean =>
            !globalThis.Array.isArray(data) ||
            $.type(['unknown[]', '&', 'unknown[] <= 1']).allows(data),
        ),
      ],
    },
    '&',
    [
      'object',
      ':',
      (data, ctx) =>
        (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
    ],
  ],
})

const types = $.export()

export const UntypedSchema = types.UntypedSchema

export type Untyped = typeof UntypedSchema.infer
