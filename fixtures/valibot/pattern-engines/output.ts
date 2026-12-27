import * as v from 'valibot'

export const PatternsSchema = v.object({
  action: v.exactOptional(v.pipe(v.string(), v.regex(/^(pay|details)$/i))),
  text: v.exactOptional(v.pipe(v.string(), v.regex(/^a.b$/su))),
  lines: v.exactOptional(v.pipe(v.string(), v.regex(/^end$/im))),
  mime: v.exactOptional(v.pipe(v.string(), v.regex(/^(?<type>[a-z]+)\/\k<type>$/))),
  name: v.exactOptional(v.pipe(v.string(), v.regex(/^([A-Za-z]|\p{Letter})*$/u))),
  script: v.exactOptional(v.pipe(v.string(), v.regex(/^\p{Script=Latin}+$/u))),
  printable: v.exactOptional(v.pipe(v.string(), v.regex(/^[\x20-\x7E]+$/))),
  token: v.exactOptional(v.pipe(v.string(), v.regex(/^[a-zA-Z0-9_-]+$/))),
  symbols: v.exactOptional(v.pipe(v.string(), v.regex(/^[^a-zA-Z0-9]+$/u))),
})

export type Patterns = v.InferOutput<typeof PatternsSchema>
