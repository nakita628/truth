import * as v from 'valibot'

export const Schema = v.pipe(
  v.looseObject({
    a: v.exactOptional(v.number()),
    kind: v.exactOptional(v.string()),
    constructor: v.optional(
      v.pipe(
        v.unknown(),
        v.transform((input) => (typeof input === 'function' ? undefined : input)),
      ),
    ),
  }),
  v.transform((input) => {
    if (input['constructor'] === undefined) delete input['constructor']
    return input
  }),
  v.check((input) =>
    (($ifPassed) =>
      globalThis.Object.keys(input).every(
        (key) =>
          ['a', 'kind'].includes(key) ||
          ($ifPassed && ['flag', 'x'].includes(key)) ||
          (!$ifPassed && ['y'].includes(key)) ||
          (globalThis.Object.hasOwn(input, 'a') && ['b'].includes(key)) ||
          (globalThis.Object.hasOwn(input, 'constructor') && ['c2'].includes(key)),
      ))(
      v.safeParse(v.object({ kind: v.literal('x'), flag: v.exactOptional(v.literal(true)) }), input)
        .success,
    ),
  ),
  v.check(
    (input) =>
      !globalThis.Object.hasOwn(input, 'a') ||
      v.safeParse(v.object({ b: v.exactOptional(v.number()) }), input).success,
  ),
  v.check(
    (input) =>
      !globalThis.Object.hasOwn(input, 'constructor') ||
      v.safeParse(v.object({ c2: v.exactOptional(v.number()) }), input).success,
  ),
  v.check(
    (input) =>
      !v.safeParse(
        v.object({ kind: v.literal('x'), flag: v.exactOptional(v.literal(true)) }),
        input,
      ).success || v.safeParse(v.object({ x: v.exactOptional(v.number()) }), input).success,
  ),
  v.check(
    (input) =>
      v.safeParse(v.object({ kind: v.literal('x'), flag: v.exactOptional(v.literal(true)) }), input)
        .success || v.safeParse(v.object({ y: v.exactOptional(v.number()) }), input).success,
  ),
)

export type SchemaOutput = v.InferOutput<typeof Schema>
