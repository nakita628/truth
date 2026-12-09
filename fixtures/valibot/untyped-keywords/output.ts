import * as v from 'valibot'

type _Untyped = {
  sized?: unknown
  listed?: unknown
  short?: unknown
  positive?: unknown
  mixed?: unknown
  refSized?: _Tags & unknown
  bounded?: string[] & unknown
}

type _Tags = string[]

const Tags: v.GenericSchema<unknown, _Tags> = v.array(v.string())

export const Untyped: v.GenericSchema<unknown, _Untyped> = v.object({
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
              v.check((input) => new globalThis.Set(input).size === input.length),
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
      v.lazy(() => Tags),
      v.pipe(
        v.any(),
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
        v.any(),
        v.check(
          (input) =>
            !globalThis.Array.isArray(input) ||
            v.safeParse(v.pipe(v.array(v.any()), v.maxLength(1)), input).success,
        ),
      ),
    ]),
  ),
})

export type UntypedOutput = v.InferOutput<typeof Untyped>
