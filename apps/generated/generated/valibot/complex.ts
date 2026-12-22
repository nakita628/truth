import * as v from 'valibot'

type E = { label?: string; reference?: E; flags?: string[]; meta?: { [key: string]: string } }

const ESchema: v.GenericSchema<unknown, E> = v.object({
  label: v.exactOptional(v.string()),
  reference: v.exactOptional(v.lazy(() => ESchema)),
  flags: v.exactOptional(
    v.pipe(
      v.array(v.string()),
      v.check((input) => new globalThis.Set(input).size === input.length),
    ),
  ),
  meta: v.exactOptional(v.record(v.string(), v.string())),
})

const DSchema = v.object({
  score: v.optional(v.pipe(v.number(), v.integer(), v.minValue(0), v.maxValue(100)), 50),
  extra: v.exactOptional(v.union([v.null(), ESchema])),
})

const BSchema = v.object({
  type: v.literal('B'),
  name: v.string(),
  detail: v.intersect([DSchema, v.object({ comment: v.optional(v.string(), 'N/A') })]),
})

const CSchema = v.object({
  type: v.literal('C'),
  entries: v.pipe(v.array(ESchema), v.minLength(1)),
})

export const ASchema = v.object({
  id: v.pipe(
    v.string(),
    v.regex(
      /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/,
    ),
  ),
  type: v.picklist(['B', 'C']),
  payload: v.union([BSchema, CSchema]),
})
