import { describe, expect, it } from 'vite-plus/test'

import type { JSONSchema } from '../parser/index.js'
import {
  emitOptionsOf,
  missingDefinitionComment,
  planDocument,
  renderDefinitions,
  rootDefinitionKey,
  rootNameOf,
  schemaConstName,
  schemaConstNamer,
  schemaNamer,
  schemaTypeName,
} from './document.js'

describe('emitOptionsOf', () => {
  it('defaults every flag and leaves an unset paramIn out', () => {
    expect(emitOptionsOf(undefined)).toStrictEqual({
      openapi: false,
      readonly: false,
      unsafeCodeExtensions: false,
    })
    expect(emitOptionsOf({ exportType: false, openapi: true, paramIn: 'query' })).toStrictEqual({
      openapi: true,
      readonly: false,
      unsafeCodeExtensions: false,
      paramIn: 'query',
    })
  })
})

describe('schemaNamer / rootNameOf', () => {
  // A name with a hyphen or a digit first is no identifier: `const User-profile` does not parse.
  it.each([
    ['userProfile', 'UserProfile', 'UserProfile'],
    ['user_profile', 'User_profile', 'UserProfile'],
    ['_user', '_user', 'User'],
    ['Address2', 'Address2', 'Address2'],
    ['user-profile', 'UserProfile', 'UserProfile'],
    ['Address-2', 'Address2', 'Address2'],
    ['user-profile_page', 'UserProfilePage', 'UserProfilePage'],
    ['404', '_404', '_404'],
    ['2fa', '_2Fa', '_2Fa'],
    ['user profile', 'UserProfile', 'UserProfile'],
    ['user$profile', 'UserProfile', 'UserProfile'],
    ['-', 'Schema', 'Schema'],
  ])('names %j %s, and %s for an OpenAPI component', (name, plain, component) => {
    expect(schemaNamer(false)(name)).toBe(plain)
    expect(schemaNamer(true)(name)).toBe(component)
  })

  it('names the root after the title, or the fallback', () => {
    expect(rootNameOf({ title: 'user' }, schemaNamer(false))).toBe('User')
    expect(rootNameOf({}, schemaNamer(false))).toBe('Schema')
    expect(rootNameOf({}, schemaNamer(false), 'Schema_')).toBe('Schema_')
  })
})

describe('rootDefinitionKey', () => {
  const Order = { type: 'object', properties: { note: { type: 'string' } } } as const

  it.each<[string, JSONSchema]>([
    ['the root is a $ref to it', { title: 'Order', $ref: '#/$defs/Order', $defs: { Order } }],
    [
      'the root is a $ref to it with its type beside',
      { title: 'Order', $ref: '#/definitions/Order', type: 'object', definitions: { Order } },
    ],
    [
      'the root says what it says',
      { title: 'OrderSchema', description: 'An order', ...Order, $defs: { Order } },
    ],
    ['the root is a title alone', { title: 'order', $defs: { Order } }],
    ['the root is a title and an object', { title: 'Order', type: 'object', $defs: { Order } }],
  ])('is the definition when %s', (_, schema) => {
    expect(rootDefinitionKey(schema, 'OrderSchema', schemaConstNamer(false))).toBe('Order')
  })

  it.each<[string, JSONSchema]>([
    // #717: the two share a `const`, and the root is an object with an order in it.
    [
      'the root asserts something else',
      {
        title: 'Order',
        type: 'object',
        properties: { order: { $ref: '#/$defs/Order' } },
        $defs: { Order },
      },
    ],
    [
      'the root is a $ref to another definition',
      { title: 'Order', $ref: '#/$defs/Line', $defs: { Order, Line: { type: 'string' } } },
    ],
    [
      'the root asserts something beside the $ref',
      { title: 'Order', $ref: '#/$defs/Order', required: ['note'], $defs: { Order } },
    ],
    [
      'the root takes null beside the $ref',
      { title: 'Order', $ref: '#/$defs/Order', nullable: true, $defs: { Order } },
    ],
    [
      'the root has a default beside the $ref',
      { title: 'Order', $ref: '#/$defs/Order', default: {}, $defs: { Order } },
    ],
    [
      'the root has an extension the definition has not',
      { title: 'Order', ...Order, 'x-brand': 'Order', $defs: { Order } },
    ],
    [
      'the root has a discriminator the definition has not',
      { title: 'Order', ...Order, discriminator: { propertyName: 'note' }, $defs: { Order } },
    ],
    [
      'the root asserts nothing under another title',
      { title: 'OrderSchema', type: 'object', $defs: { Order } },
    ],
    ['no definition spells its const', { title: 'Order', $defs: { Line: Order } }],
  ])('is none when %s', (_, schema) => {
    expect(rootDefinitionKey(schema, 'OrderSchema', schemaConstNamer(false))).toBeUndefined()
  })

  // `user-name` and `userName` make one identifier, and are two names.
  it.each([false, true])(
    'is none when the title only makes the same identifier, openapi: %s',
    (openapi) => {
      const schema = {
        title: 'user-name',
        type: 'object',
        $defs: { userName: { type: 'string' } },
      } as const
      expect(rootDefinitionKey(schema, 'UserNameSchema', schemaConstNamer(openapi))).toBeUndefined()
    },
  )

  it('reads the one the root is a $ref to where two definitions spell its const', () => {
    const schema = {
      title: 'Order',
      $ref: '#/$defs/OrderSchema',
      $defs: { Order, OrderSchema: Order },
    } as const
    expect(rootDefinitionKey(schema, 'OrderSchema', schemaConstNamer(false))).toBe('OrderSchema')
  })

  // The `const` keeps the underscore of the title, which a key with a `#` does not spell.
  it('reads the key withRootDefinition gives the root beside a definition that has its const', () => {
    const schema = {
      title: 'order_line',
      $ref: '#/$defs/%23Order_lineSchema',
      $defs: { Order_lineSchema: Order, '#Order_lineSchema': { type: 'object' } },
    } as const
    expect(rootDefinitionKey(schema, 'Order_lineSchema', schemaConstNamer(false))).toBe(
      '#Order_lineSchema',
    )
  })
})

describe('planDocument', () => {
  it('orders definitions after what they refer to and keeps the document as root', () => {
    const schema = {
      title: 'Zoo',
      type: 'object',
      $defs: {
        zoo: { type: 'object', properties: { animals: { $ref: '#/$defs/animal' } } },
        animal: { type: 'object' },
      },
    } as const
    const plan = planDocument(schema, 'Zoo', schemaConstNamer(false))
    expect(plan.rootName).toBe('Zoo')
    expect(plan.hasDefinitions).toBe(true)
    expect(plan.orderedNames).toStrictEqual(['animal', 'zoo'])
    expect(plan.nonRootNames).toStrictEqual(['animal', 'zoo'])
    expect(plan.rootDefinition).toBeUndefined()
    expect(plan.root).toBe(schema)
  })

  it('lifts the definition that shares the root name out of the list', () => {
    const schema = {
      title: 'Animal',
      $defs: { Animal: { type: 'object' }, Zoo: { $ref: '#/$defs/Animal' } },
    } as const
    const plan = planDocument(schema, 'AnimalSchema', schemaConstNamer(false))
    expect(plan.rootName).toBe('AnimalSchema')
    expect(plan.orderedNames).toStrictEqual(['Animal', 'Zoo'])
    expect(plan.nonRootNames).toStrictEqual(['Zoo'])
    expect(plan.root).toBe(schema.$defs.Animal)
  })

  it.each<[string, JSONSchema, readonly (readonly [string, string])[]]>([
    [
      'each by its name',
      { type: 'array', $defs: { Order: {}, 'order-line': {} } },
      [
        ['Order', 'OrderSchema'],
        ['order-line', 'OrderLineSchema'],
      ],
    ],
    [
      'the one that is the root as the root',
      { $ref: '#/$defs/zoo', $defs: { Order: {}, zoo: {} } },
      [
        ['zoo', 'ZooSchema'],
        ['Order', 'OrderSchema'],
      ],
    ],
    // #717
    [
      'one that spells the const of the root with Schema again',
      { type: 'array', $defs: { Zoo: {} } },
      [['Zoo', 'ZooSchemaSchema']],
    ],
    [
      'each that spells it with Schema once more than the one before',
      { type: 'array', $defs: { ZooSchema: {}, Zoo: {} } },
      [
        ['ZooSchema', 'ZooSchemaSchema'],
        ['Zoo', 'ZooSchemaSchemaSchema'],
      ],
    ],
    [
      'two that spell one const apart',
      { type: 'array', $defs: { user: {}, User: {} } },
      [
        ['user', 'UserSchema'],
        ['User', 'UserSchemaSchema'],
      ],
    ],
    [
      'two that make one identifier apart',
      { type: 'array', $defs: { 'user-name': {}, userName: {} } },
      [
        ['user-name', 'UserNameSchema'],
        ['userName', 'UserNameSchemaSchema'],
      ],
    ],
    // The type beside `Schema` is `Schema`, and so would the one beside `SchemaSchema` be.
    [
      'two that spell one type apart',
      { type: 'array', $defs: { Schema: {}, SchemaSchema: {} } },
      [
        ['Schema', 'Schema'],
        ['SchemaSchema', 'SchemaSchemaSchema'],
      ],
    ],
  ])('declares %s', (_, schema, expected) => {
    const plan = planDocument(schema, 'ZooSchema', schemaConstNamer(false))
    expect([...plan.constNames]).toStrictEqual(expected)
  })

  // Effect's module imports `Schema`, so no definition is declared as that.
  it('declares no definition by the name the module imports', () => {
    const schema = { type: 'array', $defs: { Schema: {}, SchemaSchema: {}, Zoo: {} } } as const
    const plan = planDocument(schema, 'Schema_', schemaConstNamer(false), 'Schema')
    expect([...plan.constNames]).toStrictEqual([
      ['Schema', 'SchemaSchema'],
      ['SchemaSchema', 'SchemaSchemaSchema'],
      ['Zoo', 'ZooSchema'],
    ])
  })

  it('plans a document without definitions as its root alone', () => {
    const plan = planDocument({ type: 'string' }, 'Schema', schemaConstNamer(false))
    expect(plan.hasDefinitions).toBe(false)
    expect(plan.orderedNames).toStrictEqual([])
    expect(plan.nonRootNames).toStrictEqual([])
  })
})

describe('schemaConstName and schemaTypeName', () => {
  it.each([
    ['User', 'UserSchema', 'User'],
    ['UserSchema', 'UserSchema', 'User'],
    ['Schema', 'Schema', 'Schema'],
    ['Schema_', 'Schema_Schema', 'Schema_'],
    // A type named after a global one would hide it in the module (#846).
    ['Record', 'RecordSchema', 'RecordType'],
    ['ErrorSchema', 'ErrorSchema', 'ErrorType'],
    ['RecordType', 'RecordTypeSchema', 'RecordType'],
    // So would one named after a global type of the web platform (#849).
    ['Response', 'ResponseSchema', 'ResponseType'],
    ['EventSchema', 'EventSchema', 'EventType'],
  ])('declares %s as the const %s of the type %s', (name, constName, typeName) => {
    expect(schemaConstName(name)).toBe(constName)
    expect(schemaTypeName(constName)).toBe(typeName)
  })

  it('names a definition the const it is declared as', () => {
    expect(schemaConstNamer(true)('street-address')).toBe('StreetAddressSchema')
  })

  it('names a definition the const its document gives it', () => {
    const toName = schemaConstNamer(false, new Map([['Order', 'OrderSchemaSchema']]))
    expect(toName('Order')).toBe('OrderSchemaSchema')
    expect(toName('Line')).toBe('LineSchema')
  })
})

describe('renderDefinitions', () => {
  it('renders every non-root definition and comments on a missing one', () => {
    const plan = planDocument(
      { $defs: { A: { type: 'string' }, B: { $ref: '#/$defs/Missing' } } },
      'Schema',
      schemaConstNamer(false),
    )
    expect(
      renderDefinitions(
        { ...plan, nonRootNames: [...plan.nonRootNames, 'Missing'] },
        (name) => name.toLowerCase(),
        (definition, name) =>
          `${name}:${typeof definition.type === 'string' ? definition.type : 'ref'}`,
      ),
    ).toBe(['a:string', 'b:ref', missingDefinitionComment('Missing')].join('\n\n'))
  })

  it.each([
    ['User', '// ⚠️ missing definition for User'],
    // Each of these ends a comment, and the rest of the name would be code (#827).
    ['a\nb\rc\u2028d\u2029e', '// ⚠️ missing definition for a b c d e'],
  ])('writes the missing-definition comment with the name %j', (name, expected) => {
    expect(missingDefinitionComment(name)).toBe(expected)
  })
})
