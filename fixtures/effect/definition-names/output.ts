import { Schema } from 'effect'

const _2FaSchema = Schema.Number.check(Schema.isInt())

const Address2Schema = Schema.Struct({ street: Schema.optionalKey(Schema.String) })

const Address2SchemaSchema = Schema.String

type TreeNode = { readonly children?: readonly TreeNode[] }

const TreeNodeSchema: Schema.Schema<TreeNode> = Schema.Struct({
  children: Schema.optionalKey(Schema.Array(Schema.suspend(() => TreeNodeSchema))),
})

const UserNameSchema = Schema.String.check(Schema.isMinCodePoints(1))

export const AccountHolderSchema = Schema.Struct({
  name: UserNameSchema,
  code: Schema.optionalKey(_2FaSchema),
  home: Schema.optionalKey(Address2Schema),
  work: Schema.optionalKey(Address2SchemaSchema),
  tree: Schema.optionalKey(TreeNodeSchema),
})

export type AccountHolder = typeof AccountHolderSchema.Type
