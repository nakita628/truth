import * as v from 'valibot'

type _Item = { detail?: _D & { comment?: string; id?: bigint } }

type _D = { text?: string }

const D: v.GenericSchema<unknown, _D> = v.object({ text: v.exactOptional(v.string()) })

export const Item: v.GenericSchema<unknown, _Item> = v.object({
  detail: v.exactOptional(
    v.intersect([
      v.lazy(() => D),
      v.object({
        comment: v.optional(v.string(), 'N/A'),
        id: v.exactOptional(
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
        ),
      }),
    ]),
  ),
})

export type ItemOutput = v.InferOutput<typeof Item>
