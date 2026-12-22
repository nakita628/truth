import * as v from 'valibot'

export const BatchSchema = v.object({
  lines: v.exactOptional(
    v.pipe(
      v.unknown(),
      v.check(
        (input) =>
          !globalThis.Array.isArray(input) ||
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
          })(input),
      ),
      v.array(v.object({ sku: v.string(), qty: v.pipe(v.number(), v.integer()) })),
    ),
  ),
  grid: v.exactOptional(
    v.pipe(
      v.unknown(),
      v.check(
        (input) =>
          !globalThis.Array.isArray(input) ||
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
          })(input),
      ),
      v.array(v.array(v.pipe(v.number(), v.integer()))),
    ),
  ),
  anything: v.exactOptional(
    v.pipe(
      v.array(v.any()),
      v.check((input) =>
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
        })(input),
      ),
    ),
  ),
  defaults: v.exactOptional(
    v.pipe(
      v.unknown(),
      v.check(
        (input) =>
          !globalThis.Array.isArray(input) ||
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
          })(input),
      ),
      v.array(v.object({ qty: v.optional(v.pipe(v.number(), v.integer()), 1) })),
    ),
  ),
  tags: v.exactOptional(
    v.pipe(
      v.array(v.string()),
      v.check((input) => new globalThis.Set(input).size === input.length),
    ),
  ),
})

export type Batch = v.InferOutput<typeof BatchSchema>
