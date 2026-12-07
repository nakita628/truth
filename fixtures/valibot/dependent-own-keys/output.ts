import * as v from 'valibot'

export const OwnKeys = v.partial(
  v.object({
    dep: v.pipe(
      v.partial(v.looseObject({ a: v.string() })),
      v.check(
        (input) =>
          !globalThis.Object.hasOwn(input, "it's") ||
          globalThis.Object.hasOwn(input, 'back\\slash'),
      ),
      v.check(
        (input) =>
          !globalThis.Object.hasOwn(input, 'toString') ||
          v.safeParse(v.object({ x: v.pipe(v.number(), v.integer()) }), input).success,
      ),
    ),
    req: v.pipe(
      v.looseObject({}),
      v.check((input) => ['toString'].every((key) => globalThis.Object.hasOwn(input, key))),
    ),
  }),
)

export type OwnKeysOutput = v.InferOutput<typeof OwnKeys>
