import * as v from 'valibot'

const ShortSchema = v.pipe(v.string(), v.maxCodePoints(2))

const TeamSchema = v.picklist(['core', 'docs'])

export const TicketSchema = v.object({
  owner: v.exactOptional(
    v.custom<unknown>((input) => !v.safeParse(v.object({ team: TeamSchema }), input).success),
  ),
  reviewer: v.exactOptional(
    v.nullable(
      v.custom<unknown>((input) => !v.safeParse(v.object({ team: TeamSchema }), input).success),
    ),
  ),
  title: v.exactOptional(
    v.pipe(
      v.picklist(["it's open", 'closed', 'ab']),
      v.check((input) => !v.safeParse(ShortSchema, input).success),
    ),
  ),
  labels: v.exactOptional(
    v.pipe(
      v.array(v.string()),
      v.brand('Labels'),
      v.check((input) => !v.safeParse(v.pipe(v.array(ShortSchema), v.minLength(1)), input).success),
    ),
  ),
})

export type Ticket = v.InferOutput<typeof TicketSchema>
