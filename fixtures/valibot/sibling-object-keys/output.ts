import * as v from 'valibot'

export const Siblings = v.partial(
  v.object({
    bare: v.pipe(
      v.any(),
      v.check(
        (input) =>
          v.safeParse(
            v.union([
              v.string(),
              v.number(),
              v.boolean(),
              v.null(),
              v.array(v.any()),
              v.bigint(),
              v.partial(v.looseObject({ a: v.string() })),
            ]),
            input,
          ).success,
      ),
      v.object({}),
    ),
    required: v.intersect([v.looseObject({ a: v.string() }), v.object({})]),
    numberOrObject: v.pipe(
      v.any(),
      v.check(
        (input) =>
          v.safeParse(
            v.union([
              v.string(),
              v.number(),
              v.boolean(),
              v.null(),
              v.array(v.any()),
              v.bigint(),
              v.partial(v.looseObject({ a: v.string() })),
            ]),
            input,
          ).success,
      ),
      v.union([v.number(), v.object({})]),
    ),
    stringOrObject: v.pipe(
      v.any(),
      v.check(
        (input) =>
          v.safeParse(
            v.union([
              v.string(),
              v.number(),
              v.boolean(),
              v.null(),
              v.array(v.any()),
              v.bigint(),
              v.partial(v.looseObject({ a: v.string() })),
            ]),
            input,
          ).success,
      ),
      v.union([v.string(), v.object({})]),
    ),
    either: v.intersect([
      v.pipe(
        v.looseObject({}),
        v.check((input) => ['kind'].every((key) => Object.hasOwn(input, key))),
      ),
      v.union([v.object({ a: v.string() }), v.object({ b: v.string() })]),
    ]),
  }),
)

export type SiblingsOutput = v.InferOutput<typeof Siblings>
