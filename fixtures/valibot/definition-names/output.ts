import * as v from 'valibot'

const _2FaSchema = v.pipe(v.number(), v.integer())

const Address2Schema = v.object({ street: v.exactOptional(v.string()) })

const Address2SchemaSchema = v.string()

type TreeNode = { children?: TreeNode[] }

const TreeNodeSchema: v.GenericSchema<unknown, TreeNode> = v.object({
  children: v.exactOptional(v.array(v.lazy(() => TreeNodeSchema))),
})

const UserNameSchema = v.pipe(v.string(), v.minCodePoints(1))

export const AccountHolderSchema = v.object({
  name: UserNameSchema,
  code: v.exactOptional(_2FaSchema),
  home: v.exactOptional(Address2Schema),
  work: v.exactOptional(Address2SchemaSchema),
  tree: v.exactOptional(TreeNodeSchema),
})

export type AccountHolder = v.InferOutput<typeof AccountHolderSchema>
