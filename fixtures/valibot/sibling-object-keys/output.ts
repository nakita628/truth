import * as v from 'valibot'

export const SiblingsSchema = v.object({
  bare: v.exactOptional(
    v.intersect([
      v.union([
        v.string(),
        v.number(),
        v.boolean(),
        v.null(),
        v.array(v.any()),
        v.bigint(),
        v.looseObject({ a: v.exactOptional(v.string()) }),
      ]),
      v.object({}),
    ]),
  ),
  required: v.exactOptional(v.intersect([v.looseObject({ a: v.string() }), v.object({})])),
  numberOrObject: v.exactOptional(
    v.intersect([
      v.union([
        v.string(),
        v.number(),
        v.boolean(),
        v.null(),
        v.array(v.any()),
        v.bigint(),
        v.looseObject({ a: v.exactOptional(v.string()) }),
      ]),
      v.union([v.number(), v.object({})]),
    ]),
  ),
  stringOrObject: v.exactOptional(
    v.intersect([
      v.union([
        v.string(),
        v.number(),
        v.boolean(),
        v.null(),
        v.array(v.any()),
        v.bigint(),
        v.looseObject({ a: v.exactOptional(v.string()) }),
      ]),
      v.union([v.string(), v.object({})]),
    ]),
  ),
  either: v.exactOptional(
    v.intersect([
      v.pipe(
        v.looseObject({}),
        v.check((input) => ['kind'].every((key) => globalThis.Object.hasOwn(input, key))),
      ),
      v.union([v.object({ a: v.string() }), v.object({ b: v.string() })]),
    ]),
  ),
})

export type Siblings = v.InferOutput<typeof SiblingsSchema>
