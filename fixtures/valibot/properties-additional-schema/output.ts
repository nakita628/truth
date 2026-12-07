import * as v from 'valibot'

export const Tagged = v.pipe(
  v.looseObject({ name: v.string() }),
  v.check((input) =>
    (($re0: RegExp | undefined) =>
      Object.entries(input).every(
        ([key, value]) =>
          !($re0 ??= new RegExp('^x-')).test(key) || v.safeParse(v.string(), value).success,
      ))(undefined),
  ),
  v.check((input) =>
    (($re0: RegExp | undefined) =>
      Object.entries(input).every(
        ([key, value]) =>
          ['name'].includes(key) ||
          ($re0 ??= new RegExp('^x-')).test(key) ||
          v.safeParse(v.pipe(v.number(), v.integer()), value).success,
      ))(undefined),
  ),
)

export type TaggedOutput = v.InferOutput<typeof Tagged>
