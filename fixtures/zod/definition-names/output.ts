import * as z from 'zod'

const _2FaSchema = z.int()

const Address2Schema = z.object({ street: z.string().exactOptional() })

const Address2SchemaSchema = z.string()

const TreeNodeSchema = z.object({
  get children() {
    return z.array(TreeNodeSchema).exactOptional()
  },
})

const UserNameSchema = z.string().min(1)

export const AccountHolderSchema = z.object({
  name: UserNameSchema,
  code: _2FaSchema.exactOptional(),
  home: Address2Schema.exactOptional(),
  work: Address2SchemaSchema.exactOptional(),
  tree: TreeNodeSchema.exactOptional(),
})

export type AccountHolder = z.infer<typeof AccountHolderSchema>
