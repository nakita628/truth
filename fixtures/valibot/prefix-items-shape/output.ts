import * as v from 'valibot'

type _Tuples = {
  open?: [(string | undefined)?, (number | undefined)?, ...unknown[]]
  rest?: [(string | undefined)?, ...boolean[]]
  closed?: [(string | undefined)?, (number | undefined)?]
  pair?: [string, number]
  atLeast?: [string, (number | undefined)?, ...unknown[]]
  long?: [string, ...unknown[]]
  tree?: _Node
}

type _Node = [(string | undefined)?, (_Node | undefined)?]

const Node: v.GenericSchema<unknown, _Node> = v.union([
  v.strictTuple([v.string(), v.lazy(() => Node)]),
  v.strictTuple([v.string()]),
  v.strictTuple([]),
])

export const Tuples: v.GenericSchema<unknown, _Tuples> = v.object({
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
  tree: v.exactOptional(v.lazy(() => Node)),
})

export type TuplesOutput = v.InferOutput<typeof Tuples>
