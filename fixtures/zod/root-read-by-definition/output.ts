import * as z from 'zod'

const ColorSchema = z.enum(['red', 'blue'])

type Zoo = Animal[]

const ZooSchema: z.ZodType<Zoo> = z.array(z.lazy(() => AnimalSchema))

const TownSchema = z.object({ zoo: ZooSchema.exactOptional() })

export type Animal = { name: string; color?: z.infer<typeof ColorSchema> }

export const AnimalSchema: z.ZodType<Animal> = z.object({
  name: z.string(),
  color: ColorSchema.exactOptional(),
})
