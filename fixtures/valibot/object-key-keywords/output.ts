import * as v from 'valibot'

export const KeyChecks = v.partial(
  v.object({
    counted: v.pipe(
      v.partial(v.looseObject({})),
      v.check((input) => Object.keys(input).length >= 2),
    ),
    loose: v.pipe(
      v.partial(v.looseObject({})),
      v.check((input) => Object.keys(input).length <= 1),
    ),
    dep: v.pipe(
      v.partial(v.looseObject({})),
      v.check((input) => !Object.hasOwn(input, 'a') || Object.hasOwn(input, 'b')),
    ),
    open: v.looseObject({}),
    strings: v.pipe(
      v.partial(v.looseObject({})),
      v.check((input) => Object.keys(input).length >= 1),
      v.check((input) =>
        Object.values(input).every((value) => v.safeParse(v.string(), value).success),
      ),
    ),
    letters: v.pipe(
      v.partial(v.looseObject({})),
      v.check((input) =>
        ((re0) =>
          Object.entries(input).every(
            ([key, value]) => !re0.test(key) || v.safeParse(v.string(), value).success,
          ))(new RegExp('^\\p{L}+$', 'u')),
      ),
      v.check((input) =>
        ((re0) => Object.keys(input).every((key) => re0.test(key)))(new RegExp('^\\p{L}+$', 'u')),
      ),
    ),
  }),
)

export type KeyChecksOutput = v.InferOutput<typeof KeyChecks>
