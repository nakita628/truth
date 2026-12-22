import * as v from 'valibot'

export const PatternMapSchema = v.pipe(
  v.record(v.string(), v.unknown()),
  v.check((input) =>
    (($re0: globalThis.RegExp | undefined) =>
      globalThis.Object.entries(input).every(
        ([key, value]) =>
          !($re0 ??= new globalThis.RegExp('^S')).test(key) ||
          v.safeParse(v.string(), value).success,
      ))(undefined),
  ),
  v.check((input) =>
    (($re0: globalThis.RegExp | undefined) =>
      globalThis.Object.entries(input).every(
        ([key, value]) =>
          !($re0 ??= new globalThis.RegExp('^I')).test(key) ||
          v.safeParse(v.pipe(v.number(), v.integer()), value).success,
      ))(undefined),
  ),
)

export type PatternMap = v.InferOutput<typeof PatternMapSchema>
