import * as v from 'valibot'

export const TaggedSchema = v.pipe(
  v.looseObject({ name: v.string() }),
  v.check((input) =>
    (($re0: globalThis.RegExp | undefined) =>
      globalThis.Object.entries(input).every(
        ([key, value]) =>
          !($re0 ??= new globalThis.RegExp('^x-')).test(key) ||
          v.safeParse(v.string(), value).success,
      ))(undefined),
  ),
  v.check((input) =>
    (($re0: globalThis.RegExp | undefined) =>
      globalThis.Object.entries(input).every(
        ([key, value]) =>
          ['name'].includes(key) ||
          ($re0 ??= new globalThis.RegExp('^x-')).test(key) ||
          v.safeParse(v.pipe(v.number(), v.integer()), value).success,
      ))(undefined),
  ),
)

export type Tagged = v.InferOutput<typeof TaggedSchema>
