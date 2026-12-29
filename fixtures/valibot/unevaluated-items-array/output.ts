import * as v from 'valibot'

export const OrderSchema = v.object({
  lines: v.exactOptional(v.array(v.object({ sku: v.string() }))),
  none: v.exactOptional(v.array(v.never())),
  closed: v.exactOptional(v.array(v.never())),
  open: v.exactOptional(v.array(v.any())),
  tagged: v.exactOptional(
    v.pipe(
      v.array(v.union([v.string(), v.number()])),
      v.check((input) => input.some((item) => v.safeParse(v.string(), item).success)),
    ),
  ),
  evaluated: v.exactOptional(
    v.intersect([
      v.array(v.any()),
      v.pipe(
        v.unknown(),
        v.check(
          (input) =>
            !globalThis.Array.isArray(input) || v.safeParse(v.array(v.string()), input).success,
        ),
      ),
    ]),
  ),
})

export type Order = v.InferOutput<typeof OrderSchema>
