import * as v from 'valibot'

export const MessagedSchema = v.object({
  n: v.exactOptional(
    v.pipe(
      v.any(),
      v.check(
        (input) => (typeof input !== 'number' && typeof input !== 'bigint') || input >= 5,
        'low',
      ),
      v.check(
        (input) => (typeof input !== 'number' && typeof input !== 'bigint') || input <= 9,
        'high',
      ),
    ),
  ),
  s: v.exactOptional(
    v.pipe(
      v.any(),
      v.check(
        (input) =>
          (typeof input !== 'string' || globalThis.Array.from(input).length >= 3) &&
          (typeof input !== 'string' || new globalThis.RegExp('^a').test(input)),
        'bad',
      ),
    ),
  ),
})

export type Messaged = v.InferOutput<typeof MessagedSchema>
