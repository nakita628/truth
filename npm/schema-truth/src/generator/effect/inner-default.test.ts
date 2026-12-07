import { describe, expect, it } from 'vite-plus/test'

import { effect, hasOwnDecodingDefault } from './effect.js'

// Only a property's own default makes its key optional; one an inner field carries does not
// (#391).
describe('hasOwnDecodingDefault (#391)', () => {
  it.each<[string, boolean]>([
    ['Schema.String.pipe(Schema.withDecodingDefault(Effect.succeed("a")))', true],
    [
      'Schema.Boolean.pipe(Schema.withDecodingDefault(Effect.succeed(true))).annotate({description:"d"})',
      true,
    ],
    ['Schema.String.pipe(Schema.withDecodingDefaultType(Effect.succeed(")")))', true],
    [
      'Schema.Struct({c:Schema.String.pipe(Schema.withDecodingDefault(Effect.succeed("d")))})',
      false,
    ],
    ['Schema.String', false],
  ])('%s -> %s', (code, expected) => {
    expect(hasOwnDecodingDefault(code)).toBe(expected)
  })

  it('keeps an allOf property with an inner default optional', () => {
    expect(
      effect({
        type: 'object',
        properties: {
          p: {
            allOf: [
              { type: 'object', properties: { b: { type: 'string' } } },
              { type: 'object', properties: { c: { type: 'string', default: 'd' } } },
            ],
          },
        },
      }).startsWith('Schema.Struct({p:Schema.optionalKey('),
    ).toBe(true)
  })
})
