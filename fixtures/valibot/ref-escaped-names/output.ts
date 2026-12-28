import * as v from 'valibot'

const MNSchema = v.pipe(v.number(), v.integer())

const PetsDogSchema = v.string()

const P1qSchema = v.boolean()

type TreeNode = { next?: TreeNode }

const TreeNodeSchema: v.GenericSchema<unknown, TreeNode> = v.object({
  next: v.exactOptional(v.lazy(() => TreeNodeSchema)),
})

export const OwnerSchema = v.object({
  pet: v.exactOptional(PetsDogSchema),
  code: v.exactOptional(MNSchema),
  flag: v.exactOptional(P1qSchema),
  tree: v.exactOptional(TreeNodeSchema),
})

export type Owner = v.InferOutput<typeof OwnerSchema>
