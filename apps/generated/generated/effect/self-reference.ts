import { Schema } from 'effect'

type _Schema_ = _Node

type _Node = { readonly name: string; readonly children?: readonly _Node[] }

const Node: Schema.Schema<_Node> = Schema.StructWithRest(
  Schema.Struct({
    name: Schema.String,
    children: Schema.optionalKey(Schema.Array(Schema.suspend(() => Node))),
  }),
  [Schema.Record(Schema.String, Schema.Unknown)],
).check(
  Schema.makeFilter((input) =>
    globalThis.Object.keys(input).every((key) => ['name', 'children'].includes(key)),
  ),
)

export const Schema_: Schema.Schema<_Schema_> = Schema.suspend(() => Node)
