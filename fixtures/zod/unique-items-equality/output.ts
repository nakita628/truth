import * as z from 'zod'

export const BatchSchema = z.object({
  lines: z
    .unknown()
    .refine(
      (val) =>
        !globalThis.Array.isArray(val) ||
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
        })(val),
    )
    .pipe(z.array(z.object({ sku: z.string(), qty: z.int() })))
    .exactOptional(),
  grid: z
    .unknown()
    .refine(
      (val) =>
        !globalThis.Array.isArray(val) ||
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
        })(val),
    )
    .pipe(z.array(z.array(z.int())))
    .exactOptional(),
  anything: z
    .array(z.any())
    .refine((val) =>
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
      })(val),
    )
    .exactOptional(),
  defaults: z
    .unknown()
    .refine(
      (val) =>
        !globalThis.Array.isArray(val) ||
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
        })(val),
    )
    .pipe(z.array(z.object({ qty: z.int().default(1).exactOptional() })))
    .exactOptional(),
  tags: z
    .array(z.string())
    .refine((val) => new globalThis.Set(val).size === val.length)
    .exactOptional(),
})

export type Batch = z.infer<typeof BatchSchema>
