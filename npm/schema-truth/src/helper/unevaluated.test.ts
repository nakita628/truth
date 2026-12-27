import { describe, expect, it } from 'vite-plus/test'

import { arktype } from '../generator/arktype/schema/arktype.js'
import { effect } from '../generator/effect/schema/effect.js'
import { valibot } from '../generator/valibot/schema/valibot.js'
import { zod } from '../generator/zod/schema/zod.js'
import type { JSONSchema } from '../parser/index.js'
import { toPascalCase } from './identifier.js'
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
    expect(check).toBe(
      '((re)=>globalThis.Object.keys(input).every((key)=>re.test(key)))(new globalThis.RegExp("^\\\\p{L}[\\\\w\\\\s\']*$","u"))',
    )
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
    [
      'zod',
      zod,
      'z.looseObject({}).refine((val)=>(($re0:globalThis.RegExp|undefined)=>globalThis.Object.entries(val).every(([key,value])=>!($re0??=new globalThis.RegExp("^\\\\p{L}+$","u")).test(key)||z.string().safeParse(value).success))(undefined)).refine((val)=>(($re0:globalThis.RegExp|undefined)=>globalThis.Object.keys(val).every((key)=>($re0??=new globalThis.RegExp("^\\\\p{L}+$","u")).test(key)))(undefined))',
    ],
    [
      'valibot',
      valibot,
      'v.pipe(v.looseObject({}),v.check((input)=>(($re0:globalThis.RegExp|undefined)=>globalThis.Object.entries(input).every(([key,value])=>!($re0??=new globalThis.RegExp("^\\\\p{L}+$","u")).test(key)||v.safeParse(v.string(),value).success))(undefined)),v.check((input)=>(($re0:globalThis.RegExp|undefined)=>globalThis.Object.keys(input).every((key)=>($re0??=new globalThis.RegExp("^\\\\p{L}+$","u")).test(key)))(undefined)))',
    ],
    [
      'effect',
      effect,
      'Schema.StructWithRest(Schema.Struct({}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>(($re0:globalThis.RegExp|undefined)=>globalThis.Object.entries(input).every(([key,value])=>!($re0??=new globalThis.RegExp("^\\\\p{L}+$","u")).test(key)||Schema.is(Schema.toEncoded(Schema.String))(value)))(undefined)),Schema.makeFilter((input)=>(($re0:globalThis.RegExp|undefined)=>globalThis.Object.keys(input).every((key)=>($re0??=new globalThis.RegExp("^\\\\p{L}+$","u")).test(key)))(undefined)))',
    ],
    [
      'arktype',
      arktype,
      'type({}).narrow((data) => (($re0:globalThis.RegExp|undefined)=>globalThis.Object.entries(data).every(([key, value]) => !($re0??=new globalThis.RegExp("^\\\\p{L}+$","u")).test(key) || type("string").allows(value)))(undefined)).narrow((data) => (($re0:globalThis.RegExp|undefined)=>globalThis.Object.keys(data).every((key) => ($re0??=new globalThis.RegExp("^\\\\p{L}+$","u")).test(key)))(undefined)).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))',
    ],
  ] as const)('%s', (_, generate, expected) => {
    const out = generate({
      type: 'object',
      patternProperties: { '^\\p{L}+$': { type: 'string' } },
      additionalProperties: false,
    })
    expect(out).toBe(expected)
  })
})

describe('evaluated-key checks read \\p{…} with the u flag (#135)', () => {
  it.each([
    [
      'zod',
      zod,
      '(()=>{const Schema=z.object({});return z.codec(z.any().check((ctx)=>{const o=ctx.value;if(typeof o!==\'object\'||o===null||globalThis.Array.isArray(o))return;let $re0:globalThis.RegExp|undefined;for(const [k,v] of globalThis.Object.entries(o)){if(($re0??=new globalThis.RegExp("^\\\\p{L}+$","u")).test(k)){const result=z.number().safeParse(v);if(!result.success){for(const issue of result.error.issues){ctx.issues.push({code:\'custom\',input:v,path:[k,...issue.path],message:issue.message})}}}if(!(($re0??=new globalThis.RegExp("^\\\\p{L}+$","u")).test(k))){ctx.issues.push({code:\'unrecognized_keys\',keys:[k],input:{...o},path:[k]})}}}),Schema,{decode:(input)=>input,encode:(output)=>output})})()',
    ],
    [
      'valibot',
      valibot,
      "v.pipe(v.unknown(),v.rawCheck(({dataset,addIssue})=>{if(!dataset.typed)return;const o=dataset.value;if(typeof o!=='object'||o===null||globalThis.Array.isArray(o))return;let $re0:globalThis.RegExp|undefined;for(const [k,val] of globalThis.Object.entries(o)){if(($re0??=new globalThis.RegExp(\"^\\\\p{L}+$\",\"u\")).test(k)){const result=v.safeParse(v.number(),val);if(!result.success){for(const issue of result.issues){addIssue({message:issue.message,path:[{type:'object' as const,origin:'value' as const,input:o as Record<string,unknown>,key:k,value:val},...(issue.path??[])]})}}}if(!(($re0??=new globalThis.RegExp(\"^\\\\p{L}+$\",\"u\")).test(k))){addIssue({label:'key',input:k,expected:'never',received:globalThis.JSON.stringify(k),path:[{type:'object' as const,origin:'value' as const,input:o as Record<string,unknown>,key:k,value:val}]})}}}),v.object({}))",
    ],
    [
      'effect',
      effect,
      'Schema.Unknown.check(Schema.makeFilter((input)=>{if(typeof input!==\'object\'||input===null||globalThis.Array.isArray(input))return true;let $re0:globalThis.RegExp|undefined;for(const [k,v] of globalThis.Object.entries(input)){if(($re0??=new globalThis.RegExp("^\\\\p{L}+$","u")).test(k)){const result=Schema.decodeUnknownResult(Schema.toEncoded(Schema.Number))(v);if(result._tag===\'Failure\')return {path:[k],issue:result.failure.issue}}}return true}),Schema.makeFilter((input)=>{if(typeof input!==\'object\'||input===null||globalThis.Array.isArray(input))return true;let $re0:globalThis.RegExp|undefined;for(const [k,v] of globalThis.Object.entries(input)){if(!(($re0??=new globalThis.RegExp("^\\\\p{L}+$","u")).test(k))){return {path:[k],issue:new SchemaIssue.UnexpectedKey(Schema.Never.ast,v)}}}return true})).pipe(Schema.decodeTo(Schema.Record(Schema.String,Schema.Unknown)))',
    ],
  ] as const)('%s with unevaluatedProperties: false', (_, generate, expected) => {
    const out = generate({
      type: 'object',
      allOf: [{ type: 'object' }],
      patternProperties: { '^\\p{L}+$': { type: 'number' } },
      unevaluatedProperties: false,
    })
    expect(out).toBe(expected)
  })

  it('arktype builds a string pattern with a message as the key patterns are', () => {
    const out = arktype({ type: 'string', pattern: '^\\p{L}+$', 'x-pattern-message': 'letters' })
    expect(out).toBe(
      'type("string").narrow((data, ctx) => new globalThis.RegExp("^\\\\p{L}+$","u").test(data) || ctx.mustBe("letters"))',
    )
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
    [
      'zod',
      () => zod({ ...beside, allOf: [{ type: 'object' }] }),
      "(()=>{const Schema=z.object({});return z.codec(z.any().check((ctx)=>{const o=ctx.value;if(typeof o!=='object'||o===null||globalThis.Array.isArray(o))return;let $re0:globalThis.RegExp|undefined;for(const [k,v] of globalThis.Object.entries(o)){if(($re0??=new globalThis.RegExp(\"^x-\")).test(k)){const result=z.string().safeParse(v);if(!result.success){for(const issue of result.error.issues){ctx.issues.push({code:'custom',input:v,path:[k,...issue.path],message:issue.message})}}}if(!(($re0??=new globalThis.RegExp(\"^x-\")).test(k))){ctx.issues.push({code:'unrecognized_keys',keys:[k],input:{...o},path:[k]})}}}),Schema,{decode:(input)=>input,encode:(output)=>output})})()",
    ],
    [
      'valibot',
      () => valibot({ ...beside, allOf: [{ type: 'object' }] }),
      "v.pipe(v.unknown(),v.rawCheck(({dataset,addIssue})=>{if(!dataset.typed)return;const o=dataset.value;if(typeof o!=='object'||o===null||globalThis.Array.isArray(o))return;let $re0:globalThis.RegExp|undefined;for(const [k,val] of globalThis.Object.entries(o)){if(($re0??=new globalThis.RegExp(\"^x-\")).test(k)){const result=v.safeParse(v.string(),val);if(!result.success){for(const issue of result.issues){addIssue({message:issue.message,path:[{type:'object' as const,origin:'value' as const,input:o as Record<string,unknown>,key:k,value:val},...(issue.path??[])]})}}}if(!(($re0??=new globalThis.RegExp(\"^x-\")).test(k))){addIssue({label:'key',input:k,expected:'never',received:globalThis.JSON.stringify(k),path:[{type:'object' as const,origin:'value' as const,input:o as Record<string,unknown>,key:k,value:val}]})}}}),v.object({}))",
    ],
  ])(
    'declares the pattern ahead of the key loop and compiles it on first use in %s',
    (_, emit, expected) => {
      const out = emit()
      expect(out).toBe(expected)
      expect(out.split(compiled).length - 1).toBe(2)
      expect(out.split('new globalThis.RegExp(').length - 1).toBe(2)
    },
  )

  it.each([
    [
      'zod',
      () => zod(schema),
      'z.looseObject({a:z.string().exactOptional()}).refine((val)=>(($re0:globalThis.RegExp|undefined)=>globalThis.Object.entries(val).every(([key,value])=>!($re0??=new globalThis.RegExp("^x-")).test(key)||z.string().safeParse(value).success))(undefined)).refine((val)=>(($re0:globalThis.RegExp|undefined)=>globalThis.Object.keys(val).every((key)=>["a"].includes(key)||($re0??=new globalThis.RegExp("^x-")).test(key)))(undefined))',
    ],
    [
      'valibot',
      () => valibot(schema),
      'v.pipe(v.looseObject({a:v.exactOptional(v.string())}),v.check((input)=>(($re0:globalThis.RegExp|undefined)=>globalThis.Object.entries(input).every(([key,value])=>!($re0??=new globalThis.RegExp("^x-")).test(key)||v.safeParse(v.string(),value).success))(undefined)),v.check((input)=>(($re0:globalThis.RegExp|undefined)=>globalThis.Object.keys(input).every((key)=>["a"].includes(key)||($re0??=new globalThis.RegExp("^x-")).test(key)))(undefined)))',
    ],
    [
      'effect',
      () => effect(schema),
      'Schema.StructWithRest(Schema.Struct({a:Schema.optionalKey(Schema.String)}),[Schema.Record(Schema.String,Schema.Unknown)]).check(Schema.makeFilter((input)=>(($re0:globalThis.RegExp|undefined)=>globalThis.Object.entries(input).every(([key,value])=>!($re0??=new globalThis.RegExp("^x-")).test(key)||Schema.is(Schema.toEncoded(Schema.String))(value)))(undefined)),Schema.makeFilter((input)=>(($re0:globalThis.RegExp|undefined)=>globalThis.Object.keys(input).every((key)=>["a"].includes(key)||($re0??=new globalThis.RegExp("^x-")).test(key)))(undefined)))',
    ],
    [
      'arktype',
      () => arktype(schema),
      'type({"a?":"string"}).narrow((data) => (($re0:globalThis.RegExp|undefined)=>globalThis.Object.entries(data).every(([key, value]) => !($re0??=new globalThis.RegExp("^x-")).test(key) || type("string").allows(value)))(undefined)).narrow((data) => (($re0:globalThis.RegExp|undefined)=>globalThis.Object.keys(data).every((key) => ["a"].includes(key)||($re0??=new globalThis.RegExp("^x-")).test(key)))(undefined)).and(type("object").narrow((data, ctx) => !globalThis.Array.isArray(data) && typeof data !== "function" || ctx.mustBe("an object")))',
    ],
  ])(
    'binds the pattern around the check and compiles it on first use in %s',
    (_, emit, expected) => {
      // Every construction is the cached one (`??=`), so none runs once per key.
      expect(emit()).toBe(expected)
    },
  )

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
    expect(check).toBe(
      'z.looseObject({}).refine((val)=>(($re0:globalThis.RegExp|undefined)=>globalThis.Object.entries(val).every(([key,value])=>!($re0??=new globalThis.RegExp("(")).test(key)||z.any().safeParse(value).success))(undefined)).refine((val)=>(($re0:globalThis.RegExp|undefined)=>globalThis.Object.keys(val).every((key)=>($re0??=new globalThis.RegExp("(")).test(key)))(undefined))',
    )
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
    expect(out).toBe(
      'z.looseObject({}).refine((val)=>(($re0:globalThis.RegExp|undefined)=>globalThis.Object.entries(val).every(([key,value])=>!($re0??=new globalThis.RegExp("^x-")).test(key)||z.lazy(() => __re0Schema).safeParse(value).success))(undefined))',
    )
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
    expect(out).toBe(
      'z.looseObject({kind:z.string().exactOptional()}).refine((val)=>(($ifPassed)=>globalThis.Object.keys(val).every((key)=>["kind"].includes(key)||($ifPassed&&(["x"].includes(key)))))(z.object({kind:z.literal("a").exactOptional()}).safeParse(val).success)).refine((val)=>!z.object({kind:z.literal("a").exactOptional()}).safeParse(val).success||z.object({x:z.string().exactOptional()}).safeParse(val).success)',
    )
    expect(toPascalCase('$ifPassed')).toBe('IfPassed')
    expect(toPascalCase('__ifPassed')).toBe('__ifPassed')
  })
})
