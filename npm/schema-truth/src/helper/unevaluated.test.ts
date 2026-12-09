import { describe, expect, it } from 'vite-plus/test'

import { arktype } from '../generator/arktype/arktype.js'
import { effect } from '../generator/effect/effect.js'
import { valibot } from '../generator/valibot/valibot.js'
import { zod } from '../generator/zod/zod.js'
import type { JSONSchema } from '../parser/index.js'
import { toPascalCase } from '../utils/index.js'
import { regexScope } from './regex.js'
import {
  evaluatedProperties,
  hasBranchKeys,
  isEvaluatedKeyExpression,
  isEvaluatedObjectKeyExpression,
  objectEvaluatedKeys,
  propertyNamesEnumCheck,
  evaluatedObjectKeysCheck,
  isInheritedName,
  isReadKey,
  ownKeyCheck,
  readDependentRequired,
  propertyNamesKeyCheck,
  requiredKeysCheck,
  withoutShadowedUnevaluated,
} from './unevaluated.js'

describe('evaluatedProperties', () => {
  it('reads the properties of every allOf member through its $ref (#405)', () => {
    expect(
      evaluatedProperties(
        {
          allOf: [
            { $ref: '#/$defs/Base' },
            { type: 'object', properties: { doc_count: { type: 'integer' } } },
          ],
          patternProperties: { '^x-': {} },
        },
        { Base: { type: 'object', properties: { meta: { type: 'string' } } } },
      ),
    ).toStrictEqual({ names: ['meta', 'doc_count'], patterns: ['^x-'] })
  })

  it('stops at a $ref cycle', () => {
    expect(
      evaluatedProperties(
        { $ref: '#/$defs/A' },
        { A: { properties: { a: {} }, allOf: [{ $ref: '#/$defs/A' }] } },
      ),
    ).toStrictEqual({ names: ['a'], patterns: [] })
  })

  it('is undefined when every key is evaluated or the $ref is unknown', () => {
    expect(evaluatedProperties({ allOf: [{ additionalProperties: true }] }, {})).toBeUndefined()
    expect(evaluatedProperties({ allOf: [{ $ref: '#/$defs/Missing' }] }, {})).toBeUndefined()
  })
})

describe('isEvaluatedKeyExpression', () => {
  it('tests the names, then each pattern', () => {
    const regexes = regexScope()
    expect(isEvaluatedKeyExpression({ names: ['a'], patterns: ['^x-'] }, 'k', regexes)).toBe(
      '["a"].includes(k)||($re0??=new globalThis.RegExp("^x-")).test(k)',
    )
    // The pattern is compiled at most once, on first use, for the check (#257).
    expect(regexes.wrap('check')).toBe('(($re0:globalThis.RegExp|undefined)=>check)(undefined)')
  })

  it('leaves out the lookup when no name is evaluated, as `[].includes(k)` does not type-check (#60)', () => {
    expect(isEvaluatedKeyExpression({ names: [], patterns: ['^x-'] }, 'k', regexScope())).toBe(
      '($re0??=new globalThis.RegExp("^x-")).test(k)',
    )
    expect(isEvaluatedKeyExpression({ names: [], patterns: [] }, 'k', regexScope())).toBeUndefined()
  })
})

describe('propertyNamesKeyCheck (#90)', () => {
  it.each<[JSONSchema | boolean | undefined, string | undefined]>([
    [undefined, undefined],
    [true, undefined],
    [{}, undefined],
    [{ pattern: '' }, undefined],
    [false, 'globalThis.Object.keys(input).length===0'],
    [{ const: 'a' }, 'globalThis.Object.keys(input).every((key)=>["a"].includes(key))'],
    [{ const: 1 }, 'globalThis.Object.keys(input).length===0'],
    [
      { pattern: '^[a-z]+$' },
      '((re)=>globalThis.Object.keys(input).every((key)=>re.test(key)))(new globalThis.RegExp("^[a-z]+$"))',
    ],
    [
      { pattern: '^\\p{L}+$' },
      '((re)=>globalThis.Object.keys(input).every((key)=>re.test(key)))(new globalThis.RegExp("^\\\\p{L}+$","u"))',
    ],
    [
      { pattern: '\\\\/' },
      '((re)=>globalThis.Object.keys(input).every((key)=>re.test(key)))(new globalThis.RegExp("\\\\\\\\/"))',
    ],
    [
      { pattern: 'a\nb' },
      '((re)=>globalThis.Object.keys(input).every((key)=>re.test(key)))(new globalThis.RegExp("a\\nb"))',
    ],
    [
      { minLength: 1, maxLength: 3 },
      'globalThis.Object.keys(input).every((key)=>globalThis.Array.from(key).length>=1)&&globalThis.Object.keys(input).every((key)=>globalThis.Array.from(key).length<=3)',
    ],
    [
      { pattern: '^[a-z]+$', enum: ['a', 'B'] },
      '((re)=>globalThis.Object.keys(input).every((key)=>re.test(key)))(new globalThis.RegExp("^[a-z]+$"))&&globalThis.Object.keys(input).every((key)=>["a","B"].includes(key))',
    ],
    [
      { enum: ['a', 'b'], const: 'a' },
      'globalThis.Object.keys(input).every((key)=>["a","b"].includes(key))&&globalThis.Object.keys(input).every((key)=>["a"].includes(key))',
    ],
  ])('propertyNamesKeyCheck(%o) → %s', (propertyNames, expected) => {
    expect(propertyNamesKeyCheck(propertyNames, 'input')).toBe(expected)
  })

  it.each(['\\\\/', 'a\nb', 'a\u2028b', '^\\p{L}+$', '^\\x{1F600}$', '^\\\\p{x}$'])(
    'emits a check that parses and runs for the pattern %j',
    (pattern) => {
      const check = propertyNamesKeyCheck({ pattern }, 'input')
      // oxlint-disable-next-line eslint/no-new-func, typescript/no-implied-eval -- the emitted code is what is under test
      expect(() => new Function('input', `return ${check}`)({})).not.toThrow()
    },
  )

  // `\p{L}` means a letter only with `u`, which refuses the identity escape `\'`: it is
  // written as the `'` it meant, so the check runs with `u` (#175).
  it('keeps the u flag a \\p{...} pattern needs, and the check runs', () => {
    const check = propertyNamesKeyCheck({ pattern: "^\\p{L}[\\w\\s\\']*$" }, 'input')
    expect(check).toContain('"u"')
    // oxlint-disable-next-line eslint/no-new-func, typescript/no-implied-eval -- the emitted code is what is under test
    expect(new Function('input', `return ${check}`)({ é: 1, '1a': 2 })).toBe(false)
  })
})

describe('propertyNamesEnumCheck', () => {
  it.each<[readonly unknown[], string]>([
    [['a', 'b'], 'globalThis.Object.keys(input).every((key)=>["a","b"].includes(key))'],
    [['a', 1, null], 'globalThis.Object.keys(input).every((key)=>["a"].includes(key))'],
    [[], 'globalThis.Object.keys(input).length===0'],
    [[1, true], 'globalThis.Object.keys(input).length===0'],
  ])('%j → %s', (values, expected) => {
    expect(propertyNamesEnumCheck(values, 'input')).toBe(expected)
  })
})

describe('objectEvaluatedKeys', () => {
  const branches = {
    type: 'object',
    properties: { a: {} },
    patternProperties: { '^x-': {} },
    dependentSchemas: { a: { properties: { b: {} } } },
    if: { properties: { flag: { const: true } } },
    // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
    then: { properties: { c: {} } },
    else: { properties: { d: {} } },
  } satisfies JSONSchema

  it('reads each branch for unevaluatedProperties, if keys with then', () => {
    const keys = objectEvaluatedKeys({ ...branches, unevaluatedProperties: false }, undefined)
    expect(keys).toStrictEqual({
      own: { names: ['a'], patterns: ['^x-'] },
      conditional: {
        passed: { names: ['flag', 'c'], patterns: [] },
        failed: { names: ['d'], patterns: [] },
      },
      dependent: [['a', { names: ['b'], patterns: [] }]],
    })
    expect(hasBranchKeys(keys)).toBe(true)
    expect(isEvaluatedObjectKeyExpression(keys, 'key', 'input', () => 'IF', regexScope())).toBe(
      '["a"].includes(key)||($re0??=new globalThis.RegExp("^x-")).test(key)||(IF&&(["flag","c"].includes(key)))||(!(IF)&&(["d"].includes(key)))||(globalThis.Object.hasOwn(input,"a")&&(["b"].includes(key)))',
    )
  })

  it('reads only the own keys for additionalProperties', () => {
    const keys = objectEvaluatedKeys({ ...branches, additionalProperties: false }, undefined)
    expect(keys).toStrictEqual({ own: { names: ['a'], patterns: ['^x-'] }, dependent: [] })
    expect(hasBranchKeys(keys)).toBe(false)
  })

  it('ignores then and else without an if', () => {
    const keys = objectEvaluatedKeys(
      {
        type: 'object',
        // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
        then: { properties: { b: {} } },
        unevaluatedProperties: false,
      },
      undefined,
    )
    expect(hasBranchKeys(keys)).toBe(false)
    expect(
      isEvaluatedObjectKeyExpression(keys, 'key', 'input', () => 'IF', regexScope()),
    ).toBeUndefined()
  })

  it('leaves out a branch whose condition reads a defaulted property', () => {
    const keys = objectEvaluatedKeys(
      {
        type: 'object',
        properties: { a: { type: 'number', default: 0 }, kind: { default: 'x' } },
        dependentSchemas: { a: { properties: { b: {} } } },
        if: { properties: { kind: { const: 'x' } } },
        // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
        then: { properties: { c: {} } },
        unevaluatedProperties: false,
      },
      undefined,
    )
    expect(hasBranchKeys(keys)).toBe(false)
  })

  it('allows every key where a branch whose keys cannot be told applies', () => {
    const keys = objectEvaluatedKeys(
      {
        type: 'object',
        dependentSchemas: { a: { $ref: '#/$defs/Missing' } },
        unevaluatedProperties: false,
      },
      {},
    )
    expect(isEvaluatedObjectKeyExpression(keys, 'key', 'input', () => 'IF', regexScope())).toBe(
      'globalThis.Object.hasOwn(input,"a")',
    )
  })
})

describe('withoutShadowedUnevaluated (#93)', () => {
  it.each<[JSONSchema, JSONSchema]>([
    [
      {
        properties: { a: {} },
        additionalProperties: { type: 'string' },
        unevaluatedProperties: false,
        'x-unevaluatedProperties-message': 'no',
      },
      { properties: { a: {} }, additionalProperties: { type: 'string' } },
    ],
    [
      { additionalProperties: true, unevaluatedProperties: { type: 'integer' } },
      { additionalProperties: true },
    ],
    [
      { additionalProperties: false, unevaluatedProperties: false },
      { additionalProperties: false },
    ],
    [
      {
        additionalProperties: false,
        unevaluatedProperties: false,
        'x-unevaluatedProperties-message': 'nope',
      },
      { additionalProperties: false, 'x-additionalProperties-message': 'nope' },
    ],
    [
      {
        additionalProperties: false,
        unevaluatedProperties: false,
        'x-additionalProperties-message': 'own',
        'x-unevaluatedProperties-message': 'nope',
      },
      { additionalProperties: false, 'x-additionalProperties-message': 'own' },
    ],
    [
      {
        additionalProperties: false,
        unevaluatedProperties: { type: 'integer' },
        'x-unevaluatedProperties-message': 'must be an integer',
      },
      { additionalProperties: false },
    ],
    [{ unevaluatedProperties: false }, { unevaluatedProperties: false }],
    [{ additionalProperties: true }, { additionalProperties: true }],
  ])('withoutShadowedUnevaluated(%o) → %o', (schema, expected) => {
    expect(withoutShadowedUnevaluated(schema)).toStrictEqual(expected)
  })
})

describe('evaluatedObjectKeysCheck (#94)', () => {
  const every = (isEvaluated: string | undefined) =>
    isEvaluated === undefined
      ? 'globalThis.Object.keys(input).length===0'
      : `globalThis.Object.keys(input).every((key)=>${isEvaluated})`

  it('tests the if schema once per value, outside the per-key callback', () => {
    const keys = objectEvaluatedKeys(
      {
        unevaluatedProperties: false,
        properties: { kind: {} },
        if: { properties: { kind: { const: 'x' } } },
        // eslint-disable-next-line unicorn/no-thenable -- JSON Schema `then` keyword, not a Promise thenable
        then: { properties: { x: {} } },
      },
      undefined,
    )
    expect(evaluatedObjectKeysCheck(keys, 'key', 'input', () => 'IF(input)', every)).toBe(
      '(($ifPassed)=>globalThis.Object.keys(input).every((key)=>["kind"].includes(key)||($ifPassed&&(["x"].includes(key)))))(IF(input))',
    )
  })

  it('reads no if test when the if branches declare no key', () => {
    const keys = objectEvaluatedKeys(
      {
        unevaluatedProperties: false,
        properties: { kind: {}, x: {} },
        if: { properties: { kind: { const: 'a' } } },
        // eslint-disable-next-line unicorn/no-thenable -- JSON Schema `then` keyword, not a Promise thenable
        then: { required: ['x'] },
      },
      undefined,
    )
    expect(evaluatedObjectKeysCheck(keys, 'key', 'input', () => 'IF(input)', every)).toBe(
      'globalThis.Object.keys(input).every((key)=>["kind","x"].includes(key))',
    )
  })

  it('reads no if test when no branch declares a key', () => {
    const keys = objectEvaluatedKeys({ properties: { a: {} } }, undefined)
    expect(evaluatedObjectKeysCheck(keys, 'key', 'input', () => 'IF(input)', every)).toBe(
      'globalThis.Object.keys(input).every((key)=>["a"].includes(key))',
    )
  })
})

describe('ownKeyCheck / requiredKeysCheck (#94)', () => {
  it.each<[string, string]>([
    ['a', 'globalThis.Object.hasOwn(val,"a")'],
    ["it's", 'globalThis.Object.hasOwn(val,"it\'s")'],
    ['constructor', 'globalThis.Object.hasOwn(val,"constructor")'],
  ])('ownKeyCheck(val, %j) → %s', (key, expected) => {
    expect(ownKeyCheck('val', key)).toBe(expected)
  })

  it('requiredKeysCheck tests every name as an own key', () => {
    expect(requiredKeysCheck('val', ['a', 'toString'])).toBe(
      '["a","toString"].every((key)=>globalThis.Object.hasOwn(val,key))',
    )
  })
})

describe('the keys Zod and Valibot objects read (#281, #314)', () => {
  it('leaves __proto__ out of a dependentRequired, as a key and as a dependency', () => {
    expect(
      readDependentRequired({ __proto__: ['a'], a: ['b', '__proto__'], c: ['__proto__'], d: [] }),
    ).toStrictEqual([['a', ['b']]])
    expect(readDependentRequired(undefined)).toStrictEqual([])
    expect(isReadKey('__proto__')).toBe(false)
    expect(isReadKey('constructor')).toBe(true)
  })

  it.each([
    ['constructor', true],
    ['toString', true],
    ['valueOf', true],
    ['__proto__', false],
    ['prototype', false],
    ['name', false],
  ])('isInheritedName(%j) → %s', (key, expected) => {
    expect(isInheritedName(key)).toBe(expected)
  })
})

describe('key patterns read \\p{…} with the u flag (#135)', () => {
  it.each([
    ['zod', zod],
    ['valibot', valibot],
    ['effect', effect],
    ['arktype', arktype],
  ] as const)('%s', (_, generate) => {
    const out = generate({
      type: 'object',
      patternProperties: { '^\\p{L}+$': { type: 'string' } },
      additionalProperties: false,
    })
    expect(out).toContain('new globalThis.RegExp("^\\\\p{L}+$","u")')
    expect(out).not.toContain('new globalThis.RegExp("^\\\\p{L}+$")')
  })
})

describe('evaluated-key checks read \\p{…} with the u flag (#135)', () => {
  it.each([
    ['zod', zod],
    ['valibot', valibot],
    ['effect', effect],
  ] as const)('%s with unevaluatedProperties: false', (_, generate) => {
    const out = generate({
      type: 'object',
      allOf: [{ type: 'object' }],
      patternProperties: { '^\\p{L}+$': { type: 'number' } },
      unevaluatedProperties: false,
    })
    expect(out).toContain('new globalThis.RegExp("^\\\\p{L}+$","u")')
    expect(out).not.toContain('new globalThis.RegExp("^\\\\p{L}+$")')
  })

  it('arktype builds a string pattern with a message as the key patterns are', () => {
    const out = arktype({ type: 'string', pattern: '^\\p{L}+$', 'x-pattern-message': 'letters' })
    expect(out).toContain('new globalThis.RegExp("^\\\\p{L}+$","u").test(data)')
  })
})

describe('each pattern compiled once per check (#257)', () => {
  const schema = {
    type: 'object',
    properties: { a: { type: 'string' } },
    patternProperties: { '^x-': { type: 'string' } },
    unevaluatedProperties: false,
  } satisfies JSONSchema
  // Read beside an `allOf`, where the keys are checked in one loop.
  const beside = {
    patternProperties: { '^x-': { type: 'string' } },
    unevaluatedProperties: false,
  } satisfies JSONSchema
  const compiled = '($re0??=new globalThis.RegExp("^x-")).test('

  it.each([
    ['zod', () => zod({ ...beside, allOf: [{ type: 'object' }] })],
    ['valibot', () => valibot({ ...beside, allOf: [{ type: 'object' }] })],
  ])('declares the pattern ahead of the key loop and compiles it on first use in %s', (_, emit) => {
    const out = emit()
    expect(out).toContain('let $re0:globalThis.RegExp|undefined;for(const [k,')
    expect(out.split(compiled).length - 1).toBe(2)
    expect(out.split('new globalThis.RegExp(').length - 1).toBe(2)
  })

  it.each([
    ['zod', () => zod(schema)],
    ['valibot', () => valibot(schema)],
    ['effect', () => effect(schema)],
    ['arktype', () => arktype(schema)],
  ])('binds the pattern around the check and compiles it on first use in %s', (_, emit) => {
    const out = emit()
    expect(out).toContain('(($re0:globalThis.RegExp|undefined)=>')
    expect(out).toContain(compiled)
    // Every construction is the cached one, so none runs once per key.
    expect(out.split('new globalThis.RegExp(')).toHaveLength(
      out.split('??=new globalThis.RegExp(').length,
    )
  })

  it('runs a check whose pattern the engine rejects, throwing only once a key reaches it', () => {
    const regexes = regexScope()
    const isEvaluated = isEvaluatedKeyExpression({ names: ['a'], patterns: ['('] }, 'key', regexes)
    // The emitted code is TypeScript; its annotations are dropped to run it here.
    const check = regexes
      .wrap(`globalThis.Object.keys(input).every((key)=>${isEvaluated})`)
      .replaceAll(':globalThis.RegExp|undefined', '')
    // oxlint-disable-next-line eslint/no-new-func, typescript/no-implied-eval -- the emitted code is what is under test
    const run = new Function('input', `return ${check}`)
    expect(run({})).toBe(true)
    expect(run({ a: 1 })).toBe(true)
    expect(() => run({ b: 1 })).toThrow(SyntaxError)
  })

  it('compiles no pattern for an object no key reaches', () => {
    const check = zod({
      type: 'object',
      patternProperties: { '(': {} },
      additionalProperties: false,
    })
    // A pattern the engine rejects throws only when a key is tested against it.
    expect(check).toContain('($re0??=new globalThis.RegExp("("))')
    expect(check).not.toContain(')(new globalThis.RegExp(')
  })
})

describe('a pattern variable beside a schema named like one (#305 review)', () => {
  it('leaves a definition named __re0 to its reference', () => {
    const out = zod(
      { type: 'object', patternProperties: { '^x-': { $ref: '#/$defs/__re0' } } },
      'Root',
      false,
      { definitions: { __re0: { type: 'string' } } },
    )
    expect(out).toContain('z.lazy(() => __re0)')
    expect(out).toContain('(($re0:globalThis.RegExp|undefined)=>')
    expect(out).not.toContain('(__re0:globalThis.RegExp|undefined)')
  })
})

describe('an if that requires a defaulted key (#272)', () => {
  it('leaves the branch keys unevaluated, as for an if that declares it', () => {
    const keys = objectEvaluatedKeys(
      {
        type: 'object',
        properties: { a: { type: 'string', default: 'x' }, b: {} },
        if: { required: ['a'] },
        // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
        then: { properties: { c: {} } },
        unevaluatedProperties: false,
      },
      undefined,
    )
    expect(keys.conditional).toBeUndefined()
  })
})

describe('an if that reads a defaulted key in other ways (#315 review)', () => {
  it.each<[string, JSONSchema]>([
    [
      'through a pattern',
      {
        type: 'object',
        properties: { a: { type: 'string', default: 'x' } },
        if: { patternProperties: { '^a$': { const: 'z' } } },
        else: { properties: { d: {} } },
        unevaluatedProperties: false,
      },
    ],
    [
      'when the default sits on an allOf member',
      {
        type: 'object',
        properties: { a: { allOf: [{ type: 'string' }, { default: 'x' }] } },
        if: { required: ['a'] },
        // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
        then: { properties: { c: {} } },
        unevaluatedProperties: false,
      },
    ],
  ])('leaves the branch keys unevaluated %s', (_, schema) => {
    expect(objectEvaluatedKeys(schema, undefined).conditional).toBeUndefined()
  })
})

describe('the if-test binding cannot collide with a schema identifier (#306)', () => {
  it('binds a name toPascalCase never produces', () => {
    const out = zod({
      type: 'object',
      properties: { kind: { type: 'string' } },
      if: { properties: { kind: { const: 'a' } } },
      // oxlint-disable-next-line unicorn/no-thenable -- the JSON Schema keyword, not a promise
      then: { properties: { x: { type: 'string' } } },
      unevaluatedProperties: false,
    })
    expect(out).toContain('$ifPassed')
    expect(out).not.toContain('__ifPassed')
    expect(toPascalCase('$ifPassed')).not.toBe('$ifPassed')
    expect(toPascalCase('__ifPassed')).toBe('__ifPassed')
  })
})
