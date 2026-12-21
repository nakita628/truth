import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../../../parser/index.js'
import { object } from './object.js'

describe('object', () => {
  it.concurrent.each<[JSONSchema, string]>([
    [{ type: 'object' }, 'v.object({})'],
    [
      { type: 'object', properties: { foo: { type: 'string' } }, required: ['foo'] },
      'v.object({foo:v.string()})',
    ],
    [
      {
        type: 'object',
        properties: { foo: { type: 'string' }, bar: { type: 'number' } },
        required: ['foo'],
      },
      'v.object({foo:v.string(),bar:v.exactOptional(v.number())})',
    ],
    [
      {
        type: 'object',
        properties: { foo: { type: 'string' } },
      },
      'v.object({foo:v.exactOptional(v.string())})',
    ],
    [
      {
        type: 'object',
        properties: { test: { type: 'string' } },
        required: ['test'],
        additionalProperties: false,
      },
      'v.strictObject({test:v.string()})',
    ],
    [
      {
        type: 'object',
        properties: { test: { type: 'string' } },
        required: ['test'],
        additionalProperties: true,
      },
      'v.looseObject({test:v.string()})',
    ],
    [
      {
        type: 'object',
        additionalProperties: { type: 'string' },
      },
      'v.record(v.string(),v.string())',
    ],
  ])('object(%o) → %s', (input, expected) => {
    expect(object(input, 'Schema', false)).toBe(expected)
  })

  describe('minProperties / maxProperties', () => {
    it('emits v.pipe with v.check for minProperties', () => {
      expect(
        object(
          {
            type: 'object',
            properties: { a: { type: 'string' } },
            required: ['a'],
            minProperties: 2,
          },
          'Schema',
          false,
        ),
      ).toBe(
        'v.pipe(v.looseObject({a:v.string()}),v.check((input)=>globalThis.Object.keys(input).length>=2))',
      )
    })

    it('emits both with x-minimum-message / x-maximum-message', () => {
      expect(
        object(
          {
            type: 'object',
            properties: { a: { type: 'string' } },
            required: ['a'],
            minProperties: 1,
            maxProperties: 3,
            'x-minProperties-message': 'too few',
            'x-maxProperties-message': 'too many',
          },
          'Schema',
          false,
        ),
      ).toBe(
        'v.pipe(v.looseObject({a:v.string()}),v.check((input)=>globalThis.Object.keys(input).length>=1,"too few"),v.check((input)=>globalThis.Object.keys(input).length<=3,"too many"))',
      )
    })
  })

  describe('propertyNames', () => {
    it.each<[JSONSchema, string]>([
      [
        { type: 'object', propertyNames: { enum: [] } },
        'v.pipe(v.looseObject({}),v.check((input)=>globalThis.Object.keys(input).length===0))',
      ],
      [
        { type: 'object', propertyNames: { pattern: '^a' } },
        'v.pipe(v.looseObject({}),v.check((input)=>((re)=>globalThis.Object.keys(input).every((key)=>re.test(key)))(new globalThis.RegExp("^a"))))',
      ],
      [
        { type: 'object', additionalProperties: true, propertyNames: { pattern: '^a' } },
        'v.pipe(v.looseObject({}),v.check((input)=>((re)=>globalThis.Object.keys(input).every((key)=>re.test(key)))(new globalThis.RegExp("^a"))))',
      ],
      [
        { type: 'object', propertyNames: { pattern: '^a' }, minProperties: 1 },
        'v.pipe(v.looseObject({}),v.check((input)=>globalThis.Object.keys(input).length>=1),v.check((input)=>((re)=>globalThis.Object.keys(input).every((key)=>re.test(key)))(new globalThis.RegExp("^a"))))',
      ],
    ])(
      'checks the keys of an object with no properties or additionalProperties schema (#88): %o → %s',
      (input, expected) => {
        expect(object(input, 'Schema', false)).toBe(expected)
      },
    )

    it('emits pattern-based check', () => {
      expect(
        object(
          {
            type: 'object',
            properties: { a: { type: 'string' } },
            required: ['a'],
            propertyNames: { pattern: '^[a-z]+$' },
          },
          'Schema',
          false,
        ),
      ).toBe(
        'v.pipe(v.looseObject({a:v.string()}),v.check((input)=>((re)=>globalThis.Object.keys(input).every((key)=>re.test(key)))(new globalThis.RegExp("^[a-z]+$"))))',
      )
    })

    it('emits enum-based check', () => {
      expect(
        object(
          {
            type: 'object',
            properties: { a: { type: 'string' } },
            required: ['a'],
            propertyNames: { enum: ['a', 'b', 'c'] },
          },
          'Schema',
          false,
        ),
      ).toBe(
        'v.pipe(v.looseObject({a:v.string()}),v.check((input)=>globalThis.Object.keys(input).every((key)=>["a","b","c"].includes(key))))',
      )
    })

    it('uses x-propertyNames-message', () => {
      expect(
        object(
          {
            type: 'object',
            properties: { a: { type: 'string' } },
            required: ['a'],
            propertyNames: { pattern: '^[a-z]+$' },
            'x-propertyNames-message': 'lowercase only',
          },
          'Schema',
          false,
        ),
      ).toBe(
        'v.pipe(v.looseObject({a:v.string()}),v.check((input)=>((re)=>globalThis.Object.keys(input).every((key)=>re.test(key)))(new globalThis.RegExp("^[a-z]+$")),"lowercase only"))',
      )
    })
  })

  describe('patternProperties', () => {
    it('emits per-pattern v.check', () => {
      expect(
        object(
          {
            type: 'object',
            properties: { a: { type: 'string' } },
            required: ['a'],
            patternProperties: { '^x-': { type: 'string' } },
          },
          'Schema',
          false,
        ),
      ).toBe(
        'v.pipe(v.looseObject({a:v.string()}),v.check((input)=>(($re0:globalThis.RegExp|undefined)=>globalThis.Object.entries(input).every(([key,value])=>!($re0??=new globalThis.RegExp("^x-")).test(key)||v.safeParse(v.string(),value).success))(undefined)))',
      )
    })

    it('combines with record (additionalProperties: schema)', () => {
      expect(
        object(
          {
            type: 'object',
            additionalProperties: { type: 'string' },
            patternProperties: { '^id_': { type: 'number' } },
          },
          'Schema',
          false,
        ),
      ).toBe(
        'v.pipe(v.looseObject({}),v.check((input)=>(($re0:globalThis.RegExp|undefined)=>globalThis.Object.entries(input).every(([key,value])=>!($re0??=new globalThis.RegExp("^id_")).test(key)||v.safeParse(v.number(),value).success))(undefined)),v.check((input)=>(($re0:globalThis.RegExp|undefined)=>globalThis.Object.entries(input).every(([key,value])=>($re0??=new globalThis.RegExp("^id_")).test(key)||v.safeParse(v.string(),value).success))(undefined)))',
      )
    })
  })

  describe('dependentRequired', () => {
    it('emits v.check per key', () => {
      expect(
        object(
          {
            type: 'object',
            properties: {
              card: { type: 'string' },
              billing: { type: 'string' },
            },
            required: ['card'],
            dependentRequired: { card: ['billing'] },
          },
          'Schema',
          false,
        ),
      ).toBe(
        'v.pipe(v.looseObject({card:v.string(),billing:v.exactOptional(v.string())}),v.check((input)=>!globalThis.Object.hasOwn(input,"card")||(globalThis.Object.hasOwn(input,"billing"))))',
      )
    })

    it('combines multiple dependent keys with x-dependentRequired-message', () => {
      expect(
        object(
          {
            type: 'object',
            properties: {
              a: { type: 'string' },
              b: { type: 'string' },
              c: { type: 'string' },
            },
            dependentRequired: { a: ['b', 'c'] },
            'x-dependentRequired-message': 'a needs b and c',
          },
          'Schema',
          false,
        ),
      ).toBe(
        'v.pipe(v.looseObject({a:v.exactOptional(v.string()),b:v.exactOptional(v.string()),c:v.exactOptional(v.string())}),v.check((input)=>!globalThis.Object.hasOwn(input,"a")||(globalThis.Object.hasOwn(input,"b")&&globalThis.Object.hasOwn(input,"c")),"a needs b and c"))',
      )
    })
  })

  describe('x-properties-message', () => {
    it('wraps object with rawCheck that rewrites property-level messages', () => {
      expect(
        object(
          {
            type: 'object',
            properties: { a: { type: 'string' } },
            required: ['a'],
            'x-properties-message': 'bad props',
          },
          'Schema',
          false,
        ),
      ).toBe(
        'v.pipe(v.unknown(),v.rawCheck(({dataset,addIssue})=>{if(!dataset.typed)return;const result=v.safeParse(v.object({a:v.string()}),dataset.value);if(!result.success){for(const issue of result.issues){if(issue.path&&issue.path.length>0){addIssue({message:"bad props",path:issue.path})}else{addIssue({message:issue.message})}}}}),v.object({a:v.string()}))',
      )
    })

    it('accepts arrow expression message', () => {
      expect(
        object(
          {
            type: 'object',
            properties: { a: { type: 'string' } },
            required: ['a'],
            'x-properties-message': '(issue) => `bad ${issue.path[0].key}`',
          },
          'Schema',
          false,
        ),
      ).toBe(
        'v.pipe(v.unknown(),v.rawCheck(({dataset,addIssue})=>{if(!dataset.typed)return;const result=v.safeParse(v.object({a:v.string()}),dataset.value);if(!result.success){for(const issue of result.issues){if(issue.path&&issue.path.length>0){addIssue({message:((issue) => `bad ${issue.path[0].key}`)(issue),path:issue.path})}else{addIssue({message:issue.message})}}}}),v.object({a:v.string()}))',
      )
    })
  })

  describe('no property named (#60)', () => {
    it.each<[JSONSchema, string]>([
      [
        { type: 'object', patternProperties: {}, additionalProperties: false },
        'v.pipe(v.looseObject({}),v.check((input)=>globalThis.Object.keys(input).length===0))',
      ],
      [
        { type: 'object', properties: {}, additionalProperties: { type: 'string' } },
        'v.pipe(v.looseObject({}),v.check((input)=>globalThis.Object.values(input).every((value)=>v.safeParse(v.string(),value).success)))',
      ],
    ])('reads no key it does not need: %j', (schema, expected) => {
      expect(object(schema, 'Schema', false)).toBe(expected)
    })
  })
})

// valibot reports a missing key with the message of the object, never with that of the key's
// schema, so a required key's `x-required-message` is given to the object for that key (#175).
describe('the x-required-message of a required key, for its missing key (#175)', () => {
  const fallback =
    "const message=v.getSpecificMessage(v.object,issue.lang)??v.getSchemaMessage(issue.lang)??v.getGlobalMessage(issue.lang);return message===undefined?issue.message:typeof message==='function'?message(issue):message"

  it.concurrent.each<[string, JSONSchema, string]>([
    [
      'a required key',
      {
        type: 'object',
        properties: { title: { type: 'string', 'x-required-message': 'Enter a title' } },
        required: ['title'],
      },
      `v.object({title:v.string()},(issue)=>{if(issue.expected==="\\"title\\"")return "Enter a title";${fallback}})`,
    ],
    [
      'one key of two, and an arrow message',
      {
        type: 'object',
        properties: {
          title: { type: 'string', 'x-required-message': '(issue) => `${issue.received}`' },
          body: { type: 'string' },
        },
        required: ['title', 'body'],
      },
      `v.object({title:v.string(),body:v.string()},(issue)=>{if(issue.expected==="\\"title\\"")return ((issue) => \`\${issue.received}\`)(issue);${fallback}})`,
    ],
    [
      'an optional key, which is never missing',
      {
        type: 'object',
        properties: { title: { type: 'string', 'x-required-message': 'Enter a title' } },
      },
      'v.object({title:v.exactOptional(v.string())})',
    ],
    [
      'an empty message, which is none',
      {
        type: 'object',
        properties: { title: { type: 'string', 'x-required-message': '' } },
        required: ['title'],
      },
      'v.object({title:v.string()})',
    ],
    [
      'a strict object, whose other issues keep its message',
      {
        type: 'object',
        properties: { title: { type: 'string', 'x-required-message': 'Enter a title' } },
        required: ['title'],
        additionalProperties: false,
        'x-additionalProperties-message': 'No other keys',
      },
      'v.strictObject({title:v.string()},(issue)=>{if(issue.expected==="\\"title\\"")return "Enter a title";return "No other keys"})',
    ],
  ])('%s', (_, schema, expected) => {
    expect(object(schema, 'Schema', false)).toBe(expected)
  })

  it('reads the message of the definition a $ref names', () => {
    expect(
      object(
        {
          type: 'object',
          properties: { title: { $ref: '#/$defs/Title' } },
          required: ['title'],
        },
        'Schema',
        false,
        {
          definitions: {
            Title: { type: 'string', minLength: 1, 'x-required-message': 'Enter a title' },
          },
        },
      ),
    ).toBe(
      `v.object({title:TitleSchema},(issue)=>{if(issue.expected==="\\"title\\"")return "Enter a title";${fallback}})`,
    )
  })
  it('reads the message of the definition an allOf names, beside a description (takibi-hono#196)', () => {
    expect(
      object(
        {
          type: 'object',
          properties: {
            title: { allOf: [{ $ref: '#/$defs/Title' }], description: 'What it is about.' },
          },
          required: ['title'],
        },
        'Schema',
        false,
        {
          definitions: {
            Title: { type: 'string', minLength: 1, 'x-required-message': 'Enter a title' },
          },
        },
      ),
    ).toBe(
      `v.object({title:v.pipe(TitleSchema,v.description("What it is about."))},(issue)=>{if(issue.expected==="\\"title\\"")return "Enter a title";${fallback}})`,
    )
  })
})

describe('own-key checks on names v.looseObject drops (#94, #130, #314)', () => {
  const own = "v.transform((input)=>typeof input==='function'?undefined:input)"
  const strip =
    'v.transform((input)=>{if(input["constructor"]===undefined)delete input["constructor"];return input})'

  it('declares a dropped key a keyword waits on, and tests it as an own key', () => {
    expect(
      object(
        {
          type: 'object',
          properties: { a: { type: 'string' } },
          required: ['constructor'],
          dependentRequired: { a: ['prototype'] },
        },
        'Schema',
        false,
      ),
    ).toBe(
      `v.pipe(v.looseObject({a:v.exactOptional(v.string()),constructor:v.optional(v.pipe(v.unknown(),${own})),prototype:v.optional(v.unknown())}),${strip},v.check((input)=>["constructor"].every((key)=>globalThis.Object.hasOwn(input,key))),v.check((input)=>!globalThis.Object.hasOwn(input,"a")||(globalThis.Object.hasOwn(input,"prototype"))))`,
    )
  })

  it('neither requires __proto__ nor waits on it, as the object does not read it', () => {
    expect(
      object(
        {
          type: 'object',
          properties: { a: { type: 'string' } },
          required: ['__proto__'],
          dependentRequired: { __proto__: ['a'] },
          dependentSchemas: { __proto__: { required: ['z'] } },
        },
        'Schema',
        false,
      ),
    ).toBe('v.looseObject({a:v.exactOptional(v.string())})')
  })
})

// Written as entries: a literal `toString` or `constructor` key is read as the member it shadows.
const named = (entries: readonly (readonly [string, JSONSchema])[]): JSONSchema['properties'] =>
  Object.fromEntries(entries)

describe('a property named like an Object.prototype member (#281)', () => {
  const own = "v.transform((input)=>typeof input==='function'?undefined:input)"

  it('reads an optional one as an own key, and leaves it out of the output when not sent', () => {
    expect(
      object(
        { type: 'object', properties: named([['constructor', { type: 'string' }]]) },
        'Schema',
        false,
      ),
    ).toBe(
      `v.pipe(v.object({constructor:v.optional(v.pipe(v.unknown(),${own},v.optional(v.string())))}),v.transform((input)=>{if(input["constructor"]===undefined)delete input["constructor"];return input}))`,
    )
  })

  it('reads a required one, or one with a default, with nothing to take out', () => {
    expect(
      object(
        {
          type: 'object',
          properties: named([
            ['toString', { type: 'string' }],
            ['valueOf', { type: 'number', default: 1 }],
          ]),
          required: ['toString'],
        },
        'Schema',
        false,
      ),
    ).toBe(
      `v.object({toString:v.pipe(v.unknown(),${own},v.string()),valueOf:v.pipe(v.unknown(),${own},v.optional(v.number(),1))})`,
    )
  })
})
