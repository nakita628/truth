import * as v from 'valibot'

export const OwnKeys = v.object({
  dep: v.exactOptional(
    v.pipe(
      v.looseObject({ a: v.exactOptional(v.string()) }),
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
  ),
  req: v.exactOptional(
    v.pipe(
      v.looseObject({}),
      v.check((input) => ['toString'].every((key) => globalThis.Object.hasOwn(input, key))),
    ),
  ),
})

export type OwnKeysOutput = v.InferOutput<typeof OwnKeys>
