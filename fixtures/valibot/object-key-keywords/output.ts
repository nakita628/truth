import * as v from 'valibot'

export const KeyChecksSchema = v.object({
  counted: v.exactOptional(
    v.pipe(
      v.looseObject({}),
      v.check((input) => globalThis.Object.keys(input).length >= 2),
    ),
  ),
  loose: v.exactOptional(
    v.pipe(
      v.looseObject({}),
      v.check((input) => globalThis.Object.keys(input).length <= 1),
    ),
  ),
  dep: v.exactOptional(
    v.pipe(
      v.looseObject({}),
      v.check(
        (input) => !globalThis.Object.hasOwn(input, 'a') || globalThis.Object.hasOwn(input, 'b'),
      ),
    ),
  ),
  open: v.exactOptional(v.looseObject({})),
  strings: v.exactOptional(
    v.pipe(
      v.looseObject({}),
      v.check((input) => globalThis.Object.keys(input).length >= 1),
      v.check((input) =>
        globalThis.Object.values(input).every((value) => v.safeParse(v.string(), value).success),
      ),
    ),
  ),
  letters: v.exactOptional(
    v.pipe(
      v.looseObject({}),
      v.check((input) =>
        (($re0: globalThis.RegExp | undefined) =>
          globalThis.Object.entries(input).every(
            ([key, value]) =>
              !($re0 ??= new globalThis.RegExp('^\\p{L}+$', 'u')).test(key) ||
              v.safeParse(v.string(), value).success,
          ))(undefined),
      ),
      v.check((input) =>
        (($re0: globalThis.RegExp | undefined) =>
          globalThis.Object.keys(input).every((key) =>
            ($re0 ??= new globalThis.RegExp('^\\p{L}+$', 'u')).test(key),
          ))(undefined),
      ),
    ),
  ),
})

export type KeyChecks = v.InferOutput<typeof KeyChecksSchema>
