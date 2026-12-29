import * as v from 'valibot'

export const BesideSchema = v.object({
  batch: v.exactOptional(
    v.intersect([
      v.pipe(v.array(v.object({ sku: v.string() })), v.minLength(1)),
      v.union([
        v.pipe(
          v.any(),
          v.check(
            (input) =>
              !globalThis.Array.isArray(input) ||
              v.safeParse(v.pipe(v.array(v.any()), v.maxLength(1)), input).success,
          ),
        ),
        v.pipe(
          v.any(),
          v.check(
            (input) =>
              !globalThis.Array.isArray(input) ||
              v.safeParse(v.pipe(v.array(v.any()), v.minLength(3)), input).success,
          ),
        ),
      ]) as v.GenericSchema<unknown>,
    ]),
  ),
  code: v.exactOptional(
    v.intersect([
      v.string('a code'),
      v.union(
        [
          v.pipe(
            v.any(),
            v.check(
              (input) =>
                typeof input !== 'string' ||
                v.safeParse(v.pipe(v.string(), v.maxCodePoints(1)), input).success,
            ),
          ),
          v.pipe(
            v.any(),
            v.check(
              (input) =>
                typeof input !== 'string' ||
                v.safeParse(v.pipe(v.string(), v.minCodePoints(3)), input).success,
            ),
          ),
        ],
        'a code',
      ) as v.GenericSchema<unknown>,
    ]),
  ),
  level: v.exactOptional(
    v.intersect([
      v.pipe(v.number(), v.integer()),
      v.union([
        v.pipe(
          v.any(),
          v.check(
            (input) =>
              typeof input !== 'number' ||
              v.safeParse(v.pipe(v.number(), v.minValue(10)), input).success,
          ),
        ),
        v.pipe(
          v.any(),
          v.check(
            (input) =>
              typeof input !== 'number' ||
              v.safeParse(v.pipe(v.number(), v.maxValue(0)), input).success,
          ),
        ),
      ]) as v.GenericSchema<unknown>,
    ]),
  ),
  label: v.exactOptional(v.intersect([v.union([v.literal('cover'), v.boolean()]), v.string()])),
  kind: v.exactOptional(v.union([v.literal('a'), v.literal('b')])),
})

export type Beside = v.InferOutput<typeof BesideSchema>
