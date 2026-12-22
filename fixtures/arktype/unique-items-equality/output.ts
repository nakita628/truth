import { type } from 'arktype'

export const BatchSchema = type({
  'lines?': type(type({ sku: 'string', qty: 'number.integer' }))
    .array()
    .narrow((data: unknown[]) =>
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
    ),
  'grid?': type('number.integer[][]').narrow((data: unknown[]) =>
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
  ),
  'anything?': type('unknown[]').narrow((data: unknown[]) =>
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
  ),
  'defaults?': type(
    type({ 'qty?': 'number.integer' }).and(
      type('object').narrow(
        (data, ctx) =>
          (!globalThis.Array.isArray(data) && typeof data !== 'function') ||
          ctx.mustBe('an object'),
      ),
    ),
  )
    .array()
    .narrow((data: unknown[]) =>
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
    ),
  'tags?': type('string[]').narrow(
    (data: unknown[]) => new globalThis.Set(data).size === data.length,
  ),
}).and(
  type('object').narrow(
    (data, ctx) =>
      (!globalThis.Array.isArray(data) && typeof data !== 'function') || ctx.mustBe('an object'),
  ),
)

export type Batch = typeof BatchSchema.infer
