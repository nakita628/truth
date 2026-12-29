import * as v from 'valibot'

const TextSchema = v.string()

export const LengthsSchema = v.object({
  max: v.exactOptional(v.pipe(v.string(), v.maxCodePoints(1))),
  min: v.exactOptional(v.pipe(v.string(), v.minCodePoints(2))),
  nonEmpty: v.exactOptional(v.pipe(v.string(), v.minCodePoints(1))),
  empty: v.exactOptional(v.pipe(v.string(), v.maxCodePoints(0))),
  exact: v.exactOptional(v.pipe(v.string(), v.codePoints(2))),
  messages: v.exactOptional(
    v.pipe(v.string(), v.minCodePoints(2, 'too short'), v.maxCodePoints(3, 'too long')),
  ),
  member: v.exactOptional(
    v.intersect([
      TextSchema,
      v.pipe(
        v.unknown(),
        v.check((input) => typeof input !== 'string' || globalThis.Array.from(input).length <= 1),
      ),
    ]),
  ),
})

export type Lengths = v.InferOutput<typeof LengthsSchema>
