import * as v from 'valibot'

export const PatternSchema = v.object({
  word: v.exactOptional(v.pipe(v.string(), v.regex(/^(pay|details)$/i))),
  phone: v.exactOptional(v.pipe(v.string(), v.regex(/^\d{3}\-\d{4}$/))),
  snake: v.exactOptional(v.pipe(v.string(), v.regex(/^[a-z]+\_[a-z]+$/))),
  mail: v.exactOptional(v.pipe(v.string(), v.regex(/^\w+\@\w+$/))),
  brace: v.exactOptional(v.pipe(v.string(), v.regex(/^{a}$/))),
  square: v.exactOptional(v.pipe(v.string(), v.regex(/^a]$/))),
  headers: v.exactOptional(
    v.pipe(
      v.looseObject({}),
      v.check((input) =>
        ((re) => globalThis.Object.keys(input).every((key) => re.test(key)))(
          new globalThis.RegExp('^x-', 'i'),
        ),
      ),
    ),
  ),
  fields: v.exactOptional(
    v.pipe(
      v.record(v.string(), v.unknown()),
      v.check((input) =>
        (($re0: globalThis.RegExp | undefined) =>
          globalThis.Object.entries(input).every(
            ([key, value]) =>
              !($re0 ??= new globalThis.RegExp('^x\\_')).test(key) ||
              v.safeParse(v.string(), value).success,
          ))(undefined),
      ),
    ),
  ),
})

export type Pattern = v.InferOutput<typeof PatternSchema>
