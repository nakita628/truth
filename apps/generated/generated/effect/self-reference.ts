import { Schema } from 'effect'

type Node = { readonly name: string; readonly children?: readonly Node[] }

const NodeSchema: Schema.Schema<Node> = Schema.StructWithRest(
  Schema.Struct({
    name: Schema.String,
    children: Schema.optionalKey(Schema.Array(Schema.suspend(() => NodeSchema))),
  }),
  [Schema.Record(Schema.String, Schema.Unknown)],
).check(
  Schema.makeFilter((input) =>
    globalThis.Object.keys(input).every((key) => ['name', 'children'].includes(key)),
  ),
)

export const Schema_ = NodeSchema
