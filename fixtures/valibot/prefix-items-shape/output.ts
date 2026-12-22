import * as v from 'valibot'

type Node = [(string | undefined)?, (Node | undefined)?]

const NodeSchema: v.GenericSchema<unknown, Node> = v.union([
  v.strictTuple([v.string(), v.lazy(() => NodeSchema)]),
  v.strictTuple([v.string()]),
  v.strictTuple([]),
])

export const TuplesSchema = v.object({
  open: v.exactOptional(
    v.union([
      v.looseTuple([v.string(), v.pipe(v.number(), v.integer())]),
      v.strictTuple([v.string()]),
      v.strictTuple([]),
    ]),
  ),
  rest: v.exactOptional(v.union([v.tupleWithRest([v.string()], v.boolean()), v.strictTuple([])])),
  closed: v.exactOptional(
    v.union([
      v.strictTuple([v.string(), v.pipe(v.number(), v.integer())]),
      v.strictTuple([v.string()]),
      v.strictTuple([]),
    ]),
  ),
  pair: v.exactOptional(v.strictTuple([v.string(), v.pipe(v.number(), v.integer())])),
  atLeast: v.exactOptional(
    v.union([
      v.looseTuple([v.string(), v.pipe(v.number(), v.integer())]),
      v.strictTuple([v.string()]),
    ]),
  ),
  long: v.exactOptional(v.pipe(v.looseTuple([v.string()]), v.minLength(2), v.maxLength(3))),
  tree: v.exactOptional(NodeSchema),
})

export type Tuples = v.InferOutput<typeof TuplesSchema>
