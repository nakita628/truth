import { Schema } from 'effect'

type Node = readonly [(string | undefined)?, (Node | undefined)?]

const NodeSchema: Schema.Schema<Node> = Schema.Tuple([
  Schema.optionalKey(Schema.String),
  Schema.optionalKey(Schema.suspend(() => NodeSchema)),
])

export const TuplesSchema = Schema.Struct({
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
  tree: Schema.optionalKey(NodeSchema),
})

export type Tuples = typeof TuplesSchema.Type
