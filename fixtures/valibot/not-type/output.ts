import * as v from 'valibot'

export const Schema = v.object({
  review_target: v.exactOptional(
    v.union([
      v.pipe(
        v.string(),
        v.minCodePoints(1),
        v.maxCodePoints(96),
        v.check(
          (input) =>
            !v.safeParse(
              v.pipe(
                v.any(),
                v.check(
                  (input) =>
                    typeof input !== 'string' ||
                    v.safeParse(v.pipe(v.string(), v.regex(/[^A-Za-z0-9_]/)), input).success,
                ),
              ),
              input,
            ).success,
        ),
      ),
      v.null(),
    ]),
  ),
  id: v.pipe(
    v.nullable(v.string()),
    v.check((input) => !['root'].some((item) => item === input)),
  ),
})

export type SchemaOutput = v.InferOutput<typeof Schema>
