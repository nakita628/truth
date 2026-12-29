import * as v from 'valibot'

const TagsSchema = v.array(v.string())

export const UntypedSchema = v.object({
  sized: v.exactOptional(
    v.pipe(
      v.any(),
      v.check(
        (input) =>
          !globalThis.Array.isArray(input) ||
          v.safeParse(
            v.pipe(
              v.array(v.any()),
              v.minLength(1),
              v.maxLength(2),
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
            input,
          ).success,
      ),
    ),
  ),
  listed: v.exactOptional(
    v.pipe(
      v.any(),
      v.check(
        (input) =>
          !globalThis.Array.isArray(input) || v.safeParse(v.array(v.string()), input).success,
      ),
    ),
  ),
  short: v.exactOptional(
    v.pipe(
      v.any(),
      v.check(
        (input) =>
          typeof input !== 'string' ||
          v.safeParse(v.pipe(v.string(), v.maxCodePoints(3)), input).success,
      ),
    ),
  ),
  positive: v.exactOptional(
    v.pipe(
      v.any(),
      v.check(
        (input) =>
          typeof input !== 'number' || v.safeParse(v.pipe(v.number(), v.gtValue(0)), input).success,
      ),
    ),
  ),
  mixed: v.exactOptional(
    v.pipe(
      v.any(),
      v.check(
        (input) =>
          (!globalThis.Array.isArray(input) ||
            v.safeParse(v.pipe(v.array(v.any()), v.minLength(1)), input).success) &&
          (typeof input !== 'string' ||
            v.safeParse(v.pipe(v.string(), v.minCodePoints(2)), input).success),
        'Too small',
      ),
    ),
  ),
  refSized: v.exactOptional(
    v.intersect([
      TagsSchema,
      v.pipe(
        v.unknown(),
        v.check(
          (input) =>
            !globalThis.Array.isArray(input) ||
            v.safeParse(v.pipe(v.array(v.any()), v.minLength(1)), input).success,
        ),
      ),
    ]),
  ),
  bounded: v.exactOptional(
    v.intersect([
      v.array(v.string()),
      v.pipe(
        v.unknown(),
        v.check(
          (input) =>
            !globalThis.Array.isArray(input) ||
            v.safeParse(v.pipe(v.array(v.any()), v.maxLength(1)), input).success,
        ),
      ),
    ]),
  ),
})

export type Untyped = v.InferOutput<typeof UntypedSchema>
