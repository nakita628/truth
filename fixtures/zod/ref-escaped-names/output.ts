import * as z from 'zod'

const MNSchema = z.int()

const PetsDogSchema = z.string()

const P1qSchema = z.boolean()

const TreeNodeSchema = z.object({
  get next() {
    return TreeNodeSchema.exactOptional()
  },
})

export const OwnerSchema = z.object({
  pet: PetsDogSchema.exactOptional(),
  code: MNSchema.exactOptional(),
  flag: P1qSchema.exactOptional(),
  tree: TreeNodeSchema.exactOptional(),
})

export type Owner = z.infer<typeof OwnerSchema>
