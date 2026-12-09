import * as v from 'valibot'

export const Fallbacks = v.partial(
  v.object({
    tags: v.pipe(
      v.array(v.string(), 'bad tags'),
      v.minLength(1, 'bad tags'),
      v.maxLength(2, 'too many tags'),
      v.check((input) => new globalThis.Set(input).size === input.length, 'bad tags'),
    ),
    name: v.pipe(v.string('bad name'), v.minCodePoints(2, 'bad name')),
    code: v.pipe(v.string(), v.minCodePoints(2)),
  }),
)

export type FallbacksOutput = v.InferOutput<typeof Fallbacks>
