import * as z from 'zod'

const TagsSchema = z.array(z.string())

export const UntypedSchema = z.object({
  sized: z
    .any()
    .check((ctx) => {
      const val = ctx.value
      if (!globalThis.Array.isArray(val)) return
      const result = z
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
        .safeParse(val)
      if (!result.success) {
        for (const issue of result.error.issues) {
          ctx.issues.push({ ...issue, input: ctx.value, continue: true })
        }
      }
    })
    .exactOptional(),
  listed: z
    .any()
    .check((ctx) => {
      const val = ctx.value
      if (!globalThis.Array.isArray(val)) return
      const result = z.array(z.string()).safeParse(val)
      if (!result.success) {
        for (const issue of result.error.issues) {
          ctx.issues.push({ ...issue, input: ctx.value, continue: true })
        }
      }
    })
    .exactOptional(),
  short: z
    .any()
    .check((ctx) => {
      const val = ctx.value
      if (typeof val !== 'string') return
      const result = z.string().max(3).safeParse(val)
      if (!result.success) {
        for (const issue of result.error.issues) {
          ctx.issues.push({ ...issue, input: ctx.value, continue: true })
        }
      }
    })
    .exactOptional(),
  positive: z
    .any()
    .check((ctx) => {
      const val = ctx.value
      if (typeof val !== 'number') return
      const result = z.number().gt(0).safeParse(val)
      if (!result.success) {
        for (const issue of result.error.issues) {
          ctx.issues.push({ ...issue, input: ctx.value, continue: true })
        }
      }
    })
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
      TagsSchema,
      z.any().check((ctx) => {
        const val = ctx.value
        if (!globalThis.Array.isArray(val)) return
        const result = z.array(z.any()).min(1).safeParse(val)
        if (!result.success) {
          for (const issue of result.error.issues) {
            ctx.issues.push({ ...issue, input: ctx.value, continue: true })
          }
        }
      }) as z.ZodType<unknown>,
    )
    .exactOptional(),
  bounded: z
    .intersection(
      z.array(z.string()),
      z.any().check((ctx) => {
        const val = ctx.value
        if (!globalThis.Array.isArray(val)) return
        const result = z.array(z.any()).max(1).safeParse(val)
        if (!result.success) {
          for (const issue of result.error.issues) {
            ctx.issues.push({ ...issue, input: ctx.value, continue: true })
          }
        }
      }) as z.ZodType<unknown>,
    )
    .exactOptional(),
})

export type Untyped = z.infer<typeof UntypedSchema>
