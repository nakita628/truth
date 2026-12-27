import { Type, type Static } from 'typebox'

export const PatternsSchema = Type.Object({
  action: Type.Optional(Type.String({ pattern: /^(pay|details)$/iu })),
  text: Type.Optional(Type.String({ pattern: /^a.b$/su })),
  lines: Type.Optional(Type.String({ pattern: /^end$/imu })),
  mime: Type.Optional(Type.String({ pattern: '^(?<type>[a-z]+)/\\k<type>$' })),
  name: Type.Optional(Type.String({ pattern: '^([A-Za-z]|\\p{Letter})*$' })),
  script: Type.Optional(Type.String({ pattern: '^\\p{Script=Latin}+$' })),
  printable: Type.Optional(Type.String({ pattern: '^[\\x20-\\x7E]+$' })),
  token: Type.Optional(Type.String({ pattern: '^[a-zA-Z0-9_-]+$' })),
  symbols: Type.Optional(Type.String({ pattern: '^[^a-zA-Z0-9]+$' })),
})

export type Patterns = Static<typeof PatternsSchema>
