import * as v from 'valibot'

export const FallbacksSchema = v.object({
  tags: v.exactOptional(
    v.pipe(
      v.array(v.string(), 'bad tags'),
      v.minLength(1, 'bad tags'),
      v.maxLength(2, 'too many tags'),
      v.check((input) => new globalThis.Set(input).size === input.length, 'bad tags'),
    ),
  ),
  name: v.exactOptional(v.pipe(v.string('bad name'), v.minCodePoints(2, 'bad name'))),
  code: v.exactOptional(v.pipe(v.string(), v.minCodePoints(2))),
})

export type Fallbacks = v.InferOutput<typeof FallbacksSchema>
