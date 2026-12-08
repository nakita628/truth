import * as v from 'valibot'

export const Patterns = v.partial(
  v.object({
    action: v.pipe(v.string(), v.regex(/^(pay|details)$/i)),
    text: v.pipe(v.string(), v.regex(/^a.b$/s)),
    lines: v.pipe(v.string(), v.regex(/^end$/im)),
    mime: v.pipe(v.string(), v.regex(/^(?<type>[a-z]+)\/\k<type>$/)),
    name: v.pipe(v.string(), v.regex(/^([A-Za-z]|\p{Letter})*$/u)),
    script: v.pipe(v.string(), v.regex(/^\p{Script=Latin}+$/u)),
    printable: v.pipe(v.string(), v.regex(/^[\x20-\x7E]+$/)),
    token: v.pipe(v.string(), v.regex(/^[a-zA-Z0-9_-]+$/)),
    symbols: v.pipe(v.string(), v.regex(/^[^a-zA-Z0-9]+$/)),
  }),
)

export type PatternsOutput = v.InferOutput<typeof Patterns>
