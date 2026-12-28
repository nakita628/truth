import { Value } from 'typebox/value'
import { describe, expect, it } from 'vite-plus/test'
import { PaymentSchema as DependentPayment } from '../dependent-schemas/output.ts'
import { ConditionalsSchema as ScalarConditionals } from '../conditional-scalar/output.ts'
import { LimitsSchema as UntypedConditionals } from '../conditional-untyped/output.ts'
import { OrderSchema as FalseSchema } from '../false-schema/output.ts'
import { ContactsSchema as Contacts } from '../not-beside-keywords/output.ts'
import { ParcelSchema as RefInConditional } from '../ref-in-conditional/output.ts'
import { ContactSchema as Contact } from '../oneof-beside-anyof/output.ts'
import { BatchSchema as UniqueBatch } from '../unique-items-equality/output.ts'
import { OrderSchema as UnevaluatedOrder } from '../unevaluated-items-array/output.ts'
import { SurveySchema as Survey } from '../required-message/output.ts'
import { SettingSchema as CompositeValues } from '../composite-values/output.ts'
import { AnimalSchema as RootReadByDefinition } from '../root-read-by-definition/output.ts'
import { RegistrySchema as DefinitionNamedSchema } from '../definition-named-schema/output.ts'
import { AccountHolderSchema as DefinitionNames } from '../definition-names/output.ts'
import { OwnerSchema as EscapedRefNames } from '../ref-escaped-names/output.ts'
import { LabelSchema as StringLiterals } from '../string-literals/output.ts'
import { LengthsSchema as CodePointLengths } from '../string-length-code-points/output.ts'
import { OrderSchema as RootNameCollision } from '../root-name-collision/output.ts'
import { EnvelopeSchema as RootNameDistinct } from '../root-name-distinct/output.ts'
import { NodeSchema as RootNameCollisionCyclic } from '../root-name-collision-cyclic/output.ts'
import { NodeSchema as RootRefInDefinition } from '../root-ref-in-definition/output.ts'
import { FallbacksSchema as MessageFallbacks } from '../message-fallbacks/output.ts'
import { HeldSchema as UnevaluatedUnionSchema } from '../unevaluated-union-schema/output.ts'
import { UserSchema as DefsUser } from '../$defs/output.ts'
import { ChoiceSchema as EnumBesideKeywords } from '../enum-beside-keywords/output.ts'
import { ConfigSchema as AdditionalConfig } from '../additional-properties/output.ts'
import { BoundedSchema as Bounded } from '../allof-keyword/output.ts'
import { CommandSchema as ConstMember } from '../const-member/output.ts'
import { AmountSchema as Amount } from '../bigint-bounds/output.ts'
import { LimitsSchema as Limits } from '../bigint-defaults/output.ts'
import { KeysSchema as Keys } from '../property-names/output.ts'
import { BatchSchema as ListBesideObjectKeywords } from '../list-beside-object-keywords/output.ts'
import { TuplesSchema as Tuples } from '../prefix-items-shape/output.ts'
import { RequestSchema as RequiredUndeclaredKey } from '../required-undeclared-key/output.ts'
import { ListsSchema as Lists } from '../items-list/output.ts'
import { BesideSchema as AllOfSiblings } from '../allof-siblings/output.ts'
import { PatternSchema as PatternUnicodeFlag } from '../pattern-unicode-flag/output.ts'
import { BesideSchema as UnionBesideType } from '../union-beside-type/output.ts'
import { ConditionalSchema as Conditional } from '../conditional-beside/output.ts'
import { BatchSchema as Batch } from '../ref-array-items/output.ts'
import { BatchSchema as NotAnyValue } from '../not-any-value/output.ts'
import { LabelsSchema as RecordRequired } from '../record-required/output.ts'
import { ClosedSchema as AdditionalBesideAllOf } from '../additional-beside-allof/output.ts'
import { RefSiblingsSchema as RefSiblings } from '../ref-siblings/output.ts'
import { UntypedSchema as Untyped } from '../untyped-keywords/output.ts'
import { EventSchema as OpenObject } from '../open-object/output.ts'
import { UploadSchema as NotUndeclaredKey } from '../not-undeclared-key/output.ts'
import { DefaultsSchema as Defaults } from '../default-emitted/output.ts'
import { GlyphSchema as PatternCodePoints } from '../pattern-code-points/output.ts'
import { SizesSchema as Sizes } from '../fixed-width-range/output.ts'
import { RequestSchema as Int64BesideCombinator } from '../int64-beside-combinator/output.ts'
import { MetadataSchema as Metadata } from '../pattern-hex/output.ts'
import { CombinedSchema as AllofCombined } from '../allof/output.ts'
import { StringOrNumberSchema as AnyofStringOrNumber } from '../anyof/output.ts'
import { ASchema as CircularA } from '../circular/output.ts'
import { LookupSchema as ObjectTypeBesideUnion } from '../object-type-beside-union/output.ts'
import { ASchema as DefinitionsA } from '../definitions/output.ts'
import { PetSchema as DiscriminatedPet } from '../discriminated-union/output.ts'
import { RequestSchema as Int64RequiredMember } from '../int64-required-member/output.ts'
import { SearchSchema as TypeList } from '../type-list/output.ts'
import { RowSchema as PrefixItemsContains } from '../prefix-items-contains/output.ts'
import { UserSchema as ErrUser } from '../error-messages/output.ts'
import { ConditionalSchema as IfThenElseConditional } from '../if-then-else/output.ts'
import { CodeSchema as LengthMessageCode } from '../length-message/output.ts'
import { NotStringSchema as NotString } from '../not/output.ts'
import { UserSchema as MetaUser } from '../meta/output.ts'
import { OrderSchema as NestedOrder } from '../nested/output.ts'
import { ShapeSchema as OneofShape } from '../oneof/output.ts'
import { ProfileSchema as KeywordsBesideCombinator } from '../keywords-beside-combinator/output.ts'
import { ConfigSchema as ReadonlyConfig } from '../readonly/output.ts'
import { Schema as SimpleSchema } from '../simple/output.ts'
import { RequestSchema as ObjectDefaultKeys } from '../object-default-keys/output.ts'
import { OrderSchema as SplitNestedOrder } from '../split-nested/output.ts'
import { Schema as SelfReferenceSchema } from '../self-reference/output.ts'
import { UserSchema as SplitRefsUser } from '../split-refs/output.ts'
import { UserSchema as TitleUser } from '../title/output.ts'
import { QuerySchema as WireBooleanQuery } from '../wire-boolean/output.ts'
import { QuerySchema as WireNumberQuery } from '../wire-number/output.ts'
import { ProtoSchema as Proto } from '../proto-key/output.ts'
import { DefaultsSchema as DefaultDepth } from '../default-depth/output.ts'
import { OpenSchema as OpenObjectKeys } from '../open-object-keys/output.ts'
import { SiblingsSchema as SiblingObjectKeys } from '../sibling-object-keys/output.ts'
import { BesideSchema as Beside } from '../combinator-beside/output.ts'
import { ShadowedSchema as Shadowed } from '../allof-shadowed-key/output.ts'
import { UnevaluatedSchema as Unevaluated } from '../unevaluated-union/output.ts'
import { UnionKeysSchema as UnionKeys } from '../unevaluated-union-keys/output.ts'
import { InnerDefaultSchema as InnerDefault } from '../allof-inner-default/output.ts'
import { ObjectSchema as ShadowedObject } from '../shadowed-globals/output.ts'

describe('root-ref-in-definition: `#` in a definition names the document, not the definition (#560)', () => {
  it.each<[unknown, boolean]>([
    // A branch holds nodes of either kind, as the root reference says.
    [{ kind: 'branch', children: [{ kind: 'leaf', value: 1 }] }, true],
    [{ kind: 'branch', children: [{ kind: 'branch', children: [{ kind: 'leaf' }] }] }, true],
    [{ kind: 'branch', children: [] }, true],
    [{ kind: 'leaf' }, true],
    [{ kind: 'branch', children: [5] }, false],
    [{ kind: 'branch', children: [{ kind: 'leaf', value: 'x' }] }, false],
    [{ kind: 'branch', children: [{ kind: 'branch' }] }, false],
    [{ kind: 'twig' }, false],
  ])('takes %j: %s', (value, expected) => {
    expect(Value.Check(RootRefInDefinition, value)).toBe(expected)
  })
})

describe('root-name-collision: a title that spells the const of a definition changes no value (#717)', () => {
  describe.each([
    ['OrderSchema', RootNameCollision],
    ['Envelope', RootNameDistinct],
  ])('titled %s', (_, schema) => {
    it.each<[unknown, unknown]>([
      [{}, null],
      [{ order: 42 }, null],
      [{ order: { note: 10 } }, null],
      [{ order: { note: 'ok' } }, { order: { note: 'ok' } }],
    ])('reads %j as %j', (value, expected) => {
      expect(Value.Check(schema, value) ? value : null).toStrictEqual(expected)
    })
  })
})

describe('root-name-collision-cyclic: the root and the definition refer to each other (#717)', () => {
  it.each<[unknown, boolean]>([
    [{ first: { value: 1 } }, true],
    [{ first: { value: 1, next: { value: 2 }, list: { first: { value: 3 } } } }, true],
    // `next` is the definition and `list` the root: neither is read as the other.
    [{ first: { value: 1, next: { first: { value: 2 } } } }, false],
    [{ first: { value: 1, list: { value: 2 } } }, false],
    [{ value: 1 }, false],
  ])('takes %j: %s', (value, expected) => {
    expect(Value.Check(RootNameCollisionCyclic, value)).toBe(expected)
  })
})

describe('message-fallbacks: an empty message is none, and a keyword with none reports the node\'s (#358)', () => {
  it('writes the node message on each array keyword that has none of its own', () => {
    expect(MessageFallbacks.properties.tags.errorMessage).toStrictEqual({
      type: 'bad tags',
      minItems: 'bad tags',
      maxItems: 'too many tags',
      uniqueItems: 'bad tags',
    })
  })

  it('reads an empty message as none', () => {
    expect(MessageFallbacks.properties.name.errorMessage).toBe('bad name')
    expect('errorMessage' in MessageFallbacks.properties.code).toBe(false)
  })

  it('checks the values as before', () => {
    expect(Value.Check(MessageFallbacks, { tags: ['a', 'b'], name: 'ab', code: 'ab' })).toBe(true)
    expect(Value.Check(MessageFallbacks, { tags: [] })).toBe(false)
  })
})

describe('unevaluated-union-schema: unevaluatedProperties holding a schema beside a union (#392)', () => {
  it.each<[unknown, boolean]>([
    [{ oneOf: { a: 's' } }, true],
    [{ oneOf: { a: 's', extra: 't' } }, true],
    [{ oneOf: { a: 's', extra: 1 } }, false],
    [{ oneOf: { d: 1, extra: 't' } }, true],
    // `a` is evaluated only by the member the value meets, so here it is held to the schema.
    [{ oneOf: { d: 1, a: 5 } }, false],
    [{ patterned: 'text' }, true],
    [{ patterned: { a: 's', n: 1 } }, true],
    [{ patterned: { a: 's', n: 's' } }, false],
    [{ patterned: { 'x-flag': true } }, true],
    [{ patterned: { 'x-flag': 1 } }, false],
  ])('checks %j', (value, expected) => {
    expect(Value.Check(UnevaluatedUnionSchema, value)).toBe(expected)
  })
})

describe('simple', () => {
  it('valid', () => {
    const result = Value.Check(SimpleSchema, { name: 'taro' })
    const errors = [...Value.Errors(SimpleSchema, { name: 'taro' })]
    expect(result).toBe(true)
    expect(errors).toStrictEqual([])
  })

  it('invalid: missing name', () => {
    const result = Value.Check(SimpleSchema, { age: 1 })
    const errors = [...Value.Errors(SimpleSchema, { age: 1 })]
    expect(result).toBe(false)
    expect(errors).toStrictEqual([
      {
        keyword: 'required',
        schemaPath: '#',
        instancePath: '',
        params: { requiredProperties: ['name'] },
        message: 'must have required properties name',
      },
    ])
  })

  it('invalid: wrong type', () => {
    const result = Value.Check(SimpleSchema, { name: 1 })
    const errors = [...Value.Errors(SimpleSchema, { name: 1 })]
    expect(result).toBe(false)
    expect(errors).toStrictEqual([
      {
        keyword: 'type',
        schemaPath: '#/properties/name',
        instancePath: '/name',
        params: { type: 'string' },
        message: 'must be string',
      },
    ])
  })
})

describe('title', () => {
  it('valid', () => {
    const result = Value.Check(TitleUser, { name: 'taro', email: 'a@b.com' })
    const errors = [...Value.Errors(TitleUser, { name: 'taro', email: 'a@b.com' })]
    expect(result).toBe(true)
    expect(errors).toStrictEqual([])
  })

  it('invalid: bad email format', () => {
    const result = Value.Check(TitleUser, { name: 'a', email: 'not-email' })
    const errors = [...Value.Errors(TitleUser, { name: 'a', email: 'not-email' })]
    expect(result).toBe(false)
    expect(errors).toStrictEqual([
      {
        keyword: 'format',
        schemaPath: '#/properties/email',
        instancePath: '/email',
        params: { format: 'email' },
        message: 'must match format "email"',
      },
    ])
  })
})

describe('error-messages', () => {
  it('valid', () => {
    const value = { name: 'taro', age: 30, tags: ['a'] }
    const result = Value.Check(ErrUser, value)
    const errors = [...Value.Errors(ErrUser, value)]
    expect(result).toBe(true)
    expect(errors).toStrictEqual([])
  })

  it('invalid: minimum bounds', () => {
    const value = { name: '', age: -1, tags: [] }
    const result = Value.Check(ErrUser, value)
    const errors = [...Value.Errors(ErrUser, value)]
    expect(result).toBe(false)
    expect(errors).toStrictEqual([
      {
        keyword: 'minLength',
        schemaPath: '#/properties/name',
        instancePath: '/name',
        params: { limit: 3 },
        message: 'must not have fewer than 3 characters',
      },
      {
        keyword: 'pattern',
        schemaPath: '#/properties/name',
        instancePath: '/name',
        params: { pattern: '^[a-zA-Z]+$' },
        message: 'must match pattern "^[a-zA-Z]+$"',
      },
      {
        keyword: 'minimum',
        schemaPath: '#/properties/age',
        instancePath: '/age',
        params: { comparison: '>=', limit: 0 },
        message: 'must be >= 0',
      },
      {
        keyword: 'minItems',
        schemaPath: '#/properties/tags',
        instancePath: '/tags',
        params: { limit: 1 },
        message: 'must not have fewer than 1 items',
      },
    ])
  })

  it('invalid: maximum bounds', () => {
    const value = { name: '123', age: 200, tags: ['a', 'b', 'c', 'd', 'e', 'f'] }
    const result = Value.Check(ErrUser, value)
    const errors = [...Value.Errors(ErrUser, value)]
    expect(result).toBe(false)
    expect(errors).toStrictEqual([
      {
        keyword: 'pattern',
        schemaPath: '#/properties/name',
        instancePath: '/name',
        params: { pattern: '^[a-zA-Z]+$' },
        message: 'must match pattern "^[a-zA-Z]+$"',
      },
      {
        keyword: 'maximum',
        schemaPath: '#/properties/age',
        instancePath: '/age',
        params: { comparison: '<=', limit: 120 },
        message: 'must be <= 120',
      },
      {
        keyword: 'maxItems',
        schemaPath: '#/properties/tags',
        instancePath: '/tags',
        params: { limit: 5 },
        message: 'must not have more than 5 items',
      },
    ])
  })
})

describe('allof', () => {
  it('valid', () => {
    const value = { name: 'x', age: 1 }
    const result = Value.Check(AllofCombined, value)
    const errors = [...Value.Errors(AllofCombined, value)]
    expect(result).toBe(true)
    expect(errors).toStrictEqual([])
  })

  it('invalid: missing required from second schema', () => {
    const value = { name: 'x' }
    const result = Value.Check(AllofCombined, value)
    const errors = [...Value.Errors(AllofCombined, value)]
    expect(result).toBe(false)
    expect(errors).toStrictEqual([
      {
        keyword: 'required',
        schemaPath: '#/allOf/1',
        instancePath: '',
        params: { requiredProperties: ['age'] },
        message: 'must have required properties age',
      },
    ])
  })
})

describe('pattern-hex', () => {
  it('treats a braced hex escape as a unicode range', () => {
    expect(Value.Check(Metadata, 'あ')).toBe(true)
  })
})

describe('definition-names: a name that is no identifier reads its own definition', () => {
  it.each([{}, { code: 2 }, { home: { street: 'A' } }, { work: 'A' }, { tree: { children: [{ children: [] }] } }])('accepts %j', (rest) => {
    const value = { name: 'Ada', ...rest }
    expect(Value.Check(DefinitionNames, value)).toBe(true)
  })

  // `Address-2` is an object and `Address2` a string.
  it.each([{ name: '' }, { code: '2' }, { home: 'A' }, { work: { street: 'A' } }, { tree: { children: [1] } }])('rejects %j', (rest) => {
    const value = { name: 'Ada', ...rest }
    expect(Value.Check(DefinitionNames, value)).toBe(false)
  })
})

describe('root-read-by-definition: a definition may refer to the one that is the root', () => {
  it.each([{ name: 'a' }, { name: 'a', color: 'red' }])('accepts %j', (value) => {
    expect(Value.Check(RootReadByDefinition, value)).toBe(true)
  })

  it.each([{}, { name: 'a', color: 'green' }, [{ name: 'a' }]])('rejects %j', (value) => {
    expect(Value.Check(RootReadByDefinition, value)).toBe(false)
  })
})

describe('definition-named-schema: a definition may have the name of the import', () => {
  it.each([{}, { label: 'a' }, { schema: { name: 'a', of: { name: 'b' } } }])('accepts %j', (value) => {
    expect(Value.Check(DefinitionNamedSchema, value)).toBe(true)
  })

  it.each([{ label: { name: 'a' } }, { schema: 'a' }, { schema: { name: 'a', of: {} } }])('rejects %j', (value) => {
    expect(Value.Check(DefinitionNamedSchema, value)).toBe(false)
  })
})

describe('ref-escaped-names: ~1 and ~0 of a $ref are / and ~', () => {
  it.each([{}, { pet: 'Rex' }, { code: 1 }, { flag: true }, { tree: { next: { next: {} } } }])('accepts %j', (value) => {
    expect(Value.Check(EscapedRefNames, value)).toBe(true)
  })

  it.each([{ pet: 1 }, { code: 'a' }, { flag: 'a' }, { tree: { next: 1 } }])('rejects %j', (value) => {
    expect(Value.Check(EscapedRefNames, value)).toBe(false)
  })
})

describe('string-literals: a string is matched as it is, whatever it holds (#827)', () => {
  // Both quotes, a line break and a backslash at the end.
  const text = `it's "a"\n\\`

  it.each([{ one: text }, { mixed: text }, { mixed: 1 }, { listed: [text] }, { constant: text }, { lines: 'a\nb' }, { lines: 'c' }, { line: 'a\nb' }, { branded: text }, { tagged: { [text]: 'a' } }, { tagged: { [text]: 'b' } }])('accepts %j', (value) => {
    expect(Value.Check(StringLiterals, value)).toBe(true)
  })

  it.each([{ one: `it's "a"\n` }, { mixed: 2 }, { listed: ['a'] }, { constant: 'a' }, { lines: 'a' }, { line: 'a\\nb' }, { branded: 1 }, { tagged: { [text]: 'c' } }, { tagged: {} }])('rejects %j', (value) => {
    expect(Value.Check(StringLiterals, value)).toBe(false)
  })
})

describe('composite-values: an object or an array is compared by content (#741, #742)', () => {
  it.each([{}, { point: { x: 1, y: 2 } }, { point: { y: 2, x: 1 } }, { pair: [1, 2] }, { either: { a: 1 } }, { either: 'off' }, { other: { a: 2 } }, { others: [2] }])('accepts %j', (value) => {
    expect(Value.Check(CompositeValues, value)).toBe(true)
  })

  it.each([{ point: { x: 1 } }, { point: 'x' }, { point: { x: 1, y: 2, z: 3 } }, { pair: [1] }, { pair: [2, 1] }, { either: { a: 2 } }, { either: 'on' }, { other: { a: 1 } }, { others: [1] }, { others: 'x' }])('rejects %j', (value) => {
    expect(Value.Check(CompositeValues, value)).toBe(false)
  })
})

describe('allof-keyword', () => {
  it('keeps a minimum folded onto the integer', () => {
    expect(Value.Check(Bounded, 5)).toBe(true)
    expect(Value.Check(Bounded, 3)).toBe(false)
    expect(Value.Check(Bounded, 5.5)).toBe(false)
  })
})

describe('anyof', () => {
  it('valid: string', () => {
    const result = Value.Check(AnyofStringOrNumber, 'hello')
    const errors = [...Value.Errors(AnyofStringOrNumber, 'hello')]
    expect(result).toBe(true)
    expect(errors).toStrictEqual([])
  })

  it('valid: number', () => {
    const result = Value.Check(AnyofStringOrNumber, 42)
    const errors = [...Value.Errors(AnyofStringOrNumber, 42)]
    expect(result).toBe(true)
    expect(errors).toStrictEqual([])
  })

  it('invalid: boolean', () => {
    const result = Value.Check(AnyofStringOrNumber, true)
    const errors = [...Value.Errors(AnyofStringOrNumber, true)]
    expect(result).toBe(false)
    expect(errors).toStrictEqual([
      {
        keyword: 'type',
        schemaPath: '#/anyOf/0',
        instancePath: '',
        params: { type: 'string' },
        message: 'must be string',
      },
      {
        keyword: 'type',
        schemaPath: '#/anyOf/1',
        instancePath: '',
        params: { type: 'number' },
        message: 'must be number',
      },
      {
        keyword: 'anyOf',
        schemaPath: '#',
        instancePath: '',
        params: {},
        message: 'must match a schema in anyOf',
      },
    ])
  })
})

describe('oneof', () => {
  it('valid: circle', () => {
    const value = { kind: 'circle', radius: 5 }
    const result = Value.Check(OneofShape, value)
    const errors = [...Value.Errors(OneofShape, value)]
    expect(result).toBe(true)
    expect(errors).toStrictEqual([])
  })

  it('valid: rectangle', () => {
    const value = { kind: 'rectangle', width: 1, height: 2 }
    const result = Value.Check(OneofShape, value)
    const errors = [...Value.Errors(OneofShape, value)]
    expect(result).toBe(true)
    expect(errors).toStrictEqual([])
  })

  it('invalid: unknown kind', () => {
    const value = { kind: 'triangle' }
    const result = Value.Check(OneofShape, value)
    const errors = [...Value.Errors(OneofShape, value)]
    expect(result).toBe(false)
    expect(errors).toStrictEqual([
      {
        keyword: 'required',
        schemaPath: '#/anyOf/0',
        instancePath: '',
        params: { requiredProperties: ['radius'] },
        message: 'must have required properties radius',
      },
      {
        keyword: 'const',
        schemaPath: '#/anyOf/0/properties/kind',
        instancePath: '/kind',
        params: { allowedValue: 'circle' },
        message: 'must be equal to constant',
      },
      {
        keyword: 'required',
        schemaPath: '#/anyOf/1',
        instancePath: '',
        params: { requiredProperties: ['width', 'height'] },
        message: 'must have required properties width, height',
      },
      {
        keyword: 'const',
        schemaPath: '#/anyOf/1/properties/kind',
        instancePath: '/kind',
        params: { allowedValue: 'rectangle' },
        message: 'must be equal to constant',
      },
      {
        keyword: 'anyOf',
        schemaPath: '#',
        instancePath: '',
        params: {},
        message: 'must match a schema in anyOf',
      },
    ])
  })
})

describe('additional-properties', () => {
  it('valid', () => {
    const result = Value.Check(AdditionalConfig, { a: 'hello' })
    const errors = [...Value.Errors(AdditionalConfig, { a: 'hello' })]
    expect(result).toBe(true)
    expect(errors).toStrictEqual([])
  })

  it('invalid: value type mismatch', () => {
    const result = Value.Check(AdditionalConfig, { a: 1 })
    const errors = [...Value.Errors(AdditionalConfig, { a: 1 })]
    expect(result).toBe(false)
    expect(errors).toStrictEqual([
      {
        keyword: 'type',
        schemaPath: '#/patternProperties/^.*$',
        instancePath: '/a',
        params: { type: 'string' },
        message: 'must be string',
      },
    ])
  })
})

describe('nested', () => {
  it('valid', () => {
    const value = {
      id: 1,
      customer: { name: 'a', email: 'a@b.com' },
      items: [{ name: 'x', price: 1, quantity: 1 }],
      status: 'pending',
    }
    const result = Value.Check(NestedOrder, value)
    const errors = [...Value.Errors(NestedOrder, value)]
    expect(result).toBe(true)
    expect(errors).toStrictEqual([])
  })

  it('invalid: multiple nested errors', () => {
    const value = {
      id: 1.5,
      customer: { name: '', email: 'x' },
      items: [],
      status: 'unknown',
    }
    const result = Value.Check(NestedOrder, value)
    const errors = [...Value.Errors(NestedOrder, value)]
    expect(result).toBe(false)
    expect(errors).toStrictEqual([
      {
        keyword: 'type',
        schemaPath: '#/properties/id',
        instancePath: '/id',
        params: { type: 'integer' },
        message: 'must be integer',
      },
      {
        keyword: 'minLength',
        schemaPath: '#/properties/customer/properties/name',
        instancePath: '/customer/name',
        params: { limit: 1 },
        message: 'must not have fewer than 1 characters',
      },
      {
        keyword: 'format',
        schemaPath: '#/properties/customer/properties/email',
        instancePath: '/customer/email',
        params: { format: 'email' },
        message: 'must match format "email"',
      },
      {
        keyword: 'const',
        schemaPath: '#/properties/status/anyOf/0',
        instancePath: '/status',
        params: { allowedValue: 'pending' },
        message: 'must be equal to constant',
      },
      {
        keyword: 'const',
        schemaPath: '#/properties/status/anyOf/1',
        instancePath: '/status',
        params: { allowedValue: 'confirmed' },
        message: 'must be equal to constant',
      },
      {
        keyword: 'const',
        schemaPath: '#/properties/status/anyOf/2',
        instancePath: '/status',
        params: { allowedValue: 'shipped' },
        message: 'must be equal to constant',
      },
      {
        keyword: 'const',
        schemaPath: '#/properties/status/anyOf/3',
        instancePath: '/status',
        params: { allowedValue: 'delivered' },
        message: 'must be equal to constant',
      },
      {
        keyword: 'anyOf',
        schemaPath: '#/properties/status',
        instancePath: '/status',
        params: {},
        message: 'must match a schema in anyOf',
      },
    ])
  })
})

describe('$defs', () => {
  it('valid', () => {
    const value = { name: 'taro', address: { street: 's', city: 'c' } }
    const result = Value.Check(DefsUser, value)
    const errors = [...Value.Errors(DefsUser, value)]
    expect(result).toBe(true)
    expect(errors).toStrictEqual([])
  })

  it('invalid: nested ref violations', () => {
    const value = { name: 1, address: { street: 1 } }
    const result = Value.Check(DefsUser, value)
    const errors = [...Value.Errors(DefsUser, value)]
    expect(result).toBe(false)
    expect(errors).toStrictEqual([
      {
        keyword: 'type',
        schemaPath: '#/properties/name',
        instancePath: '/name',
        params: { type: 'string' },
        message: 'must be string',
      },
      {
        keyword: 'required',
        schemaPath: '#/properties/address',
        instancePath: '/address',
        params: { requiredProperties: ['city'] },
        message: 'must have required properties city',
      },
      {
        keyword: 'type',
        schemaPath: '#/properties/address/properties/street',
        instancePath: '/address/street',
        params: { type: 'string' },
        message: 'must be string',
      },
    ])
  })
})

describe('definitions', () => {
  it('valid', () => {
    const result = Value.Check(DefinitionsA, { b: { c: 'hello' } })
    const errors = [...Value.Errors(DefinitionsA, { b: { c: 'hello' } })]
    expect(result).toBe(true)
    expect(errors).toStrictEqual([])
  })

  it('invalid: nested type', () => {
    const result = Value.Check(DefinitionsA, { b: { c: 1 } })
    const errors = [...Value.Errors(DefinitionsA, { b: { c: 1 } })]
    expect(result).toBe(false)
    expect(errors).toStrictEqual([
      {
        keyword: 'type',
        schemaPath: '#/properties/b/properties/c',
        instancePath: '/b/c',
        params: { type: 'string' },
        message: 'must be string',
      },
    ])
  })
})

describe('enum-beside-keywords: a listed value meets the keywords beside it (#733)', () => {
  it.each([{}, { pick: { id: 1 } }, { code: 'abc' }, { level: 1 }, { level: 5 }, { plain: {} }, { plain: { id: 1 } }])('accepts %j', (value) => {
    expect(Value.Check(EnumBesideKeywords, value)).toBe(true)
  })

  it.each([{ pick: {} }, { pick: { id: 2 } }, { code: 'a' }, { level: 9 }, { none: 'a' }, { none: 'abc' }])('rejects %j', (value) => {
    expect(Value.Check(EnumBesideKeywords, value)).toBe(false)
  })
})

describe('readonly', () => {
  it('valid', () => {
    const result = Value.Check(ReadonlyConfig, { name: 'foo', tags: ['x'] })
    const errors = [...Value.Errors(ReadonlyConfig, { name: 'foo', tags: ['x'] })]
    expect(result).toBe(true)
    expect(errors).toStrictEqual([])
  })

  it('invalid: wrong types', () => {
    const result = Value.Check(ReadonlyConfig, { name: 1, tags: [1] })
    const errors = [...Value.Errors(ReadonlyConfig, { name: 1, tags: [1] })]
    expect(result).toBe(false)
    expect(errors).toStrictEqual([
      {
        keyword: 'type',
        schemaPath: '#/properties/name',
        instancePath: '/name',
        params: { type: 'string' },
        message: 'must be string',
      },
      {
        keyword: 'type',
        schemaPath: '#/properties/tags/items',
        instancePath: '/tags/0',
        params: { type: 'string' },
        message: 'must be string',
      },
    ])
  })
})

describe('const-member: a const holds beside a $ref and in an allOf (#739)', () => {
  it.each([{}, { either: { mode: 'draft' } }, { either: { mode: 'publish', title: 'R' } }, { mode: 'draft' }, { id: 5 }, { none: null }])('accepts %j', (value) => {
    expect(Value.Check(ConstMember, value)).toBe(true)
  })

  it.each([{ either: { mode: 'publish' } }, { either: { mode: 'publish', title: 42 } }, { mode: 'publish' }, { id: 6 }, { none: 'a' }])('rejects %j', (value) => {
    expect(Value.Check(ConstMember, value)).toBe(false)
  })
})

describe('split-refs', () => {
  it('valid', () => {
    const value = { name: 'taro', address: { street: 's', city: 'c' } }
    const result = Value.Check(SplitRefsUser, value)
    const errors = [...Value.Errors(SplitRefsUser, value)]
    expect(result).toBe(true)
    expect(errors).toStrictEqual([])
  })

  it('invalid: nested type mismatches', () => {
    const value = { name: 1, address: { street: 1, city: 1 } }
    const result = Value.Check(SplitRefsUser, value)
    const errors = [...Value.Errors(SplitRefsUser, value)]
    expect(result).toBe(false)
    expect(errors).toStrictEqual([
      {
        keyword: 'type',
        schemaPath: '#/properties/name',
        instancePath: '/name',
        params: { type: 'string' },
        message: 'must be string',
      },
      {
        keyword: 'type',
        schemaPath: '#/properties/address/properties/street',
        instancePath: '/address/street',
        params: { type: 'string' },
        message: 'must be string',
      },
      {
        keyword: 'type',
        schemaPath: '#/properties/address/properties/city',
        instancePath: '/address/city',
        params: { type: 'string' },
        message: 'must be string',
      },
    ])
  })
})

describe('split-nested', () => {
  it('valid', () => {
    const value = {
      id: 1,
      customer: { name: 'a', email: 'a@b.com' },
      status: 'pending',
    }
    const result = Value.Check(SplitNestedOrder, value)
    const errors = [...Value.Errors(SplitNestedOrder, value)]
    expect(result).toBe(true)
    expect(errors).toStrictEqual([])
  })

  it('invalid: multiple nested errors', () => {
    const value = { id: 1.5, customer: { name: 1, email: 'x' }, status: 'bad' }
    const result = Value.Check(SplitNestedOrder, value)
    const errors = [...Value.Errors(SplitNestedOrder, value)]
    expect(result).toBe(false)
    expect(errors).toStrictEqual([
      {
        keyword: 'type',
        schemaPath: '#/properties/id',
        instancePath: '/id',
        params: { type: 'integer' },
        message: 'must be integer',
      },
      {
        keyword: 'type',
        schemaPath: '#/properties/customer/properties/name',
        instancePath: '/customer/name',
        params: { type: 'string' },
        message: 'must be string',
      },
      {
        keyword: 'format',
        schemaPath: '#/properties/customer/properties/email',
        instancePath: '/customer/email',
        params: { format: 'email' },
        message: 'must match format "email"',
      },
      {
        keyword: 'const',
        schemaPath: '#/properties/status/anyOf/0',
        instancePath: '/status',
        params: { allowedValue: 'pending' },
        message: 'must be equal to constant',
      },
      {
        keyword: 'const',
        schemaPath: '#/properties/status/anyOf/1',
        instancePath: '/status',
        params: { allowedValue: 'shipped' },
        message: 'must be equal to constant',
      },
      {
        keyword: 'const',
        schemaPath: '#/properties/status/anyOf/2',
        instancePath: '/status',
        params: { allowedValue: 'delivered' },
        message: 'must be equal to constant',
      },
      {
        keyword: 'anyOf',
        schemaPath: '#/properties/status',
        instancePath: '/status',
        params: {},
        message: 'must match a schema in anyOf',
      },
    ])
  })
})

describe('meta', () => {
  it('valid', () => {
    const value = { id: 1, email: 'a@b.com' }
    const result = Value.Check(MetaUser, value)
    const errors = [...Value.Errors(MetaUser, value)]
    expect(result).toBe(true)
    expect(errors).toStrictEqual([])
  })

  it('invalid: type and format', () => {
    const value = { id: 1.5, email: 'bad' }
    const result = Value.Check(MetaUser, value)
    const errors = [...Value.Errors(MetaUser, value)]
    expect(result).toBe(false)
    expect(errors).toStrictEqual([
      {
        keyword: 'type',
        schemaPath: '#/properties/id',
        instancePath: '/id',
        params: { type: 'integer' },
        message: 'must be integer',
      },
      {
        keyword: 'format',
        schemaPath: '#/properties/email',
        instancePath: '/email',
        params: { format: 'email' },
        message: 'must match format "email"',
      },
    ])
  })
})

describe('discriminated-union', () => {
  it('valid: dog', () => {
    expect(Value.Check(DiscriminatedPet, { kind: 'dog', bark: true })).toBe(true)
  })

  it('valid: cat', () => {
    expect(Value.Check(DiscriminatedPet, { kind: 'cat', purr: false })).toBe(true)
  })

  it('invalid: unknown discriminator surfaces all branch failures + anyOf summary', () => {
    const value = { kind: 'fish' }
    expect(Value.Check(DiscriminatedPet, value)).toBe(false)
    expect([...Value.Errors(DiscriminatedPet, value)]).toStrictEqual([
      {
        keyword: 'required',
        schemaPath: '#/anyOf/0',
        instancePath: '',
        params: { requiredProperties: ['bark'] },
        message: 'must have required properties bark',
      },
      {
        keyword: 'const',
        schemaPath: '#/anyOf/0/properties/kind',
        instancePath: '/kind',
        params: { allowedValue: 'dog' },
        message: 'must be equal to constant',
      },
      {
        keyword: 'required',
        schemaPath: '#/anyOf/1',
        instancePath: '',
        params: { requiredProperties: ['purr'] },
        message: 'must have required properties purr',
      },
      {
        keyword: 'const',
        schemaPath: '#/anyOf/1/properties/kind',
        instancePath: '/kind',
        params: { allowedValue: 'cat' },
        message: 'must be equal to constant',
      },
      {
        keyword: 'anyOf',
        schemaPath: '#',
        instancePath: '',
        params: {},
        message: 'must match a schema in anyOf',
      },
    ])
  })
})

describe('length-message', () => {
  it('valid', () => {
    const value = { code: 'abcdef' }
    expect(Value.Check(LengthMessageCode, value)).toBe(true)
    expect([...Value.Errors(LengthMessageCode, value)]).toStrictEqual([])
  })

  it('invalid: empty code emits TypeBox default (x-length-message only via ajv-errors)', () => {
    const value = { code: '' }
    expect(Value.Check(LengthMessageCode, value)).toBe(false)
    expect([...Value.Errors(LengthMessageCode, value)]).toStrictEqual([
      {
        keyword: 'minLength',
        schemaPath: '#/properties/code',
        instancePath: '/code',
        params: { limit: 6 },
        message: 'must not have fewer than 6 characters',
      },
    ])
  })
})


describe('list-beside-object-keywords: the keywords of every type hold (#737)', () => {
  it.each([{}, { payload: [{ id: 42 }] }, { payload: { id: 1 } }, { payload: null }, { payload: 'ok' }, { tag: 'ab' }, { tag: 5 }, { tag: { a: 1 } }, { tag: true }, { rule: [1] }, { rule: { a: 1, b: 1 } }, { rule: { c: 1 } }])('accepts %j', (value) => {
    expect(Value.Check(ListBesideObjectKeywords, value)).toBe(true)
  })

  it.each([{ payload: [{}] }, { payload: [{ id: '42' }] }, { payload: [null] }, { payload: {} }, { tag: 'a' }, { tag: 6 }, { tag: {} }, { rule: [] }, { rule: { a: 1 } }])('rejects %j', (value) => {
    expect(Value.Check(ListBesideObjectKeywords, value)).toBe(false)
  })
})

describe('not (TypeBox checks the keyword on the value)', () => {
  it('rejects strings', () => {
    expect(Value.Check(NotString, 'hello')).toBe(false)
  })

  it('accepts non-strings', () => {
    expect(Value.Check(NotString, 42)).toBe(true)
  })
})

describe('required-undeclared-key: a key only a check asks for stays in the object (#816)', () => {
  it('gives the key back, with and without the int64', () => {
    const input = { first: { code: 'a' }, last: { code: 'a', seq: 1 }, named: { code: 'a', seq: 1 }, either: { name: 'a' } }
    expect(Value.Decode(RequiredUndeclaredKey, input)).toStrictEqual({ first: { code: 'a' }, last: { code: 'a', seq: 1 }, named: { code: 'a', seq: 1 }, either: { name: 'a' } })
  })

  it.each([{ first: { code: 'a' } }, { first: { code: 'a', seq: 1 } }, { last: { code: 'a' } }, { named: { code: 'a' } }, { either: { name: 'a' } }])('accepts %j', (value) => {
    expect(Value.Check(RequiredUndeclaredKey, value)).toBe(true)
  })

  it.each([{ first: {} }, { first: { seq: 1 } }, { last: {} }, { named: { seq: 1 } }, { either: {} }])('rejects %j', (value) => {
    expect(Value.Check(RequiredUndeclaredKey, value)).toBe(false)
  })
})

describe('not-undeclared-key: a not sees a key the object does not declare (#767)', () => {
  it.each([{}, { file: { path: 'a' } }, { file: { path: 'a', size: 1 } }, { range: { from: 1, to: 2 } }, { owner: { id: 1 } }])('accepts %j', (value) => {
    expect(Value.Check(NotUndeclaredKey, value)).toBe(true)
  })

  it.each([{ file: { url: 'b' } }, { range: { from: 1, to: 2, step: 1 } }, { owner: { id: 0 } }, { owner: { id: 1, name: 'a' } }, { legacy: true }])('rejects %j', (value) => {
    expect(Value.Check(NotUndeclaredKey, value)).toBe(false)
  })
})

describe('if-then-else (sub-schemas without `type` collapse to Type.Any)', () => {
  it('accepts kind=named with value', () => {
    expect(Value.Check(IfThenElseConditional, { kind: 'named', value: 'x' })).toBe(true)
  })

  it('accepts non-named without value', () => {
    expect(Value.Check(IfThenElseConditional, { kind: 'other' })).toBe(true)
  })

  it('rejects non-string kind', () => {
    expect(Value.Check(IfThenElseConditional, { kind: 42 })).toBe(false)
  })
})

describe('pattern-unicode-flag: a pattern the u flag refuses is read as it is meant (#744)', () => {
  it.each([{}, { word: 'PAY' }, { phone: '123-4567' }, { snake: 'a_b' }, { mail: 'a@b' }, { brace: '{a}' }, { square: 'a]' }, { headers: { 'X-a': 1 } }, { fields: { x_a: 'a' } }, { fields: { b: 1 } }])('accepts %j', (value) => {
    expect(Value.Check(PatternUnicodeFlag, value)).toBe(true)
  })

  it.each([{ word: 'x' }, { phone: '1234567' }, { snake: 'ab' }, { mail: 'ab' }, { brace: 'a' }, { square: 'a' }, { headers: { a: 1 } }, { fields: { x_a: 1 } }])('rejects %j', (value) => {
    expect(Value.Check(PatternUnicodeFlag, value)).toBe(false)
  })
})

describe('self-reference (Type.Cyclic)', () => {
  it('accepts an arbitrarily deep tree', () => {
    expect(Value.Check(SelfReferenceSchema, { children: [{ children: [{ children: [] }] }] })).toBe(
      true,
    )
  })

  it('accepts the empty object', () => {
    expect(Value.Check(SelfReferenceSchema, {})).toBe(true)
  })

  it('rejects a non-array children', () => {
    expect(Value.Check(SelfReferenceSchema, { children: 'x' })).toBe(false)
  })

  it('rejects a malformed nested node', () => {
    expect(Value.Check(SelfReferenceSchema, { children: [{ children: 1 }] })).toBe(false)
  })
})

describe('circular (mutually recursive Type.Cyclic)', () => {
  it('accepts an alternating A/B chain', () => {
    expect(Value.Check(CircularA, { b: { a: { b: {} } } })).toBe(true)
  })

  it('accepts the empty object', () => {
    expect(Value.Check(CircularA, {})).toBe(true)
  })

  it('rejects a non-object at the B position', () => {
    expect(Value.Check(CircularA, { b: 1 })).toBe(false)
  })

  it('rejects a non-object deeper in the chain', () => {
    expect(Value.Check(CircularA, { b: { a: 1 } })).toBe(false)
  })
})

describe('not-any-value: a not of any value refuses every value (#736)', () => {
  it.each([{}, { empty: [{ id: 1 }] }, { always: [{ id: 1 }] }, { kept: null }, { kept: 1 }])('accepts %j', (value) => {
    expect(Value.Check(NotAnyValue, value)).toBe(true)
  })

  it.each([{ empty: [{}] }, { empty: [null] }, { always: [{}] }, { always: [{ id: 'a' }] }, { gone: 1 }, { gone: null }, { both: 'a' }])('rejects %j', (value) => {
    expect(Value.Check(NotAnyValue, value)).toBe(false)
  })
})

describe('bigint-bounds', () => {
  it('honors a fractional minimum, an exclusive maximum and a fractional multipleOf', () => {
    expect([0n, 5n, 10n, 95n, 100n, 4n].map((value) => Value.Check(Amount, value))).toStrictEqual([
      false,
      true,
      true,
      true,
      false,
      false,
    ])
  })

  it('stays serializable', () => {
    expect(() => JSON.stringify(Amount)).not.toThrow()
  })

  // `Value.Create` runs `BigInt()` on the lower bound, which throws on a fraction. It
  // starts from the minimum and does not look at `multipleOf`.
  it('creates a value from the rounded minimum', () => {
    expect(Value.Create(Amount)).toBe(1n)
  })
})

describe('bigint-defaults', () => {
  it('checks a minimum beside a numeric exclusiveMinimum, and a maximum beside an exclusiveMaximum', () => {
    expect([5n, 6n, 7n, 8n].map((between) => Value.Check(Limits, { between }))).toStrictEqual([
      false,
      true,
      true,
      false,
    ])
  })

  it('leaves the default of a Type.BigInt out, so Value.Default puts in nothing it rejects', () => {
    const filled = Value.Default(Limits, {})
    expect(filled).toStrictEqual({ large: 9007199254740992 })
    expect(Value.Check(Limits, filled)).toBe(true)
  })

  it('serializes, as it carries no bigint default', () => {
    expect(JSON.parse(JSON.stringify(Limits)).properties.big).not.toHaveProperty('default')
  })
})

describe('wire-boolean', () => {
  it('serializes the wire pattern as a JSON Schema string', () => {
    expect(JSON.parse(JSON.stringify(WireBooleanQuery)).properties.active.pattern).toBe(
      '^(?:[Tt][Rr][Uu][Ee]|1|[Yy][Ee][Ss]|[Oo][Nn]|[Yy]|[Ee][Nn][Aa][Bb][Ll][Ee][Dd]|[Ff][Aa][Ll][Ss][Ee]|0|[Nn][Oo]|[Oo][Ff][Ff]|[Nn]|[Dd][Ii][Ss][Aa][Bb][Ll][Ee][Dd])$',
    )
  })

  it.each<[string, boolean]>([
    ['true', true],
    ['TRUE', true],
    ['1', true],
    ['Yes', true],
    ['oN', true],
    ['Y', true],
    ['Enabled', true],
    ['false', false],
    ['False', false],
    ['0', false],
    ['NO', false],
    ['Off', false],
    ['n', false],
    ['DISABLED', false],
  ])('decodes %s to %s', (text, expected) => {
    expect(Value.Decode(WireBooleanQuery, { active: text })).toStrictEqual({ active: expected })
  })

  it.each(['', 'maybe', 'true1', ' true', '2', 'yes\n'])('rejects %j', (text) => {
    expect(Value.Check(WireBooleanQuery, { active: text })).toBe(false)
  })

  it('encodes a boolean to its text', () => {
    expect(Value.Encode(WireBooleanQuery, { active: true })).toStrictEqual({ active: 'true' })
    expect(Value.Encode(WireBooleanQuery, { active: false })).toStrictEqual({ active: 'false' })
  })
})

describe('wire-number', () => {
  it.each<[string, string, number]>([
    ['ratio', '1.5', 1.5],
    ['ratio', '9007199254740993', 9007199254740992],
    ['score', '1e3', 1000],
    ['id', '-9007199254740991', -9007199254740991],
    ['count', '9007199254740991', 9007199254740991],
  ])('decodes %s=%s to %d', (key, text, expected) => {
    expect(Value.Decode(WireNumberQuery, { [key]: text })).toStrictEqual({ [key]: expected })
  })

  it.each<[string, string]>([
    ['ratio', '1e999'],
    ['ratio', '-1e999'],
    ['score', '1e999'],
    ['id', '9007199254740992'],
    ['id', '-9007199254740993'],
    ['count', '9007199254740993'],
  ])('rejects %s=%s, which overflows or loses precision', (key, text) => {
    expect(Value.Check(WireNumberQuery, { [key]: text })).toBe(false)
    expect(() => Value.Decode(WireNumberQuery, { [key]: text })).toThrow()
  })

  it('decodes int64 text to a bigint, keeping every digit (#84)', () => {
    expect(Value.Decode(WireNumberQuery, { total: '9007199254740993' })).toStrictEqual({
      total: 9007199254740993n,
    })
    expect(Value.Decode(WireNumberQuery, { total: '-9223372036854775808' })).toStrictEqual({
      total: -9223372036854775808n,
    })
    expect(Value.Encode(WireNumberQuery, { total: 9223372036854775807n })).toStrictEqual({
      total: '9223372036854775807',
    })
  })

  it.each(['9223372036854775808', '-9223372036854775809', '1.5', '1e3', ''])(
    'rejects total=%s, outside int64 or not integer text',
    (text) => {
      expect(Value.Check(WireNumberQuery, { total: text })).toBe(false)
      expect(() => Value.Decode(WireNumberQuery, { total: text })).toThrow()
    },
  )

  it.each<[string, string, number]>([
    ['small', '2147483647', 2147483647],
    ['small', '-2147483648', -2147483648],
    ['single', '3.4e38', 3.4e38],
  ])('decodes %s=%s inside the range of its format to %d', (key, text, expected) => {
    expect(Value.Decode(WireNumberQuery, { [key]: text })).toStrictEqual({ [key]: expected })
  })

  it.each<[string, string]>([
    ['small', '3000000000'],
    ['small', '-2147483649'],
    ['single', '1e39'],
    ['single', '-1e39'],
    // The text Java prints for `Float.MAX_VALUE` reads as a double above the bound, which
    // Zod's `z.float32()` and Valibot's `v.maxValue` reject as well.
    ['single', '3.4028235E38'],
  ])('rejects %s=%s, outside the range of its format', (key, text) => {
    expect(Value.Check(WireNumberQuery, { [key]: text })).toBe(false)
    expect(() => Value.Decode(WireNumberQuery, { [key]: text })).toThrow()
  })
})

describe('open-object: a value that is not an object is refused (#748)', () => {
  it.each([{}, { extra: {} }, { extra: { a: 1, b: 'x' } }, { note: { a: 1 } }, { either: null }, { either: { a: 1 } }])('accepts %j', (value) => {
    expect(Value.Check(OpenObject, value)).toBe(true)
  })

  it.each([{ extra: 'x' }, { extra: 1 }, { extra: null }, { extra: [] }, { note: 'x' }, { either: 1 }])('rejects %j', (value) => {
    expect(Value.Check(OpenObject, value)).toBe(false)
  })
})

describe('fixed-width-range (#121)', () => {
  it.each([{ count: -2147483648 }, { count: 2147483647 }, { total: 4294967295 }, { ratio: 1.5 }])(
    'accepts %j, within the format range',
    (value) => {
      expect(Value.Check(Sizes, value)).toBe(true)
    },
  )

  it.each([
    { count: 3000000000 },
    { count: -2147483649 },
    { total: 0 },
    { total: 4294967296 },
    { ratio: 1e39 },
  ])('rejects %j, outside the format range', (value) => {
    expect(Value.Check(Sizes, value)).toBe(false)
  })

  it('creates a value within the format beside a looser exclusive bound', () => {
    const floor = Value.Create(Sizes.properties.floor)
    expect(Value.Check(Sizes, { floor })).toBe(true)
    expect(Value.Check(Sizes, { floor: -2147483649 })).toBe(false)
  })

  it('creates a multiple of multipleOf within the format', () => {
    const step = Value.Create(Sizes.properties.step)
    expect(Value.Check(Sizes, { step })).toBe(true)
    expect(Value.Check(Sizes, { step: 2147483650 })).toBe(false)
  })
})

describe('default-emitted (#127)', () => {
  it('fills defaults the emitted properties and items accept', () => {
    const value = Value.Default(Defaults, {})
    expect(value).toStrictEqual({ box: { n: 5 }, list: [5, 6] })
    expect(Value.Check(Defaults, value)).toBe(true)
  })
})

describe('property-names (#134)', () => {
  it.each([{ prefixed: { ab: 1 } }, { listed: { x: 1, y: 2 } }, { none: {} }, { either: { a: 1, b: 2 } }])('accepts %j', (value) => {
    expect(Value.Check(Keys, value)).toBe(true)
  })

  it.each([{ prefixed: { b: 1 } }, { listed: { z: 1 } }, { none: { a: 1 } }, { either: { c: 1 } }])('rejects %j', (value) => {
    expect(Value.Check(Keys, value)).toBe(false)
  })
})

describe('pattern-code-points: a pattern reads an emoji as one character (#743)', () => {
  it.each([{}, { one: '😀' }, { one: 'a' }, { few: '😀😀😀' }, { other: '𠮷' }, { solid: '𠮷' }, { names: { '𠮷': 1 } }, { fields: { '𠮷': 'x' } }, { fields: { '𠮷𠮷': 1 } }])('accepts %j', (value) => {
    expect(Value.Check(PatternCodePoints, value)).toBe(true)
  })

  it.each([{ one: '😀😀' }, { few: '😀😀😀😀' }, { other: 'a' }, { solid: ' ' }, { names: { '𠮷𠮷': 1 } }, { fields: { '𠮷': 1 } }])('rejects %j', (value) => {
    expect(Value.Check(PatternCodePoints, value)).toBe(false)
  })
})

describe('proto-key (#161)', () => {
  it('checks a __proto__ property as an own property', () => {
    expect(Value.Check(Proto, JSON.parse('{"__proto__":{"a":"x"}}'))).toBe(true)
    expect(Value.Check(Proto, JSON.parse('{"__proto__":{"a":1}}'))).toBe(false)
    expect(Value.Check(Proto, {})).toBe(false)
  })

  it('keeps __proto__ an own key of an object default', () => {
    expect(Object.hasOwn(Proto.properties.opts.default, '__proto__')).toBe(true)
  })
})

describe('int64-beside-combinator: an int64 beside a combinator stays in the result', () => {
  it.each([{ all: { id: 1, limit: 2 } }, { any: { id: 1, cursor: 'a' } }, { one: { id: 1, limit: 2 } }, { member: { id: 1, limit: 2 } }])('accepts %j', (value) => {
    expect(Value.Check(Int64BesideCombinator, value)).toBe(true)
  })

  it.each([{ all: { id: 1 } }, { all: { limit: 2 } }, { any: { id: 1 } }, { one: { limit: 2 } }, { member: { id: 'x', limit: 2 } }])('rejects %j', (value) => {
    expect(Value.Check(Int64BesideCombinator, value)).toBe(false)
  })
})

describe('default-depth (#166)', () => {
  it('fills defaults Value.Check accepts at every depth', () => {
    const filled = Value.Default(DefaultDepth, {})
    expect(Value.Check(DefaultDepth, filled)).toBe(true)
    expect(filled).toStrictEqual({
      loose: { n: 5, extra: 'x' },
      record: { a: 1 },
      pattern: { id: 'a', n1: 2 },
      tuple: [3, '4'],
      list: [4],
      ref: { count: 5 },
    })
  })
})

describe('open-object-keys (#170)', () => {
const openObjectAccepts = [{ merged: { a: 'x', b: 'y' } }, { open: { a: 'x', extra: 1 } }, { counted: { a: 1, b: 2 } }, { cond: { a: 'x', b: 'y' } }, { cond: { a: 'y' } }]
const openObjectRejects = [{ merged: { a: 'x' } }, { counted: { a: 1 } }, { cond: { a: 'x' } }]

  it.each(openObjectAccepts)('accepts %j', (value) => {
    expect(Value.Check(OpenObjectKeys, value)).toBe(true)
  })
  it.each(openObjectRejects)('rejects %j', (value) => {
    expect(Value.Check(OpenObjectKeys, value)).toBe(false)
  })
})

describe('sibling-object-keys (#179)', () => {
  it.each([
    { bare: { a: 'x' } },
    { required: { a: 'x' } },
    { either: { kind: 1, a: 'x' } },
    { numberOrObject: 5 },
    { stringOrObject: 'x' },
  ])('accepts %j', (value) => {
    expect(Value.Check(SiblingObjectKeys, value)).toBe(true)
  })

  it.each([
    { bare: { a: 1 } },
    { required: {} },
    { required: { a: 5 } },
    { either: { a: 'x' } },
    { numberOrObject: { a: 1 } },
    { stringOrObject: { a: 1 } },
  ])('rejects %j', (value) => {
    expect(Value.Check(SiblingObjectKeys, value)).toBe(false)
  })
})

describe('object-type-beside-union: the type holds beside a combinator (#738)', () => {
  it.each([{}, { key: { id: 1 } }, { key: { slug: 'h' } }, { key: { id: 1, slug: 'h' } }, { maybe: null }, { maybe: { id: 1 } }, { both: { id: 1, slug: 'h' } }])('accepts %j', (value) => {
    expect(Value.Check(ObjectTypeBesideUnion, value)).toBe(true)
  })

  it.each([{ key: null }, { key: 'x' }, { key: true }, { key: 42 }, { key: [] }, { key: {} }, { maybe: 'x' }, { maybe: [] }, { maybe: {} }, { both: 'x' }, { both: { id: 1 } }])('rejects %j', (value) => {
    expect(Value.Check(ObjectTypeBesideUnion, value)).toBe(false)
  })
})

describe('shadowed-globals (#337)', () => {
  it('checks a schema named Object', () => {
    expect(Value.Check(ShadowedObject, { a: 'x', b: 1 })).toBe(true)
    expect(Value.Check(ShadowedObject, {})).toBe(false)
  })
})

describe('combinator-beside (#321)', () => {
  const passes = (value: unknown) => Value.Check(Beside, value)
  it.each([
    { closed: { a: 'x', b: 'y' } },
    { closed: { b: 'y' } },
    { either: 'x' },
    { either: 1 },
    { any: true },
  ])('accepts %j', (value) => {
    expect(passes(value)).toBe(true)
  })

  it.each([
    { closed: { a: 'x' } },
    { closed: { b: 1 } },
    { closed: { b: 'y', c: 1 } },
    { either: true },
    { any: 1 },
  ])('rejects %j', (value) => {
    expect(passes(value)).toBe(false)
  })
})

describe('int64-required-member: a member that only checks an object merges with its int64 (#800)', () => {
  it.each([{ first: { id: 1 } }, { first: { id: 0 } }, { last: { id: -2 } }, { named: { id: 1 } }, { count: { id: 1, name: 'a' } }, { either: { id: 1 } }, { either: { name: 'a' } }, { nested: { id: 1, name: 'a' } }])('accepts %j', (value) => {
    expect(Value.Check(Int64RequiredMember, value)).toBe(true)
  })

  it.each([{ first: {} }, { first: { id: null } }, { last: { id: 'bad' } }, { last: {} }, { named: {} }, { count: { id: 1 } }, { either: {} }, { nested: { id: 1 } }])('rejects %j', (value) => {
    expect(Value.Check(Int64RequiredMember, value)).toBe(false)
  })
})

describe('type-list: a list of types with an array or an object takes each of them (#760)', () => {
  it.each([{}, { tags: 'ab' }, { tags: ['a'] }, { owner: { name: 'a' } }, { owner: 'a' }, { owner: null }, { limit: 1 }, { limit: '' }, { node: [1] }, { node: { id: 1 } }])('accepts %j', (value) => {
    expect(Value.Check(TypeList, value)).toBe(true)
  })

  it.each([{ tags: 'a' }, { tags: [1] }, { tags: 1 }, { owner: {} }, { owner: 1 }, { limit: 0 }, { limit: true }, { node: ['a'] }, { node: {} }, { node: 'a' }])('rejects %j', (value) => {
    expect(Value.Check(TypeList, value)).toBe(false)
  })
})

describe('prefix-items-contains: a contains checks a tuple too (#768)', () => {
  it.each([{}, { open: [3] }, { open: [1, 3] }, { rest: [5, 1, 6] }, { closed: [0, 1] }, { ids: [1, 3] }])('accepts %j', (value) => {
    expect(Value.Check(PrefixItemsContains, value)).toBe(true)
  })

  it.each([{ open: [] }, { open: [1, 2] }, { rest: [5, 1] }, { closed: [1, 2] }, { closed: [0, 0] }, { ids: [1, 2] }])('rejects %j', (value) => {
    expect(Value.Check(PrefixItemsContains, value)).toBe(false)
  })
})

describe('allof-shadowed-key (#378)', () => {
  const passes = (value: unknown) => Value.Check(Shadowed, value)
  it.each([{ merged: { b: 'x' } }, { beside: { b: 'x' } }, { merged: {} }, { beside: {} }])(
    'accepts %j',
    (value) => {
      expect(passes(value)).toBe(true)
    },
  )

  it.each([{ merged: { b: 1 } }, { beside: { b: 1 } }])('rejects %j', (value) => {
    expect(passes(value)).toBe(false)
  })
})

describe('unevaluated-union (#381)', () => {
  const passes = (value: unknown) => Value.Check(Unevaluated, value)
  it.each([
    { either: { a: 'x' } },
    { either: { d: 1 } },
    { mixed: 's' },
    { mixed: { a: 'x' } },
    { beside: { a: 'x', b: 'y' } },
    // A key any member names counts as evaluated, even one only a failing member names.
    { either: { a: 'x', d: 's' } },
  ])('accepts %j', (value) => {
    expect(passes(value)).toBe(true)
  })

  it.each([
    { either: { a: 'x', z: 1 } },
    { mixed: { a: 'x', z: 1 } },
    { mixed: 3 },
    { beside: { a: 'x', b: 'y', z: 1 } },
    { beside: { a: 'x' } },
  ])('rejects %j', (value) => {
    expect(passes(value)).toBe(false)
  })
})

describe('unevaluated-union-keys (#388)', () => {
  const passes = (value: unknown) => Value.Check(UnionKeys, value)
  it.each([
    { mixed: 's' },
    { mixed: { a: 'x', b: 1 } },
    { patterned: { a: 'x', x1: 'y' } },
  ])('accepts %j', (value) => {
    expect(passes(value)).toBe(true)
  })

  it.each([
    { mixed: { a: 'x' } },
    { mixed: { a: 'x', b: 'nope' } },
    { mixed: { a: 'x', b: 1, z: 1 } },
    { patterned: { a: 'x', x1: 5 } },
    { patterned: { a: 'x', z: 'y' } },
  ])('rejects %j', (value) => {
    expect(passes(value)).toBe(false)
  })
})

describe('allof-inner-default (#391)', () => {
  const passes = (value: unknown) => Value.Check(InnerDefault, value)
  it.each([{}, { p: {} }, { p: { b: 'x' } }])('accepts %j', (value) => {
    expect(passes(value)).toBe(true)
  })

  it('rejects a mistyped key', () => {
    expect(passes({ p: { b: 1 } })).toBe(false)
  })
})

describe('ref-siblings: the keywords beside a $ref apply with it (#289)', () => {
  it.each([
    ['tags', ['a'], true],
    ['tags', [], false],
    ['tags', ['a', 'b', 'c', 'd'], false],
    ['code', 'abc', true],
    ['code', 'abcd', false],
    ['code', '', false],
    ['owner', { name: 'n', email: 'e' }, true],
    ['owner', { name: 'n' }, false],
    ['owner', { email: 'e' }, false],
    ['leaves', ['a', 'b'], true],
    ['leaves', ['a', 'b', 'c'], false],
    ['leaves', [''], false],
    ['plain', 'x', true],
    ['optionalOwner', null, true],
  ])('%s: %j is accepted: %s', (key, value, accepted) => {
    expect(Value.Check(RefSiblings, { [key]: value })).toBe(accepted)
  })
})

describe('untyped-keywords: keywords of one type hold a value of that type only (#465)', () => {
  it.each([
    ['sized', ['a'], true],
    ['sized', [], false],
    ['sized', ['a', 'b', 'c'], false],
    ['sized', ['a', 'a'], false],
    ['sized', 'not a list', true],
    ['listed', ['a'], true],
    ['listed', [1], false],
    ['listed', 1, true],
    ['short', 'abc', true],
    ['short', 'abcd', false],
    ['short', 12345, true],
    ['positive', 1, true],
    ['positive', 0, false],
    ['positive', 'zero', true],
    ['mixed', ['a'], true],
    ['mixed', [], false],
    ['mixed', 'ab', true],
    ['mixed', 'a', false],
    ['mixed', 0, true],
    ['refSized', ['a'], true],
    ['refSized', [], false],
    ['refSized', [1], false],
    ['bounded', ['a'], true],
    ['bounded', ['a', 'b'], false],
  ])('%s: %j is accepted: %s', (key, value, accepted) => {
    expect(Value.Check(Untyped, { [key]: value })).toBe(accepted)
  })
})

describe('prefix-items-shape: positions may be left out and the rest is open (#328)', () => {
  it.each([
    ['open', [], true],
    ['open', ['a'], true],
    ['open', ['a', 1], true],
    ['open', ['a', 1, true], true],
    ['open', [1], false],
    ['open', ['a', 'b'], false],
    ['rest', [], true],
    ['rest', ['a', true, false], true],
    ['rest', ['a', 1], false],
    ['closed', [], true],
    ['closed', ['a', 1], true],
    ['closed', ['a', 1, 2], false],
    ['pair', ['a', 1], true],
    ['pair', ['a'], false],
    ['pair', ['a', 1, 2], false],
    ['atLeast', [], false],
    ['atLeast', ['a'], true],
    ['atLeast', ['a', 1, 'x'], true],
    ['long', ['a'], false],
    ['long', ['a', 1], true],
    ['long', ['a', 1, 2], true],
    ['long', ['a', 1, 2, 3], false],
    ['tree', ['a'], true],
    ['tree', ['a', ['b']], true],
    ['tree', ['a', [1]], false],
  ])('%s: %j is accepted: %s', (key, value, accepted) => {
    expect(Value.Check(Tuples, { [key]: value })).toBe(accepted)
  })
})

describe('items-list: a draft 2019-09 items list is read position by position (#297)', () => {
  it.each([
    ['pair', [], true],
    ['pair', ['a', 1, true, false], true],
    ['pair', [1], false],
    ['pair', ['a', 'b'], false],
    ['pair', ['a', 1, 'c'], false],
    ['open', ['a'], true],
    ['open', ['a', 1, 'anything'], true],
    ['open', ['a', 'b'], false],
    ['closed', ['a', 1], true],
    ['closed', ['a', 1, 2], false],
    ['rest', ['a', 1, 2], true],
    ['rest', ['a', 'b'], false],
    ['filled', ['b', 2], true],
    ['filled', [2, 'b'], false],
  ])('%s: %j is accepted: %s', (key, value, accepted) => {
    expect(Value.Check(Lists, { [key]: value })).toBe(accepted)
  })
})

describe('keywords-beside-combinator: every keyword beside a combinator holds (#740)', () => {
  it.each([{}, { nickname: 'abc' }, { code: 'abc' }, { code: null }, { count: 3 }, { list: ['a', 'b'] }, { list: null }, { unit: 'a' }, { kind: 'a' }, { owner: 1 }, { owner: [1, 2] }])('accepts %j', (value) => {
    expect(Value.Check(KeywordsBesideCombinator, value)).toBe(true)
  })

  it.each([{ nickname: 'abcd' }, { code: 'x' }, { count: 9 }, { list: ['a'] }, { list: [1, 2] }, { unit: 'x' }, { kind: 'x' }, { owner: [1] }])('rejects %j', (value) => {
    expect(Value.Check(KeywordsBesideCombinator, value)).toBe(false)
  })
})

describe('allof-siblings: a union or a type beside an allOf applies with it (#441, #443)', () => {
  it.each([
    ['union', 5, true],
    ['union', 1, false],
    ['union', 'x', true],
    ['union', true, false],
    ['filled', 2, true],
    ['filled', 'x', true],
    ['filled', true, false],
    ['text', 'a', true],
    ['text', '', false],
    ['text', 42, false],
    ['list', [1], true],
    ['list', [], false],
    ['list', ['a'], false],
    ['list', 'x', false],
  ])('%s: %j is accepted: %s', (key, value, accepted) => {
    expect(Value.Check(AllOfSiblings, { [key]: value })).toBe(accepted)
  })

  it('accepts an object that leaves every property out', () => {
    expect(Value.Check(AllOfSiblings, {})).toBe(true)
  })
})

describe('object-default-keys: an object default keeps the keys of every part (#763)', () => {
  it.each([{}, { paging: { page: 1, cursor: 'a' } }, { all: { page: 1, limit: 2 } }, { members: { page: 1, limit: 2 } }])('accepts %j', (value) => {
    expect(Value.Check(ObjectDefaultKeys, value)).toBe(true)
  })

  it.each([{ paging: { page: 1 } }, { paging: { limit: 1 } }, { all: { page: 1 } }, { members: { limit: 1 } }])('rejects %j', (value) => {
    expect(Value.Check(ObjectDefaultKeys, value)).toBe(false)
  })
})

describe('union-beside-type: a type beside a union applies with it (#622)', () => {
  it.each<[string, unknown, boolean]>([
    ['batch', [], false],
    ['batch', [{}], false],
    ['batch', [{ sku: 42 }], false],
    ['batch', 7, false],
    ['batch', [{ sku: 'a' }], true],
    ['batch', [{ sku: 'a' }, { sku: 'b' }, { sku: 'c' }], true],
    ['batch', [{ sku: 'a' }, { sku: 'b' }], false],
    ['code', 'a', true],
    ['code', 'abc', true],
    ['code', 'ab', false],
    ['code', 42, false],
    ['level', 12, true],
    ['level', -1, true],
    ['level', 5, false],
    ['level', 10.5, false],
    ['level', 'x', false],
    ['label', 'cover', true],
    ['label', false, false],
    ['label', 'other', false],
    ['kind', 'a', true],
    ['kind', 'c', false],
    ['kind', 1, false],
  ])('%s: %j is accepted: %s', (key, value, accepted) => {
    expect(Value.Check(UnionBesideType, { [key]: value })).toBe(accepted)
  })
})

describe('conditional-beside: if / then / else beside a combinator, or with no type (#377)', () => {
  it.each([
    ['one', {}, true],
    ['one', { a: 1, b: 2 }, true],
    ['one', { a: 1 }, false],
    ['all', { c: 1 }, true],
    ['all', { a: 'x', b: 1 }, true],
    ['all', { a: 'x' }, false],
    ['all', {}, false],
    ['bare', {}, true],
    ['bare', { a: 1, b: 1 }, true],
    ['bare', { a: 1 }, false],
    ['bare', 'text', true],
  ])('%s: %j is accepted: %s', (key, value, accepted) => {
    expect(Value.Check(Conditional, { [key]: value })).toBe(accepted)
  })
})

describe('ref-array-items: an array beside a $ref applies with the reference (#432)', () => {
  it.each([
    [{ ids: [1, 2] }, true],
    [{ ids: [0] }, false],
    [{ ids: [1, 2, 3, 4] }, false],
    [{ ids: 'x' }, false],
  ])('%j is accepted: %s', (input, accepted) => {
    expect(Value.Check(Batch, input)).toBe(accepted)
  })

  it('fills a missing property with the node\'s own default', () => {
    expect(Value.Default(Batch, {})).toStrictEqual({ ids: [1] })
  })
})

describe('record-required: required beside a record (#262)', () => {
  it.each([
    [{ name: 'a' }, true],
    [{ name: 'a', other: 'b' }, true],
    [{}, false],
    [{ other: 'b' }, false],
    [{ name: 1 }, false],
    [{ name: 'a', other: 1 }, false],
  ])('%j is accepted: %s', (value, accepted) => {
    expect(Value.Check(RecordRequired, value)).toBe(accepted)
  })
})

describe('additional-beside-allof: additionalProperties beside a combinator (#308)', () => {
  it.each([
    [{ filled: {} }, true],
    [{ filled: {}, box: {} }, true],
    [{ filled: {}, box: { a: 'x', b: 'y' } }, true],
    [{ filled: {}, either: 'x' }, true],
    [{ filled: {}, either: { a: 1 } }, true],
    [{ filled: {}, box: { c: 1 } }, false],
    [{ filled: {}, box: { a: 'x', c: 1 } }, false],
    [{ filled: {}, box: { a: 1 } }, false],
    [{ filled: {}, either: { c: 1 } }, false],
    [{ filled: {}, either: 5 }, false],
    [{ filled: { c: 1 } }, false],
  ])('%j is accepted: %s', (value, accepted) => {
    expect(Value.Check(AdditionalBesideAllOf, value)).toBe(accepted)
  })
})

describe('string-length-code-points: minLength / maxLength count characters, not UTF-16 units (#296, #588)', () => {
  it.each([{ max: '😀' }, { min: '😀a' }, { nonEmpty: '😀' }, { empty: '' }, { exact: '😀😀' }, { messages: '😀😀😀' }, { member: '😀' }])('accepts %j', (value) => {
    expect(Value.Check(CodePointLengths, value)).toBe(true)
  })

  it.each([{ max: 'ab' }, { max: '😀😀' }, { min: '😀' }, { nonEmpty: '' }, { empty: 'a' }, { exact: '😀' }, { exact: 'abc' }, { messages: '😀' }, { messages: 'abcd' }, { member: 'ab' }])('rejects %j', (value) => {
    expect(Value.Check(CodePointLengths, value)).toBe(false)
  })
})

describe('dependent-schemas: an object with the key is held to the schema beside it (#600)', () => {
  it.each([{ method: 'card', card: '4111' }])('accepts %j', (value) => {
    expect(Value.Check(DependentPayment, value)).toBe(true)
  })

  it.each([{ method: 'card' }, { method: 'card', card: 1 }, {}])('rejects %j', (value) => {
    expect(Value.Check(DependentPayment, value)).toBe(false)
  })

  it("reports TypeBox's own message for the keyword the branch breaks", () => {
    expect(Value.Errors(DependentPayment, { method: 'card' }).map((error) => error.message)).toStrictEqual([
      'must have required properties card',
    ])
  })
})

describe('conditional-scalar: if / then / else hold on a string, a number and an array (#592)', () => {
  it.each([{ code: 'x' }, { code: 'ab' }, { level: 10 }, { level: 2 }, { tags: [1] }, { tags: [1, 2] }])('accepts %j', (value) => {
    expect(Value.Check(ScalarConditionals, value)).toBe(true)
  })

  it.each([{ code: 'a' }, { code: '' }, { level: 11 }, { level: 4 }, { tags: [] }])('rejects %j', (value) => {
    expect(Value.Check(ScalarConditionals, value)).toBe(false)
  })
})

describe('conditional-untyped: if / then / else hold for a value of any type (#723)', () => {
  it.each([{}, { amount: '12' }, { amount: 0 }, { size: 'xl' }, { size: 1 }, { note: 'ab' }, { note: 1 }, { note: null }, { contact: 'a' }, { contact: { phone: '110' } }])('accepts %j', (value) => {
    expect(Value.Check(UntypedConditionals, value)).toBe(true)
  })

  it.each([{ amount: 'a' }, { amount: '' }, { amount: -1 }, { amount: true }, { size: 20 }, { size: 'm' }, { note: 'a' }, { contact: {} }, { contact: { phone: '1' } }, { contact: 1 }])('rejects %j', (value) => {
    expect(Value.Check(UntypedConditionals, value)).toBe(false)
  })
})

describe('false-schema: a property or definition whose schema is false takes no value (#649)', () => {
  it.each([{ name: 'A' }])('accepts %j', (value) => {
    expect(Value.Check(FalseSchema, value)).toBe(true)
  })

  it.each([{ name: 'A', legacyId: 42 }, { name: 'A', legacyId: null }, { name: 'A', coupon: 'SAVE' }, {}, { name: 'A', extra: 1 }])('rejects %j', (value) => {
    expect(Value.Check(FalseSchema, value)).toBe(false)
  })
})

describe('not-beside-keywords: the keywords beside a not hold without a type (#653)', () => {
  it.each([{ contact: { name: 'A' } }, { method: { name: 'A', email: 'e' } }, { code: 'abc' }, { code: 1 }])('accepts %j', (value) => {
    expect(Value.Check(Contacts, value)).toBe(true)
  })

  it.each([{ contact: {} }, { contact: { name: 1 } }, { method: { email: 'e' } }, { code: 'a' }])('rejects %j', (value) => {
    expect(Value.Check(Contacts, value)).toBe(false)
  })
})

describe('ref-in-conditional: an if that is a $ref is checked, beside null and an enum too (#721)', () => {
  it.each([{}, { code: null }, { code: 'x' }, { code: 'abc' }, { size: "child's" }, { size: 'xs' }, { size: 'large' }])('accepts %j', (value) => {
    expect(Value.Check(RefInConditional, value)).toBe(true)
  })

  it.each([{ code: '' }, { code: 'a' }, { code: 'ab' }, { size: 's' }, { size: 'xl' }])('rejects %j', (value) => {
    expect(Value.Check(RefInConditional, value)).toBe(false)
  })
})

describe('oneof-beside-anyof: a oneOf and an anyOf on one object both apply (#643)', () => {
  it.each([{ email: 'a', first: 'A' }, { phone: 'b', last: 'L' }, { email: 'a', first: 'A', last: 'L' }])('accepts %j', (value) => {
    expect(Value.Check(Contact, value)).toBe(true)
  })

  // Only Zod's `z.xor` holds a value to one member of the oneOf, so a value with both keys is
  // not among the rejected rows here.

  it.each([{ email: 'a' }, { phone: 'b' }, { first: 'A' }, {}, { email: 1, first: 'A' }])('rejects %j', (value) => {
    expect(Value.Check(Contact, value)).toBe(false)
  })
})

describe('unique-items-equality: uniqueItems compares the elements as JSON values (#641)', () => {
  it.each([
    { lines: [{ sku: 'a', qty: 2 }, { sku: 'b', qty: 2 }] },
    { lines: [{ sku: 'a', qty: 2, note: 'x' }, { sku: 'a', qty: 2, note: 'y' }] },
    { lines: [{ sku: 'a', qty: 2 }, { sku: 'a', qty: 2, note: 'x' }] },
    { grid: [[1, 2], [2, 1]] },
    { grid: [[1], [1, 1]] },
    { anything: [1, '1', [1], [true], { a: 0 }, { a: false }, null] },
    { defaults: [{}, { qty: 1 }] },
    { tags: ['a', 'b'] },
  ])('accepts %j', (value) => {
    expect(Value.Check(UniqueBatch, value)).toBe(true)
  })

  it.each([
    { lines: [{ sku: 'a', qty: 2 }, { sku: 'a', qty: 2 }] },
    { lines: [{ sku: 'a', qty: 2 }, { qty: 2, sku: 'a' }] },
    { lines: [{ sku: 'a', qty: 2, note: 'x' }, { sku: 'a', qty: 2, note: 'x' }] },
    { lines: [{ sku: 'a' }] },
    { lines: 'x' },
    { grid: [[1, 2], [1, 2]] },
    { anything: [{ a: [1, { b: 2 }] }, { a: [1, { b: 2 }] }] },
    { anything: [{}, {}] },
    { defaults: [{ qty: 1 }, { qty: 1 }] },
    { tags: ['a', 'a'] },
  ])('rejects %j', (value) => {
    expect(Value.Check(UniqueBatch, value)).toBe(false)
  })
})

describe('unevaluated-items-array: unevaluatedItems holds every element without items (#640)', () => {
  it.each([
    { lines: [] },
    { lines: [{ sku: 'a' }] },
    { none: [] },
    { closed: [] },
    { open: [1, 'a'] },
    { tagged: ['a', 1] },
    { evaluated: ['a'] },
  ])('accepts %j', (value) => {
    expect(Value.Check(UnevaluatedOrder, value)).toBe(true)
  })

  // TypeBox emits no `contains` check, so `{ tagged: [1] }` is not among these rows.
  it.each([
    { lines: [{}] },
    { lines: [{ sku: 42 }] },
    { lines: [1] },
    { none: [1] },
    { closed: [1] },
    { tagged: ['a', true] },
    { evaluated: [1] },
  ])('rejects %j', (value) => {
    expect(Value.Check(UnevaluatedOrder, value)).toBe(false)
  })
})

describe('required-message: a property that references a schema keeps its own description (#639)', () => {
  it('documents the property, and leaves the referenced schema as it is', () => {
    expect(Survey.properties.summary.description).toBe('What the survey is about.')
    expect(Survey.properties.title.description).toBe(undefined)
  })

  it.each([
    [{ title: 'a', summary: 'b', body: '', note: '' }, true],
    [{ title: 'a', summary: '', body: '', note: '' }, false],
    [{ title: 'a', body: '', note: '' }, false],
  ])('checks %j as %s', (value, accepted) => {
    expect(Value.Check(Survey, value)).toBe(accepted)
  })
})
