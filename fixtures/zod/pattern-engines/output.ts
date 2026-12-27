import * as z from 'zod'

export const PatternsSchema = z.object({
  action: z
    .string()
    .regex(/^(pay|details)$/i)
    .exactOptional(),
  text: z.string().regex(/^a.b$/su).exactOptional(),
  lines: z.string().regex(/^end$/im).exactOptional(),
  mime: z
    .string()
    .regex(/^(?<type>[a-z]+)\/\k<type>$/)
    .exactOptional(),
  name: z
    .string()
    .regex(/^([A-Za-z]|\p{Letter})*$/u)
    .exactOptional(),
  script: z
    .string()
    .regex(/^\p{Script=Latin}+$/u)
    .exactOptional(),
  printable: z
    .string()
    .regex(/^[\x20-\x7E]+$/)
    .exactOptional(),
  token: z
    .string()
    .regex(/^[a-zA-Z0-9_-]+$/)
    .exactOptional(),
  symbols: z
    .string()
    .regex(/^[^a-zA-Z0-9]+$/u)
    .exactOptional(),
})

export type Patterns = z.infer<typeof PatternsSchema>
