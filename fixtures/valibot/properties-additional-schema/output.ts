import * as v from 'valibot'

export const Tagged = v.pipe(
  v.looseObject({ name: v.string() }),
  v.check((input) =>
    ((re0) =>
      Object.entries(input).every(
        ([key, value]) => !re0.test(key) || v.safeParse(v.string(), value).success,
      ))(new RegExp('^x-')),
  ),
  v.check((input) =>
    ((re0) =>
      Object.entries(input).every(
        ([key, value]) =>
          ['name'].includes(key) ||
          re0.test(key) ||
          v.safeParse(v.pipe(v.number(), v.integer()), value).success,
      ))(new RegExp('^x-')),
  ),
)

export type TaggedOutput = v.InferOutput<typeof Tagged>
