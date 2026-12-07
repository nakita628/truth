import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../parser/index.js'
import { schemaToAjv } from './ajv/index.js'
import { schemaToArktype } from './arktype/index.js'
import { schemaToEffect } from './effect/index.js'
import { schemaToTypebox } from './typebox/index.js'
import { schemaToValibot } from './valibot/index.js'
import { schemaToYup } from './yup/index.js'
import { schemaToZod } from './zod/index.js'

const GENERATORS = {
  ajv: schemaToAjv,
  arktype: schemaToArktype,
  effect: schemaToEffect,
  typebox: schemaToTypebox,
  valibot: schemaToValibot,
  yup: schemaToYup,
  zod: schemaToZod,
}

/** A JSON document, parsed: `__proto__` is an own key wherever it is written. */
function parsed(text: string): JSONSchema {
  const value: JSONSchema = JSON.parse(text)
  return value
}

// A plain `__proto__:` key (quoted or not) in an object literal sets its prototype; only a
// computed key makes it an own property (#161).
describe('a __proto__ key is written as a computed key (#161)', () => {
  const property = parsed(
    '{"title":"P","type":"object","properties":{"__proto__":{"type":"string"}},"required":["__proto__"]}',
  )

  const { valibot: _valibot, ...ownKeyGenerators } = GENERATORS

  it.each(Object.entries(ownKeyGenerators))('%s: a property named __proto__', (_, generate) => {
    const code = generate(property)
    expect(code).toContain('["__proto__"]:')
    expect(code).not.toMatch(/[{,]"?__proto__"?:/u)
  })

  it('valibot: leaves a property named __proto__ out, since v.object would set the prototype', () => {
    const code = schemaToValibot(property)
    // It is left out of the entries, and of the copy a closed object reads (#281).
    expect(code).not.toMatch(/__proto__["']?:/u)
    expect(code).toContain('filter(([key])=>key!=="__proto__")')
  })

  it.each([
    ['zod', '{"enum":[{"__proto__":1},"a"]}', 'z.strictObject({["__proto__"]:'],
    [
      'zod',
      '{"oneOf":[{"$ref":"#/$defs/A"}],"discriminator":{"propertyName":"__proto__"},"$defs":{"A":{"type":"object"}}}',
      'z.object({["__proto__"]:',
    ],
  ] as const)('%s: %s', (_, text, expected) => {
    expect(schemaToZod(parsed(text))).toContain(expected)
  })

  const defaulted = parsed(
    '{"title":"P","type":"object","additionalProperties":true,"default":{"__proto__":{"x":1}}}',
  )

  it.each(['effect', 'typebox', 'valibot', 'zod'] as const)(
    '%s: an object default holding __proto__',
    (lib) => {
      const code = GENERATORS[lib](defaulted)
      expect(code).toContain('{["__proto__"]:{"x":1}}')
    },
  )

  it('typebox: dependentRequired and patternProperties keys', () => {
    const code = schemaToTypebox(
      parsed(
        '{"title":"P","type":"object","dependentRequired":{"__proto__":["a"]},"patternProperties":{"__proto__":{"type":"string"}}}',
      ),
    )
    expect(code).toContain('dependentRequired:{["__proto__"]:["a"]}')
    expect(code).toContain('patternProperties:{["__proto__"]:')
  })
})
