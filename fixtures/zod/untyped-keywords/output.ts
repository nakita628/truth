import * as z from 'zod'

type _Untyped = {
  sized?: unknown
  listed?: unknown
  short?: unknown
  positive?: unknown
  mixed?: unknown
  refSized?: _Tags
  bounded?: string[]
}

type _Tags = string[]

const Tags: z.ZodType<_Tags> = z.array(z.string())

export const Untyped: z.ZodType<_Untyped> = z.object({
  sized: z
    .any()
    .refine(
      (val) =>
        !globalThis.Array.isArray(val) ||
        z
          .array(z.any())
          .min(1)
          .max(2)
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
          .safeParse(val).success,
    )
    .exactOptional(),
  listed: z
    .any()
    .refine((val) => !globalThis.Array.isArray(val) || z.array(z.string()).safeParse(val).success)
    .exactOptional(),
  short: z
    .any()
    .refine((val) => typeof val !== 'string' || z.string().max(3).safeParse(val).success)
    .exactOptional(),
  positive: z
    .any()
    .refine((val) => typeof val !== 'number' || z.number().gt(0).safeParse(val).success)
    .exactOptional(),
  mixed: z
    .any()
    .refine(
      (val) =>
        (!globalThis.Array.isArray(val) || z.array(z.any()).min(1).safeParse(val).success) &&
        (typeof val !== 'string' || z.string().min(2).safeParse(val).success),
      { error: 'Too small' },
    )
    .exactOptional(),
  refSized: z
    .intersection(
      z.lazy(() => Tags),
      z
        .any()
        .refine(
          (val) => !globalThis.Array.isArray(val) || z.array(z.any()).min(1).safeParse(val).success,
        ),
    )
    .exactOptional(),
  bounded: z
    .intersection(
      z.array(z.string()),
      z
        .any()
        .refine(
          (val) => !globalThis.Array.isArray(val) || z.array(z.any()).max(1).safeParse(val).success,
        ),
    )
    .exactOptional(),
})

export type Untyped = z.infer<typeof Untyped>
