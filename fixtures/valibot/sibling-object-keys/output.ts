import * as v from 'valibot'

export const Siblings = v.partial(
  v.object({
    bare: v.intersect([
      v.union([v.nullable(v.string()), v.partial(v.looseObject({ a: v.string() }))]),
      v.object({}),
    ]),
    required: v.intersect([v.looseObject({ a: v.string() }), v.object({})]),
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
