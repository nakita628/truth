import * as v from 'valibot'

export const ExclusionsSchema = v.object({
  code: v.exactOptional(
    v.pipe(
      v.union([v.string(), v.number()]),
      v.check((input) => (input as unknown) !== 'root'),
    ),
  ),
  name: v.exactOptional(
    v.pipe(
      v.string(),
      v.minCodePoints(2),
      v.check((input) => !v.safeParse(v.pipe(v.string(), v.regex(/^x/)), input).success),
    ),
  ),
  pet: v.exactOptional(
    v.pipe(
      v.unknown(),
      v.check(
        (input) =>
          !v.safeParse(
            v.pipe(
              v.looseObject({}),
              v.check((input) => ['moo'].every((key) => globalThis.Object.hasOwn(input, key))),
            ),
            input,
          ).success,
        'a cow is no pet',
      ),
      v.union([v.object({ meow: v.string() }), v.object({ bark: v.string() })]),
    ),
  ),
  id: v.exactOptional(
    v.pipe(
      v.unknown(),
      v.check((input) => ![0, false].some((item) => item === input)),
      v.union([
        v.pipe(
          v.union([
            v.bigint(),
            v.pipe(v.number(), v.integer()),
            v.pipe(v.string(), v.regex(/^-?\d+$/)),
          ]),
          v.transform((input) => globalThis.BigInt(input)),
          v.minValue(-9223372036854775808n),
          v.maxValue(9223372036854775807n),
        ),
        v.boolean(),
      ]),
    ),
  ),
})

export type Exclusions = v.InferOutput<typeof ExclusionsSchema>
