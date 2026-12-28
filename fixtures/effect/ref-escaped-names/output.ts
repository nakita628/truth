import { Schema } from 'effect'

const MNSchema = Schema.Number.check(Schema.isInt())

const PetsDogSchema = Schema.String

const P1qSchema = Schema.Boolean

type TreeNode = { readonly next?: TreeNode }

const TreeNodeSchema: Schema.Schema<TreeNode> = Schema.Struct({
  next: Schema.optionalKey(Schema.suspend(() => TreeNodeSchema)),
})

export const OwnerSchema = Schema.Struct({
  pet: Schema.optionalKey(PetsDogSchema),
  code: Schema.optionalKey(MNSchema),
  flag: Schema.optionalKey(P1qSchema),
  tree: Schema.optionalKey(TreeNodeSchema),
})

export type Owner = typeof OwnerSchema.Type
