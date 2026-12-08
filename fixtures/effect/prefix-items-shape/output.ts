import { Schema } from 'effect'

type _Tuples = {
  readonly open?: readonly [(string | undefined)?, (number | undefined)?, ...unknown[]]
  readonly rest?: readonly [(string | undefined)?, ...boolean[]]
  readonly closed?: readonly [(string | undefined)?, (number | undefined)?]
  readonly pair?: readonly [string, number]
  readonly atLeast?: readonly [string, (number | undefined)?, ...unknown[]]
  readonly long?: readonly [string, ...unknown[]]
  readonly tree?: _Node
}

type _Node = readonly [(string | undefined)?, (_Node | undefined)?]

const Node: Schema.Schema<_Node> = Schema.Tuple([
  Schema.optionalKey(Schema.String),
  Schema.optionalKey(Schema.suspend(() => Node)),
])

export const Tuples: Schema.Schema<_Tuples> = Schema.Struct({
  open: Schema.optionalKey(
    Schema.TupleWithRest(
      Schema.Tuple([
        Schema.optionalKey(Schema.String),
        Schema.optionalKey(Schema.Number.check(Schema.isInt())),
      ]),
      [Schema.Unknown],
    ),
  ),
  rest: Schema.optionalKey(
    Schema.TupleWithRest(Schema.Tuple([Schema.optionalKey(Schema.String)]), [Schema.Boolean]),
  ),
  closed: Schema.optionalKey(
    Schema.Tuple([
      Schema.optionalKey(Schema.String),
      Schema.optionalKey(Schema.Number.check(Schema.isInt())),
    ]),
  ),
  pair: Schema.optionalKey(Schema.Tuple([Schema.String, Schema.Number.check(Schema.isInt())])),
  atLeast: Schema.optionalKey(
    Schema.TupleWithRest(
      Schema.Tuple([Schema.String, Schema.optionalKey(Schema.Number.check(Schema.isInt()))]),
      [Schema.Unknown],
    ),
  ),
  long: Schema.optionalKey(
    Schema.TupleWithRest(Schema.Tuple([Schema.String]), [Schema.Unknown]).check(
      Schema.isMinLength(2),
      Schema.isMaxLength(3),
    ),
  ),
  tree: Schema.optionalKey(Schema.suspend(() => Node)),
})

export type Tuples = typeof Tuples.Type
