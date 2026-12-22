import * as v from 'valibot'

export const ConditionalsSchema = v.object({
  code: v.exactOptional(
    v.pipe(
      v.string(),
      v.check(
        (input) =>
          !v.safeParse(v.pipe(v.string(), v.maxCodePoints(1)), input).success ||
          v.safeParse(v.pipe(v.string(), v.regex(/^x$/)), input).success,
      ),
    ),
  ),
  level: v.exactOptional(
    v.pipe(
      v.number(),
      v.integer(),
      v.check(
        (input) =>
          !v.safeParse(v.pipe(v.number(), v.integer(), v.minValue(10)), input).success ||
          v.safeParse(v.pipe(v.number(), v.integer(), v.multipleOf(5)), input).success,
      ),
      v.check(
        (input) =>
          v.safeParse(v.pipe(v.number(), v.integer(), v.minValue(10)), input).success ||
          v.safeParse(v.pipe(v.number(), v.integer(), v.maxValue(3)), input).success,
      ),
    ),
  ),
  tags: v.exactOptional(
    v.pipe(
      v.array(v.number()),
      v.check(
        (input) =>
          !v.safeParse(v.pipe(v.array(v.any()), v.maxLength(1)), input).success ||
          v.safeParse(v.pipe(v.array(v.any()), v.minLength(1)), input).success,
      ),
    ),
  ),
})

export type Conditionals = v.InferOutput<typeof ConditionalsSchema>
