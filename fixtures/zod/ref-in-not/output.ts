import * as z from 'zod'

const ShortSchema = z.string().max(2)

const TeamSchema = z.enum(['core', 'docs'])

export const TicketSchema = z.object({
  owner: z
    .any()
    .refine((val) => !z.object({ team: TeamSchema }).safeParse(val).success)
    .exactOptional(),
  reviewer: z
    .any()
    .refine((val) => !z.object({ team: TeamSchema }).safeParse(val).success)
    .nullable()
    .exactOptional(),
  title: z
    .enum(["it's open", 'closed', 'ab'])
    .refine((val) => !ShortSchema.safeParse(val).success)
    .exactOptional(),
  labels: z
    .array(z.string())
    .brand<'Labels'>()
    .refine((val) => !z.array(ShortSchema).min(1).safeParse(val).success)
    .exactOptional(),
})

export type Ticket = z.infer<typeof TicketSchema>
