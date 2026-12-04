import * as v from 'valibot'

export const Astral = v.partial(
  v.object({
    text: v.pipe(v.string(), v.regex(/^[😀-😂]+$/u)),
    keys: v.pipe(
      v.partial(v.looseObject({})),
      v.check((input) =>
        ((re) => Object.keys(input).every((key) => re.test(key)))(new RegExp('^[😀-😂]+$', 'u')),
      ),
    ),
  }),
)

export type AstralOutput = v.InferOutput<typeof Astral>
