import * as v from 'valibot'

const ShortSchema = v.pipe(v.string(), v.maxCodePoints(2))

export const ParcelSchema = v.object({
  code: v.exactOptional(
    v.pipe(
      v.nullable(v.pipe(v.string(), v.minCodePoints(1))),
      v.check(
        (input) =>
          !v.safeParse(ShortSchema, input).success ||
          v.safeParse(
            v.pipe(
              v.any(),
              v.check(
                (input) =>
                  typeof input !== 'string' ||
                  v.safeParse(v.pipe(v.string(), v.regex(/^x/)), input).success,
              ),
            ),
            input,
          ).success,
      ),
    ),
  ),
  size: v.exactOptional(
    v.pipe(
      v.picklist(["child's", 'xs', 's', 'large']),
      v.check(
        (input) =>
          !v.safeParse(ShortSchema, input).success ||
          v.safeParse(v.pipe(v.string(), v.regex(/^x/)), input).success,
      ),
    ),
  ),
})

export type Parcel = v.InferOutput<typeof ParcelSchema>
