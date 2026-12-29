import { Result, Schema, SchemaIssue } from 'effect'
import { describe, expect, it } from 'vite-plus/test'
import { ConditionalsSchema as ScalarConditionals } from '../conditional-scalar/output.ts'
import { LimitsSchema as UntypedConditionals } from '../conditional-untyped/output.ts'
import { ExclusionsSchema as Exclusions } from '../not-beside-combinator/output.ts'
import { NotsSchema as NotKeywords } from '../not-keywords/output.ts'
import { OrderSchema as FalseSchema } from '../false-schema/output.ts'
import { AccountSchema as NotOnlyRef } from '../not-only-ref/output.ts'
import { ContactsSchema as Contacts } from '../not-beside-keywords/output.ts'
import { TicketSchema as RefInNot } from '../ref-in-not/output.ts'
import { ParcelSchema as RefInConditional } from '../ref-in-conditional/output.ts'
import { ContactSchema as Contact } from '../oneof-beside-anyof/output.ts'
import { BatchSchema as UniqueBatch } from '../unique-items-equality/output.ts'
import { OrderSchema as UnevaluatedOrder } from '../unevaluated-items-array/output.ts'
import { SurveySchema as Survey } from '../required-message/output.ts'
import { LengthsSchema as CodePointLengths } from '../string-length-code-points/output.ts'
import { OrderSchema as RootNameCollision } from '../root-name-collision/output.ts'
import { EnvelopeSchema as RootNameDistinct } from '../root-name-distinct/output.ts'
import { SettingSchema as CompositeValues } from '../composite-values/output.ts'
import { AnimalSchema as RootReadByDefinition } from '../root-read-by-definition/output.ts'
import { RegistrySchema as DefinitionNamedSchema } from '../definition-named-schema/output.ts'
import { AccountHolderSchema as DefinitionNames } from '../definition-names/output.ts'
import { OwnerSchema as EscapedRefNames } from '../ref-escaped-names/output.ts'
import { LabelSchema as StringLiterals } from '../string-literals/output.ts'
import { NodeSchema as RootNameCollisionCyclic } from '../root-name-collision-cyclic/output.ts'
import { NodeSchema as RootRefInDefinition } from '../root-ref-in-definition/output.ts'
import { RankedSchema as EnumInt64MixedBody } from '../enum-int64-mixed-body/output.ts'
import { FallbacksSchema as MessageFallbacks } from '../message-fallbacks/output.ts'
import { ExtrasSchema as AdditionalBesideIssues } from '../additional-beside-issues/output.ts'
import { MergedSchema as AllOfMemberChecks } from '../allof-member-checks/output.ts'
import { QuerySchema as WireAllOfMemberChecks } from '../wire-allof-member-checks/output.ts'
import { KeysSchema as UntypedKeywordMessages } from '../untyped-keyword-messages/output.ts'

import { ConfigSchema as AdditionalPropsConfig } from '../additional-properties/output.ts'
import { BoundedSchema as Bounded } from '../allof-keyword/output.ts'
import { MessagedSchema as Messaged } from '../allof-keyword-messages/output.ts'
import { ChoiceSchema as EnumBesideKeywords } from '../enum-beside-keywords/output.ts'
import { AmountSchema as Amount } from '../not-int64/output.ts'
import { RequestSchema as ObjectErrorMessage } from '../object-error-message/output.ts'
import { FiltersSchema as Filters } from '../object-default/output.ts'
import { HeadersSchema as Headers } from '../param-header-array/output.ts'
import { CommandSchema as ConstMember } from '../const-member/output.ts'
import { MetadataSchema as Metadata } from '../pattern-hex/output.ts'
import { CombinedSchema as Combined } from '../allof/output.ts'
import { UploadSchema as BinaryFileUpload } from '../binary-file-def/output.ts'
import { HolderSchema as AllOfNullableRefHolder } from '../allof-nullable-ref/output.ts'
import { UploadSchema as NotUndeclaredKey } from '../not-undeclared-key/output.ts'
import { MergedSchema as Merged } from '../allof-message/output.ts'
import { BatchSchema as ListBesideObjectKeywords } from '../list-beside-object-keywords/output.ts'
import { StringOrNumberSchema as StringOrNumber } from '../anyof/output.ts'
import { RequestSchema as RequiredUndeclaredKey } from '../required-undeclared-key/output.ts'
import { RequestSchema as AllofSentKeys } from '../allof-sent-keys/output.ts'
import { RequestSchema as TupleItemsMessage } from '../tuple-items-message/output.ts'
import { BrandedTypesSchema as BrandedTypes } from '../brand/output.ts'
import { ASchema as CircularA } from '../circular/output.ts'
import { ASchema as DefinitionsA } from '../definitions/output.ts'
import { UserSchema as DefsUser } from '../$defs/output.ts'
import { EventSchema as DiscriminatedEvent } from '../discriminated-union/output.ts'
import { PatternSchema as PatternUnicodeFlag } from '../pattern-unicode-flag/output.ts'
import { UserSchema as ErrorMessagesUser } from '../error-messages/output.ts'
import { AddressSchema as IfThenElseAddress } from '../if-then-else/output.ts'
import { CodeSchema as LengthMessageCode } from '../length-message/output.ts'
import { BatchSchema as NotAnyValue } from '../not-any-value/output.ts'
import { UserSchema as MetaUser } from '../meta/output.ts'
import { RecordSchema as EmptyObject } from '../empty-object/output.ts'
import { OrderSchema as NestedOrder } from '../nested/output.ts'
import { NotStringSchema as NotString } from '../not/output.ts'
import { OrderSchema as Int64InnerChecks } from '../int64-inner-checks/output.ts'
import { FilterSchema as WireAllOfConditions } from '../wire-all-of-conditions/output.ts'
import { SearchSchema as WireAllOfRoot } from '../wire-all-of-root/output.ts'
import { BatchSchema as Int64RefChecks } from '../int64-ref-checks/output.ts'
import { ShapeSchema as Shape } from '../oneof/output.ts'
import { ConfigSchema as ReadonlyConfig } from '../readonly/output.ts'
import { Schema_ as SelfRefSchema } from '../self-reference/output.ts'
import { PatternsSchema as PatternEngines } from '../pattern-engines/output.ts'
import { GlyphSchema as PatternCodePoints } from '../pattern-code-points/output.ts'
import { TuplesSchema as Tuples } from '../prefix-items-shape/output.ts'
import { RequestSchema as Int64BesideCombinator } from '../int64-beside-combinator/output.ts'
import { ListsSchema as Lists } from '../items-list/output.ts'
import { BesideSchema as AllOfSiblings } from '../allof-siblings/output.ts'
import { BesideSchema as UnionBesideType } from '../union-beside-type/output.ts'
import { ConditionalSchema as Conditional } from '../conditional-beside/output.ts'
import { CounterSchema as BigintNumberCounter } from '../bigint-number-type/output.ts'
import { AmountsSchema as Amounts } from '../allof-int64-integer/output.ts'
import { LookupSchema as ObjectTypeBesideUnion } from '../object-type-beside-union/output.ts'
import { SettingsSchema as AllOfMemberDefault } from '../allof-member-default/output.ts'
import { IdsSchema as Int64ArrayDefault } from '../int64-array-default/output.ts'
import { RowSchema as PrefixItemsContains } from '../prefix-items-contains/output.ts'
import { DigitsSchema as DigitDefaults } from '../int64-digit-default/output.ts'
import { RequestSchema as Int64RequiredMember } from '../int64-required-member/output.ts'
import { SearchSchema as TypeList } from '../type-list/output.ts'
import { BatchSchema as Batch } from '../ref-array-items/output.ts'
import { QuerySchema as WireDefaultReader } from '../wire-default-reader/output.ts'
import { QuerySchema as WireChecks } from '../wire-checks/output.ts'
import { QuerySchema as WireUnionKeywords } from '../wire-union-keywords/output.ts'
import { QuerySchema as WireUnionBigintDefault } from '../wire-union-bigint-default/output.ts'
import { RefSiblingsSchema as RefSiblings } from '../ref-siblings/output.ts'
import { UntypedSchema as Untyped } from '../untyped-keywords/output.ts'
import { Schema_ as SimpleSchema } from '../simple/output.ts'
import { OrderSchema as SplitNestedOrder } from '../split-nested/output.ts'
import { UserSchema as SplitRefsUser } from '../split-refs/output.ts'
import { UserSchema as TitleUser } from '../title/output.ts'
import { QuerySchema as WireQuery } from '../wire-query/output.ts'
import { QuerySchema as WireEnumShadowed } from '../wire-enum-shadowed/output.ts'
import { ProfileSchema as KeywordsBesideCombinator } from '../keywords-beside-combinator/output.ts'
import { QuerySchema as WireAllOfDefault } from '../wire-allof-default/output.ts'
import { QuerySchema as WireEnumInt64 } from '../wire-enum-int64/output.ts'
import { QuerySchema as WireConstUnion } from '../wire-const-union/output.ts'
import { RequestSchema as ObjectDefaultKeys } from '../object-default-keys/output.ts'
import { QuerySchema as WireConstUnionMixed } from '../wire-const-union-mixed/output.ts'
import { QuerySchema as WireConstUnionRefEnum } from '../wire-const-union-ref-enum/output.ts'
import { Schema_ as UnevaluatedBranchesSchema } from '../unevaluated-branches/output.ts'
import { Schema_ as PropertyNamesEnumSchema } from '../property-names-enum/output.ts'
import { QuerySchema as WireNumberQuery } from '../wire-number/output.ts'
import { FormatsSchema as StringFormats } from '../string-formats/output.ts'
import { IdsSchema as ParamFormNoExplodeIds } from '../param-form-no-explode/output.ts'
import { FilterSchema as ParamDeepObjectFilter } from '../param-deep-object/output.ts'
import { PayloadSchema as ParamJsonContentPayload } from '../param-json-content/output.ts'
import { FilterSchema as ParamJsonContentDefs } from '../param-json-content-defs/output.ts'
import { QuerySchema as ParamJsonContentText } from '../param-json-content-text/output.ts'
import { IdsSchema as ParamJsonContentEmpty } from '../param-json-content-empty/output.ts'
import { SearchSchema as ParamJsonContentProperty } from '../param-json-content-property/output.ts'
import { NodeSchema as ParamJsonContentSelf } from '../param-json-content-self/output.ts'
import { SearchSchema as ParamJsonContentCycle } from '../param-json-content-cycle/output.ts'
import { ShadowedSchema as UnevaluatedShadowed } from '../unevaluated-shadowed/output.ts'
import { OwnKeysSchema as DependentOwnKeys } from '../dependent-own-keys/output.ts'
import { KeyChecksSchema as KeyChecks } from '../object-key-keywords/output.ts'
import { ProtoSchema as Proto } from '../proto-key/output.ts'
import { OpenSchema as OpenObjectKeys } from '../open-object-keys/output.ts'
import { SiblingsSchema as SiblingObjectKeys } from '../sibling-object-keys/output.ts'
import { BesideSchema as Beside } from '../combinator-beside/output.ts'
import { ShadowedSchema as Shadowed } from '../allof-shadowed-key/output.ts'
import { UnevaluatedSchema as Unevaluated } from '../unevaluated-union/output.ts'
import { UnionKeysSchema as UnionKeys } from '../unevaluated-union-keys/output.ts'
import { InnerDefaultSchema as InnerDefault } from '../allof-inner-default/output.ts'
import { DefaultedSchema as SiblingObjectDefault } from '../sibling-object-default/output.ts'
import { TransformedSchema as SiblingTransformed } from '../sibling-object-transform/output.ts'
import { ClosedSchema as Closed } from '../additional-beside-allof/output.ts'
import { ObjectSchema as ShadowedObject } from '../shadowed-globals/output.ts'

const decode = <A, I>(schema: Schema.Codec<A, I>, value: unknown) =>
  Schema.decodeUnknownResult(schema)(value)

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
    expect(Schema.decodeUnknownResult(RootRefInDefinition)(value)._tag === 'Success').toBe(expected)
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
      const result = Schema.decodeUnknownResult(schema)(value)
      expect(result._tag === 'Success' ? result.success : null).toStrictEqual(expected)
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
    expect(Schema.decodeUnknownResult(RootNameCollisionCyclic)(value)._tag === 'Success').toBe(expected)
  })
})

describe('enum-int64-mixed-body: a JSON value is read into a mixed 64-bit enum (#418)', () => {
  const read = (value: unknown) => {
    const result = Schema.decodeUnknownResult(EnumInt64MixedBody)(value)
    return result._tag === 'Success' ? result.success : null
  }

  it.each<[unknown, unknown]>([
    [{ rank: 2 }, { rank: 2n }],
    [{ rank: -1 }, { rank: -1n }],
    [{ rank: 2n }, { rank: 2n }],
    // Digits no string member spells are the integer, as an all-number 64-bit enum reads them.
    [{ rank: '2' }, { rank: 2n }],
    [{ rank: '-1' }, { rank: -1n }],
    // `"7"` is a string member, so the text stays text and the number is the integer.
    [{ rank: '7' }, { rank: '7' }],
    [{ rank: 7 }, { rank: 7n }],
    [{ rank: 'none' }, { rank: 'none' }],
    [{ rank: 3 }, null],
    [{ rank: '3' }, null],
    [{ rank: 2.5 }, null],
  ])('reads %o', (value, expected) => {
    expect(read(value)).toStrictEqual(expected)
  })
})

describe('message-fallbacks: an empty message is none, and a keyword with none reports the node\'s (#358)', () => {
  const message = (value: unknown) => {
    const result = Schema.decodeUnknownResult(MessageFallbacks)(value)
    if (result._tag === 'Success') return 'ok'
    return SchemaIssue.makeFormatterStandardSchemaV1()(result.failure.issue).issues[0]?.message
  }

  it.each<[unknown, string]>([
    [{ tags: [] }, 'bad tags'],
    [{ tags: ['a', 'a'] }, 'bad tags'],
    [{ tags: ['a', 'b', 'c'] }, 'too many tags'],
    [{ name: 'a' }, 'bad name'],
  ])('reports %j', (value, expected) => {
    expect(message(value)).toBe(expected)
  })

  it('reports the validator\'s own text where every message is empty', () => {
    expect(message({ code: 'a' })).toBe('Expected a string with at least 2 code points')
  })

  it('takes a value that meets them', () => {
    expect(message({ tags: ['a', 'b'], name: 'ab', code: 'ab' })).toBe('ok')
  })
})

describe('additional-beside-issues: a key refused beside a combinator is reported at its path (#333)', () => {
  const first = (value: unknown) => {
    const result = Schema.decodeUnknownResult(AdditionalBesideIssues)(value)
    if (result._tag === 'Success') return 'ok'
    const issue = SchemaIssue.makeFormatterStandardSchemaV1()(result.failure.issue).issues[0]
    return [issue?.path, issue?.message]
  }

  it.each<[unknown, unknown]>([
    [{ held: { k: 'x', extra: 5 } }, 'ok'],
    [{ held: { k: 'x', extra: 's' } }, [['held', 'extra'], 'Expected number']],
    [{ closed: { k: 'x' } }, 'ok'],
    [{ closed: { k: 'x', extra: 5 } }, [['closed', 'extra'], 'not this shape']],
    [{ named: { k: 'x', extra: 1 } }, 'ok'],
    [{ named: { k: 'x', extra: 's' } }, [['named', 'extra'], 'extras are integers']],
    [{ untyped: 'text' }, 'ok'],
    [{ untyped: { k: 'x' } }, 'ok'],
    [{ untyped: { k: 'x', extra: 1 } }, [['untyped', 'extra'], 'Expected no excess property']],
  ])('reads %j', (value, expected) => {
    expect(first(value)).toStrictEqual(expected)
  })

  it('keeps the keys it checked', () => {
    expect(Schema.decodeUnknownSync(AdditionalBesideIssues)({ held: { k: 'x', extra: 5 } })).toStrictEqual({
      held: { k: 'x', extra: 5 },
    })
  })
})

describe('allof-member-checks: a struct merge keeps each member\'s checks (#384, #385, #395)', () => {
  const read = (value: unknown) => {
    const result = decode(AllOfMemberChecks, value)
    return Result.isFailure(result) ? result.failure.message : result.success
  }

  it('holds a member\'s object-level keyword, under its message', () => {
    expect(read({ counted: { b: 'x' } })).toContain('two keys')
    expect(read({ counted: { b: 'x', c: 1 } })).toStrictEqual({ counted: { b: 'x', c: 1 } })
  })

  it('holds a required key no property declares', () => {
    expect(typeof read({ required: { a: 1 } })).toBe('string')
    expect(read({ required: { a: 1, z: 0 } })).toStrictEqual({ required: { a: 1, z: 0 } })
  })

  it('holds a member\'s additionalProperties schema', () => {
    expect(typeof read({ additional: { b: 1, z: 5 } })).toBe('string')
    expect(read({ additional: { b: 1, z: 's' } })).toStrictEqual({ additional: { b: 1, z: 's' } })
  })

  it('carries a nested merge\'s shadowed key check up', () => {
    expect(typeof read({ nested: { b: 1 } })).toBe('string')
    expect(read({ nested: { b: 'x', c: 'y' } })).toStrictEqual({ nested: { b: 'x', c: 'y' } })
  })

  it('holds a key a later member converts to every declaration', () => {
    expect(typeof read({ transformed: { b: -1 } })).toBe('string')
    expect(read({ transformed: { b: 3 } })).toStrictEqual({ transformed: { b: 3n } })
    expect(read({ transformed: { b: '7' } })).toStrictEqual({ transformed: { b: 7n } })
    expect(read({ transformed: {} })).toStrictEqual({ transformed: {} })
  })
})

describe('wire-allof-member-checks: the same on the string wire (#395)', () => {
  const read = (value: unknown) => {
    const result = decode(WireAllOfMemberChecks, value)
    return Result.isFailure(result) ? 'refused' : result.success
  }

  it('holds every declaration of a key, and a member\'s key count', () => {
    expect(read({ b: '3' })).toStrictEqual({ b: 3 })
    expect(read({ b: '9' })).toBe('refused')
    expect(read({ b: '-1' })).toBe('refused')
    expect(read({})).toBe('refused')
  })
})

describe('untyped-keyword-messages', () => {
  const message = (value: unknown) => {
    const result = decode(UntypedKeywordMessages, value)
    return Result.isFailure(result) ? result.failure.message : 'ok'
  }

  it('reports the failing keyword\'s own message (#375)', () => {
    expect(message({ bounded: {} })).toContain('need one')
    expect(message({ dependent: { a: 1 } })).toContain('b goes with a')
    expect(message({ conditional: { kind: 'x' } })).toContain('a kind needs a name')
  })

  it('reports x-error-message for a keyword with no message of its own', () => {
    expect(message({ bounded: { a: 1, b: 2, c: 3 } })).toContain('bad keys')
    expect(message({ conditional: { other: 1 } })).toContain('bad keys')
    expect(message({ plain: {} })).toContain('bad keys')
    expect(message({ dependent: {} })).not.toContain('b goes with a')
  })

  it('takes what the keywords take', () => {
    expect(message({ bounded: { a: 1 }, dependent: { a: 1, b: 2 }, plain: { a: 1 } })).toBe('ok')
    expect(message({ conditional: { kind: 'x', name: 'n' } })).toBe('ok')
    expect(message({ conditional: {} })).toBe('ok')
    expect(message({ bounded: 5, dependent: 'x', conditional: [], plain: null })).toBe('ok')
  })
})

describe('error-messages runtime', () => {
  it('valid', () => {
    const result = decode(ErrorMessagesUser, { name: 'tarou', age: 20, tags: ['a'] })
    expect(Result.isSuccess(result)).toBe(true)
  })
  it('FAIL name too short', () => {
    const result = decode(ErrorMessagesUser, { name: 'a', age: 20, tags: ['a'] })
    expect(Result.isFailure(result)).toBe(true)
    if (Result.isFailure(result)) {
      expect({ _tag: result.failure._tag, message: result.failure.message }).toStrictEqual({
        _tag: 'SchemaError',
        message:
          'Name too short\n  at ["name"]',
      })
    }
  })
  it('FAIL name pattern', () => {
    const result = decode(ErrorMessagesUser, { name: 'tar1', age: 20, tags: ['a'] })
    expect(Result.isFailure(result)).toBe(true)
    if (Result.isFailure(result)) {
      expect({ _tag: result.failure._tag, message: result.failure.message }).toStrictEqual({
        _tag: 'SchemaError',
        message:
          'Only alphabetic characters\n  at ["name"]',
      })
    }
  })
  it('FAIL age negative', () => {
    const result = decode(ErrorMessagesUser, { name: 'tarou', age: -1, tags: ['a'] })
    expect(Result.isFailure(result)).toBe(true)
    if (Result.isFailure(result)) {
      expect({ _tag: result.failure._tag, message: result.failure.message }).toStrictEqual({
        _tag: 'SchemaError',
        message:
          'Age must be positive\n  at ["age"]',
      })
    }
  })
  it('FAIL missing tags', () => {
    const result = decode(ErrorMessagesUser, { name: 'tarou', age: 20 })
    expect(Result.isFailure(result)).toBe(true)
    if (Result.isFailure(result)) {
      expect({ _tag: result.failure._tag, message: result.failure.message }).toStrictEqual({
        _tag: 'SchemaError',
        message:
          'Missing key\n  at ["tags"]',
      })
    }
  })
})

describe('allof runtime', () => {
  it('valid', () => {
    const result = decode(Combined, { name: 'a', age: 1 })
    expect(Result.isSuccess(result)).toBe(true)
  })
  it('FAIL missing age', () => {
    const result = decode(Combined, { name: 'a' })
    expect(Result.isFailure(result)).toBe(true)
    if (Result.isFailure(result)) {
      expect({ _tag: result.failure._tag, message: result.failure.message }).toStrictEqual({
        _tag: 'SchemaError',
        message: 'Missing key\n  at ["age"]',
      })
    }
  })
  it('FAIL wrong type', () => {
    const result = decode(Combined, { name: 'a', age: 'x' })
    expect(Result.isFailure(result)).toBe(true)
    if (Result.isFailure(result)) {
      expect({ _tag: result.failure._tag, message: result.failure.message }).toStrictEqual({
        _tag: 'SchemaError',
        message:
          'Expected number\n  at ["age"]',
      })
    }
  })
})

describe('allof-keyword runtime', () => {
  it('keeps a minimum folded onto the integer', () => {
    expect(Schema.decodeUnknownSync(Bounded)(5)).toBe(5)
    expect(Result.isSuccess(decode(Bounded, 3))).toBe(false)
    expect(Result.isSuccess(decode(Bounded, 5.5))).toBe(false)
  })
})

describe('pattern, bigint not, defaults and header arrays', () => {
  it('treats a braced hex escape as a unicode range', () => {
    expect(Schema.decodeUnknownSync(Metadata)('あ')).toBe('あ')
  })

  it('rejects the bigint 0 excluded by not.enum', () => {
    expect(Result.isSuccess(decode(Amount, 0))).toBe(false)
    expect(Schema.decodeUnknownSync(Amount)(1)).toBe(1n)
  })

  it('drops undeclared keys from an object default', () => {
    expect(Schema.decodeUnknownSync(Filters)(undefined)).toStrictEqual({
      fetch_connection_secrets: false,
    })
  })

  it('splits a header array on commas before reading integers', () => {
    expect(Schema.decodeUnknownSync(Headers)({ 'x-ids': '1,2,3' })).toStrictEqual({
      'x-ids': [1, 2, 3],
    })
    expect(Result.isSuccess(decode(Headers, { 'x-ids': '007' }))).toBe(false)
  })
})

describe('allof-message runtime', () => {
  it('valid', () => {
    const result = decode(Merged, { name: 'taro', age: 5 })
    expect(Result.isSuccess(result)).toBe(true)
  })
  it('FAIL', () => {
    const result = decode(Merged, { name: 'ab', age: -1 })
    expect(Result.isFailure(result)).toBe(true)
    if (Result.isFailure(result)) {
      expect({ _tag: result.failure._tag, message: result.failure.message }).toStrictEqual({
        _tag: 'SchemaError',
        message:
          'merged validation failed',
      })
    }
  })
})

describe('anyof runtime', () => {
  it('valid string', () => {
    const result = decode(StringOrNumber, 'hi')
    expect(Result.isSuccess(result)).toBe(true)
  })
  it('valid number', () => {
    const result = decode(StringOrNumber, 5)
    expect(Result.isSuccess(result)).toBe(true)
  })
  it('FAIL', () => {
    const result = decode(StringOrNumber, true)
    expect(Result.isFailure(result)).toBe(true)
    if (Result.isFailure(result)) {
      expect({ _tag: result.failure._tag, message: result.failure.message }).toStrictEqual({
        _tag: 'SchemaError',
        message: 'Must be string or number',
      })
    }
  })
})

describe('definition-names: a name that is no identifier reads its own definition', () => {
  it.each([{}, { code: 2 }, { home: { street: 'A' } }, { work: 'A' }, { tree: { children: [{ children: [] }] } }])('accepts %j', (rest) => {
    const value = { name: 'Ada', ...rest }
    expect(Schema.decodeUnknownResult(DefinitionNames)(value)._tag === 'Success').toBe(true)
  })

  // `Address-2` is an object and `Address2` a string.
  it.each([{ name: '' }, { code: '2' }, { home: 'A' }, { work: { street: 'A' } }, { tree: { children: [1] } }])('rejects %j', (rest) => {
    const value = { name: 'Ada', ...rest }
    expect(Schema.decodeUnknownResult(DefinitionNames)(value)._tag === 'Success').toBe(false)
  })
})

describe('root-read-by-definition: a definition may refer to the one that is the root', () => {
  it.each([{ name: 'a' }, { name: 'a', color: 'red' }])('accepts %j', (value) => {
    expect(Schema.decodeUnknownResult(RootReadByDefinition)(value)._tag === 'Success').toBe(true)
  })

  it.each([{}, { name: 'a', color: 'green' }, [{ name: 'a' }]])('rejects %j', (value) => {
    expect(Schema.decodeUnknownResult(RootReadByDefinition)(value)._tag === 'Success').toBe(false)
  })
})

describe('definition-named-schema: a definition may have the name of the import', () => {
  it.each([{}, { label: 'a' }, { schema: { name: 'a', of: { name: 'b' } } }])('accepts %j', (value) => {
    expect(Schema.decodeUnknownResult(DefinitionNamedSchema)(value)._tag === 'Success').toBe(true)
  })

  it.each([{ label: { name: 'a' } }, { schema: 'a' }, { schema: { name: 'a', of: {} } }])('rejects %j', (value) => {
    expect(Schema.decodeUnknownResult(DefinitionNamedSchema)(value)._tag === 'Success').toBe(false)
  })
})

describe('ref-escaped-names: ~1 and ~0 of a $ref are / and ~', () => {
  it.each([{}, { pet: 'Rex' }, { code: 1 }, { flag: true }, { tree: { next: { next: {} } } }])('accepts %j', (value) => {
    expect(Schema.decodeUnknownResult(EscapedRefNames)(value)._tag === 'Success').toBe(true)
  })

  it.each([{ pet: 1 }, { code: 'a' }, { flag: 'a' }, { tree: { next: 1 } }])('rejects %j', (value) => {
    expect(Schema.decodeUnknownResult(EscapedRefNames)(value)._tag === 'Success').toBe(false)
  })
})

describe('string-literals: a string is matched as it is, whatever it holds (#827)', () => {
  // Both quotes, a line break and a backslash at the end.
  const text = `it's "a"\n\\`

  it.each([{ one: text }, { mixed: text }, { mixed: 1 }, { listed: [text] }, { constant: text }, { lines: 'a\nb' }, { lines: 'c' }, { line: 'a\nb' }, { branded: text }, { tagged: { [text]: 'a' } }, { tagged: { [text]: 'b' } }])('accepts %j', (value) => {
    expect(Schema.decodeUnknownResult(StringLiterals)(value)._tag === 'Success').toBe(true)
  })

  it.each([{ one: `it's "a"\n` }, { mixed: 2 }, { listed: ['a'] }, { constant: 'a' }, { lines: 'a' }, { line: 'a\\nb' }, { branded: 1 }, { tagged: { [text]: 'c' } }, { tagged: {} }])('rejects %j', (value) => {
    expect(Schema.decodeUnknownResult(StringLiterals)(value)._tag === 'Success').toBe(false)
  })
})

describe('composite-values: an object or an array is compared by content (#741, #742)', () => {
  it.each([{}, { point: { x: 1, y: 2 } }, { point: { y: 2, x: 1 } }, { pair: [1, 2] }, { either: { a: 1 } }, { either: 'off' }, { other: { a: 2 } }, { others: [2] }])('accepts %j', (value) => {
    expect(Schema.decodeUnknownResult(CompositeValues)(value)._tag === 'Success').toBe(true)
  })

  it.each([{ point: { x: 1 } }, { point: 'x' }, { point: { x: 1, y: 2, z: 3 } }, { pair: [1] }, { pair: [2, 1] }, { either: { a: 2 } }, { either: 'on' }, { other: { a: 1 } }, { others: [1] }, { others: 'x' }])('rejects %j', (value) => {
    expect(Schema.decodeUnknownResult(CompositeValues)(value)._tag === 'Success').toBe(false)
  })
})

describe('oneof runtime', () => {
  it('valid circle', () => {
    const result = decode(Shape, { kind: 'circle', radius: 1 })
    expect(Result.isSuccess(result)).toBe(true)
  })
  it('valid rectangle', () => {
    const result = decode(Shape, { kind: 'rectangle', width: 1, height: 2 })
    expect(Result.isSuccess(result)).toBe(true)
  })
  it('FAIL unknown kind', () => {
    const result = decode(Shape, { kind: 'triangle' })
    expect(Result.isFailure(result)).toBe(true)
    if (Result.isFailure(result)) {
      expect({ _tag: result.failure._tag, message: result.failure.message }).toStrictEqual({
        _tag: 'SchemaError',
        message:
          'Must be a valid shape',
      })
    }
  })
})

describe('not runtime', () => {
  it('valid number', () => {
    const result = decode(NotString, 1)
    expect(Result.isSuccess(result)).toBe(true)
  })
  it('FAIL string', () => {
    const result = decode(NotString, 'x')
    expect(Result.isFailure(result)).toBe(true)
    if (Result.isFailure(result)) {
      expect({ _tag: result.failure._tag, message: result.failure.message }).toStrictEqual({
        _tag: 'SchemaError',
        message: 'Must not be a string',
      })
    }
  })
})

describe('additional-properties runtime', () => {
  it('valid', () => {
    const result = decode(AdditionalPropsConfig, { a: 'b' })
    expect(Result.isSuccess(result)).toBe(true)
  })
  it('FAIL wrong value type', () => {
    const result = decode(AdditionalPropsConfig, { a: 1 })
    expect(Result.isFailure(result)).toBe(true)
    if (Result.isFailure(result)) {
      expect({ _tag: result.failure._tag, message: result.failure.message }).toStrictEqual({
        _tag: 'SchemaError',
        message:
          'Expected string\n  at ["a"]',
      })
    }
  })
})

describe('readonly runtime', () => {
  it('valid', () => {
    const result = decode(ReadonlyConfig, { name: 'a', tags: ['t'] })
    expect(Result.isSuccess(result)).toBe(true)
  })
  it('FAIL missing tags', () => {
    const result = decode(ReadonlyConfig, { name: 'a' })
    expect(Result.isFailure(result)).toBe(true)
    if (Result.isFailure(result)) {
      expect({ _tag: result.failure._tag, message: result.failure.message }).toStrictEqual({
        _tag: 'SchemaError',
        message:
          'Missing key\n  at ["tags"]',
      })
    }
  })
})

describe('$defs runtime', () => {
  it('valid w/o address', () => {
    const result = decode(DefsUser, { name: 'a' })
    expect(Result.isSuccess(result)).toBe(true)
  })
  it('valid w/ address', () => {
    const result = decode(DefsUser, { name: 'a', address: { street: 's', city: 'c' } })
    expect(Result.isSuccess(result)).toBe(true)
  })
  it('FAIL missing city', () => {
    const result = decode(DefsUser, { name: 'a', address: { street: 's' } })
    expect(Result.isFailure(result)).toBe(true)
    if (Result.isFailure(result)) {
      expect({ _tag: result.failure._tag, message: result.failure.message }).toStrictEqual({
        _tag: 'SchemaError',
        message:
          'Missing key\n  at ["address"]["city"]',
      })
    }
  })
})

describe('definitions runtime', () => {
  it('valid empty', () => {
    const result = decode(DefinitionsA, {})
    expect(Result.isSuccess(result)).toBe(true)
  })
  it('valid nested', () => {
    const result = decode(DefinitionsA, { b: { c: 'x' } })
    expect(Result.isSuccess(result)).toBe(true)
  })
  it('FAIL wrong leaf', () => {
    const result = decode(DefinitionsA, { b: { c: 1 } })
    expect(Result.isFailure(result)).toBe(true)
    if (Result.isFailure(result)) {
      expect({ _tag: result.failure._tag, message: result.failure.message }).toStrictEqual({
        _tag: 'SchemaError',
        message:
          'Expected string\n  at ["b"]["c"]',
      })
    }
  })
})

describe('nested runtime', () => {
  it('valid', () => {
    const result = decode(NestedOrder, {
      id: 1,
      customer: { name: 'a', email: 'a@b.com' },
      items: [{ name: 'x', price: 1, quantity: 1 }],
      status: 'pending',
    })
    expect(Result.isSuccess(result)).toBe(true)
  })
  it('FAIL bad status', () => {
    const result = decode(NestedOrder, {
      id: 1,
      customer: { name: 'a', email: 'a@b.com' },
      items: [],
      status: 'x',
    })
    expect(Result.isFailure(result)).toBe(true)
    if (Result.isFailure(result)) {
      expect({ _tag: result.failure._tag, message: result.failure.message }).toStrictEqual({
        _tag: 'SchemaError',
        message:
          'Expected "pending" | "confirmed" | "shipped" | "delivered"\n  at ["status"]',
      })
    }
  })
})

describe('simple runtime', () => {
  it('valid', () => {
    const result = decode(SimpleSchema, { name: 'a' })
    expect(Result.isSuccess(result)).toBe(true)
  })
  it('FAIL missing name', () => {
    const result = decode(SimpleSchema, { age: 1 })
    expect(Result.isFailure(result)).toBe(true)
    if (Result.isFailure(result)) {
      expect({ _tag: result.failure._tag, message: result.failure.message }).toStrictEqual({
        _tag: 'SchemaError',
        message:
          'Missing key\n  at ["name"]',
      })
    }
  })
})

describe('brand runtime', () => {
  it('valid', () => {
    const result = decode(BrandedTypes, {
      userId: '00000000-0000-0000-0000-000000000000',
      email: 'a@b.com',
      price: 1,
      quantity: 1,
      tags: ['t'],
      name: 'x',
    })
    expect(Result.isSuccess(result)).toBe(true)
  })
  it('FAIL bad uuid', () => {
    const result = decode(BrandedTypes, {
      userId: 'not-uuid',
      email: 'a@b.com',
      price: 1,
      quantity: 1,
      tags: ['t'],
      name: 'x',
    })
    expect(Result.isFailure(result)).toBe(true)
    if (Result.isFailure(result)) {
      expect({ _tag: result.failure._tag, message: result.failure.message }).toStrictEqual({
        _tag: 'SchemaError',
        message:
          'Expected a UUID\n  at ["userId"]',
      })
    }
  })
})

describe('circular runtime', () => {
  it('valid empty', () => {
    const result = decode(CircularA, {})
    expect(Result.isSuccess(result)).toBe(true)
  })
  it('valid nested', () => {
    const result = decode(CircularA, { b: { a: {} } })
    expect(Result.isSuccess(result)).toBe(true)
  })
  it('FAIL wrong type', () => {
    const result = decode(CircularA, { b: 1 })
    expect(Result.isFailure(result)).toBe(true)
    if (Result.isFailure(result)) {
      expect({ _tag: result.failure._tag, message: result.failure.message }).toStrictEqual({
        _tag: 'SchemaError',
        message:
          'Expected object\n  at ["b"]',
      })
    }
  })
})

describe('self-reference runtime', () => {
  it('valid', () => {
    const result = decode(SelfRefSchema, { children: [{ children: [] }] })
    expect(Result.isSuccess(result)).toBe(true)
  })
  it('FAIL wrong children', () => {
    const result = decode(SelfRefSchema, { children: 'x' })
    expect(Result.isFailure(result)).toBe(true)
    if (Result.isFailure(result)) {
      expect({ _tag: result.failure._tag, message: result.failure.message }).toStrictEqual({
        _tag: 'SchemaError',
        message:
          'Expected array\n  at ["children"]',
      })
    }
  })
})

describe('enum-beside-keywords: a listed value meets the keywords beside it (#733)', () => {
  it.each([{}, { pick: { id: 1 } }, { code: 'abc' }, { level: 1 }, { level: 5 }, { plain: {} }, { plain: { id: 1 } }])('accepts %j', (value) => {
    expect(Schema.decodeUnknownResult(EnumBesideKeywords)(value)._tag === 'Success').toBe(true)
  })

  it.each([{ pick: {} }, { pick: { id: 2 } }, { code: 'a' }, { level: 9 }, { none: 'a' }, { none: 'abc' }])('rejects %j', (value) => {
    expect(Schema.decodeUnknownResult(EnumBesideKeywords)(value)._tag === 'Success').toBe(false)
  })
})

describe('object-error-message: x-error-message is reported for the failures of an object (#749)', () => {
  it.each([
    [{ plain: 'x' }, 'bad'],
    [{ open: 'x' }, 'bad'],
    [{ record: 'x' }, 'bad'],
    [{ least: {} }, 'bad'],
    [{ most: { a: 1, b: 2 } }, 'bad'],
    [{ names: { ab: 1 } }, 'bad'],
    [{ patterns: { a: 1 } }, 'bad'],
    [{ closed: { b: 1 } }, 'extra'],
    [{ closed: 'x' }, 'bad'],
    [{ list: 'x' }, 'bad'],
    [{ nullable: 1 }, 'bad'],
  ])('%j reports %j', (value, message) => {
    const result = Schema.decodeUnknownResult(ObjectErrorMessage)(value)
    const text = result._tag === 'Failure' ? result.failure.message : ''
    expect(text.split('\n')[0]).toBe(message)
  })

  it.each([{ plain: { a: 1 } }, { record: { a: 1 } }])('%j keeps the message of the key', (value) => {
    const result = Schema.decodeUnknownResult(ObjectErrorMessage)(value)
    const text = result._tag === 'Failure' ? result.failure.message : ''
    expect(text).toContain('Expected string')
  })

  it.each([{}, { plain: { a: 'x' } }, { least: { a: 'x' } }, { closed: { a: 'x' } }, { nullable: null }])('accepts %j', (value) => {
    expect(Schema.decodeUnknownResult(ObjectErrorMessage)(value)._tag === 'Success').toBe(true)
  })

  it.each([{ plain: 'x' }, { least: {} }, { most: { a: 1, b: 2 } }])('rejects %j', (value) => {
    expect(Schema.decodeUnknownResult(ObjectErrorMessage)(value)._tag === 'Success').toBe(false)
  })
})

describe('const-member: a const holds beside a $ref and in an allOf (#739)', () => {
  it.each([{}, { either: { mode: 'draft' } }, { either: { mode: 'publish', title: 'R' } }, { mode: 'draft' }, { id: 5 }, { none: null }])('accepts %j', (value) => {
    expect(Schema.decodeUnknownResult(ConstMember)(value)._tag === 'Success').toBe(true)
  })

  it.each([{ either: { mode: 'publish' } }, { either: { mode: 'publish', title: 42 } }, { mode: 'publish' }, { id: 6 }, { none: 'a' }])('rejects %j', (value) => {
    expect(Schema.decodeUnknownResult(ConstMember)(value)._tag === 'Success').toBe(false)
  })
})

describe('meta runtime', () => {
  it('valid', () => {
    const result = decode(MetaUser, { id: 1, email: 'a@b.com' })
    expect(Result.isSuccess(result)).toBe(true)
  })
  it('FAIL bad email', () => {
    const result = decode(MetaUser, { id: 1, email: 'x' })
    expect(Result.isFailure(result)).toBe(true)
    if (Result.isFailure(result)) {
      expect({ _tag: result.failure._tag, message: result.failure.message }).toStrictEqual({
        _tag: 'SchemaError',
        message:
          'Expected a string matching the RegExp ^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$\n  at ["email"]',
      })
    }
  })
})

describe('title runtime', () => {
  it('valid', () => {
    const result = decode(TitleUser, { name: 'a', email: 'a@b.com' })
    expect(Result.isSuccess(result)).toBe(true)
  })
  it('FAIL bad email', () => {
    const result = decode(TitleUser, { name: 'a', email: 'x' })
    expect(Result.isFailure(result)).toBe(true)
    if (Result.isFailure(result)) {
      expect({ _tag: result.failure._tag, message: result.failure.message }).toStrictEqual({
        _tag: 'SchemaError',
        message:
          'Expected a string matching the RegExp ^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$\n  at ["email"]',
      })
    }
  })
})

describe('not-undeclared-key: a not sees a key the object does not declare (#767)', () => {
  it.each([{}, { file: { path: 'a' } }, { file: { path: 'a', size: 1 } }, { range: { from: 1, to: 2 } }, { owner: { id: 1 } }])('accepts %j', (value) => {
    expect(Schema.decodeUnknownResult(NotUndeclaredKey)(value)._tag === 'Success').toBe(true)
  })

  it.each([{ file: { url: 'b' } }, { range: { from: 1, to: 2, step: 1 } }, { owner: { id: 0 } }, { owner: { id: 1, name: 'a' } }, { legacy: true }])('rejects %j', (value) => {
    expect(Schema.decodeUnknownResult(NotUndeclaredKey)(value)._tag === 'Success').toBe(false)
  })
})

describe('split-nested runtime', () => {
  it('valid', () => {
    const result = decode(SplitNestedOrder, {
      id: 1,
      customer: { name: 'a', email: 'a@b.com' },
      status: 'pending',
    })
    expect(Result.isSuccess(result)).toBe(true)
  })
  it('FAIL bad id', () => {
    const result = decode(SplitNestedOrder, {
      id: 'x',
      customer: { name: 'a', email: 'a@b.com' },
      status: 'pending',
    })
    expect(Result.isFailure(result)).toBe(true)
    if (Result.isFailure(result)) {
      expect({ _tag: result.failure._tag, message: result.failure.message }).toStrictEqual({
        _tag: 'SchemaError',
        message:
          'Expected number\n  at ["id"]',
      })
    }
  })
})

describe('split-refs runtime', () => {
  it('valid w/o address', () => {
    const result = decode(SplitRefsUser, { name: 'a' })
    expect(Result.isSuccess(result)).toBe(true)
  })
  it('valid w/ address', () => {
    const result = decode(SplitRefsUser, {
      name: 'a',
      address: { street: 's', city: 'c' },
    })
    expect(Result.isSuccess(result)).toBe(true)
  })
  it('FAIL missing name', () => {
    const result = decode(SplitRefsUser, {})
    expect(Result.isFailure(result)).toBe(true)
    if (Result.isFailure(result)) {
      expect({ _tag: result.failure._tag, message: result.failure.message }).toStrictEqual({
        _tag: 'SchemaError',
        message:
          'Missing key\n  at ["name"]',
      })
    }
  })
  it('FAIL bad address', () => {
    const result = decode(SplitRefsUser, { name: 'a', address: { street: 's' } })
    expect(Result.isFailure(result)).toBe(true)
    if (Result.isFailure(result)) {
      expect({ _tag: result.failure._tag, message: result.failure.message }).toStrictEqual({
        _tag: 'SchemaError',
        message:
          'Missing key\n  at ["address"]["city"]',
      })
    }
  })
})

describe('discriminated-union runtime', () => {
  it('PASS click event', () => {
    const result = decode(DiscriminatedEvent, { type: 'click', x: 1, y: 2 })
    expect(Result.isSuccess(result)).toBe(true)
  })

  it('PASS keypress event', () => {
    const result = decode(DiscriminatedEvent, { type: 'keypress', key: 'Enter' })
    expect(Result.isSuccess(result)).toBe(true)
  })

  it('FAIL unknown discriminator', () => {
    const result = decode(DiscriminatedEvent, { type: 'unknown' })
    expect(Result.isFailure(result)).toBe(true)
    if (Result.isFailure(result)) {
      expect({ _tag: result.failure._tag, message: result.failure.message }).toStrictEqual({
        _tag: 'SchemaError',
        message:
          'Expected { readonly "type": "click", ... } | { readonly "type": "keypress", ... }',
      })
    }
  })
})

describe('length-message runtime', () => {
  it('PASS exactly 6 chars', () => {
    const result = decode(LengthMessageCode, { code: 'abcdef' })
    expect(Result.isSuccess(result)).toBe(true)
  })

  it('FAIL empty code returns x-length-message', () => {
    const result = decode(LengthMessageCode, { code: '' })
    expect(Result.isFailure(result)).toBe(true)
    if (Result.isFailure(result)) {
      expect({ _tag: result.failure._tag, message: result.failure.message }).toStrictEqual({
        _tag: 'SchemaError',
        message:
          'Code must be exactly 6 characters\n  at ["code"]',
      })
    }
  })
})

describe('if-then-else', () => {
  it('accepts non-JP country without postalCode', () => {
    expect(Schema.is(IfThenElseAddress)({ country: 'US' })).toBe(true)
  })

  it('accepts JP country with matching postalCode', () => {
    expect(Schema.is(IfThenElseAddress)({ country: 'JP', postalCode: '100-0001' })).toBe(true)
  })

  it('rejects JP country missing postalCode', () => {
    expect(Schema.is(IfThenElseAddress)({ country: 'JP' })).toBe(false)
  })
})

describe('list-beside-object-keywords: the keywords of every type hold (#737)', () => {
  it.each([{}, { payload: [{ id: 42 }] }, { payload: { id: 1 } }, { payload: null }, { payload: 'ok' }, { tag: 'ab' }, { tag: 5 }, { tag: { a: 1 } }, { tag: true }, { rule: [1] }, { rule: { a: 1, b: 1 } }, { rule: { c: 1 } }])('accepts %j', (value) => {
    expect(Schema.decodeUnknownResult(ListBesideObjectKeywords)(value)._tag === 'Success').toBe(true)
  })

  it.each([{ payload: [{}] }, { payload: [{ id: '42' }] }, { payload: [null] }, { payload: {} }, { tag: 'a' }, { tag: 6 }, { tag: {} }, { rule: [] }, { rule: { a: 1 } }])('rejects %j', (value) => {
    expect(Schema.decodeUnknownResult(ListBesideObjectKeywords)(value)._tag === 'Success').toBe(false)
  })
})

describe('wire-query runtime', () => {
  it('coerces every parameter from its text', () => {
    expect(
      Schema.decodeUnknownSync(WireQuery)({
        page: '2',
        ids: '1',
        sort: '-1',
        active: 'true',
        limit: 'null',
        cursor: '18446744073709551615',
        offset: '0',
        skip: '3',
        flag: '1',
        constructor: '5',
        email: ' a@b.co ',
      }),
    ).toStrictEqual({
      page: 2,
      ids: [1],
      sort: -1,
      active: true,
      limit: null,
      cursor: 18446744073709551615n,
      offset: 0,
      skip: 3,
      flag: 1,
      constructor: 5,
      email: 'a@b.co',
    })
  })

  it('applies a wire default on the decoded side, and reads an inherited name as absent', () => {
    expect(Schema.decodeUnknownSync(WireQuery)({})).toStrictEqual({ page: 1 })
  })

  it('reads the boolean spellings z.stringbool() reads', () => {
    expect(Schema.decodeUnknownSync(WireQuery)({ page: '1', flag: 'yes' })).toStrictEqual({
      page: 1,
      flag: true,
    })
    expect(Schema.decodeUnknownSync(WireQuery)({ page: '1', active: 'YES' })).toStrictEqual({
      page: 1,
      active: true,
    })
  })

  it('reads the JavaScript number grammar and refuses what is not finite', () => {
    expect(Schema.decodeUnknownSync(WireQuery)({ page: '1', offset: '1e3' })).toStrictEqual({
      page: 1,
      offset: 1000,
    })
    expect(Result.isSuccess(decode(WireQuery, { page: '1', offset: '1e309' }))).toBe(false)
    expect(Result.isSuccess(decode(WireQuery, { page: '1', offset: 'not-a-value' }))).toBe(false)
    expect(Result.isSuccess(decode(WireQuery, { page: '1', skip: '1.5' }))).toBe(false)
    expect(Result.isSuccess(decode(WireQuery, { page: '007' }))).toBe(false)
    expect(Result.isSuccess(decode(WireQuery, { page: '1', skip: '1.0' }))).toBe(false)
    expect(Result.isSuccess(decode(WireQuery, { page: '1', skip: '1e3' }))).toBe(false)
    expect(Result.isSuccess(decode(WireQuery, { page: '1', offset: '0x10' }))).toBe(false)
    expect(Result.isSuccess(decode(WireQuery, { page: '1', offset: '' }))).toBe(false)
  })

  it.each([
    { sort: '2' },
    { active: 'false' },
    { offset: '-1' },
    { skip: '0' },
    { skip: 'abc' },
    { cursor: '-1' },
    { ids: ['1', 'x'] },
  ])('rejects %o', (input) => {
    expect(Result.isSuccess(decode(WireQuery, { page: '1', ...input }))).toBe(false)
  })
})

describe('allof-sent-keys: a member that only checks keys reads the object as it was sent', () => {
  it('gives back a key a check asks for', () => {
    const input = { need: { name: 'a', code: 1 }, either: { id: 1 } }
    expect(Schema.decodeUnknownSync(AllofSentKeys)(input)).toStrictEqual(input)
  })

  it.each([{ need: { code: 1 } }, { need: { name: 'a', code: 1 } }, { either: { id: 1 } }, { least: { name: 'a', x: 1 } }, { most: { x: 1 } }, { names: { code: 1 } }, { then: { name: 'a', code: 1 } }, { then: {} }])('accepts %j', (value) => {
    expect(Schema.decodeUnknownResult(AllofSentKeys)(value)._tag === 'Success').toBe(true)
  })

  it.each([{ need: { name: 'a' } }, { either: {} }, { least: { name: 'a' } }, { most: { name: 'a', x: 1 } }, { names: { longer: 1 } }, { then: { name: 'a' } }])('rejects %j', (value) => {
    expect(Schema.decodeUnknownResult(AllofSentKeys)(value)._tag === 'Success').toBe(false)
  })
})

describe('required-undeclared-key: a key only a check asks for stays in the object (#816)', () => {
  it('gives the key back, with and without the int64', () => {
    const input = { first: { code: 'a' }, last: { code: 'a', seq: 1 }, named: { code: 'a', seq: 1 }, either: { name: 'a' } }
    expect(Schema.decodeUnknownSync(RequiredUndeclaredKey)(input)).toStrictEqual({ first: { code: 'a' }, last: { code: 'a', seq: 1n }, named: { code: 'a', seq: 1n }, either: { name: 'a' } })
  })

  it.each([{ first: { code: 'a' } }, { first: { code: 'a', seq: 1 } }, { last: { code: 'a' } }, { named: { code: 'a' } }, { either: { name: 'a' } }])('accepts %j', (value) => {
    expect(Schema.decodeUnknownResult(RequiredUndeclaredKey)(value)._tag === 'Success').toBe(true)
  })

  it.each([{ first: {} }, { first: { seq: 1 } }, { last: {} }, { named: { seq: 1 } }, { either: {} }])('rejects %j', (value) => {
    expect(Schema.decodeUnknownResult(RequiredUndeclaredKey)(value)._tag === 'Success').toBe(false)
  })
})

describe('tuple-items-message: an element after the prefix reports its message (#754)', () => {
  it.each([{ closed: ['a', 1] }, { rest: ['a', 'b'] }, { rest: ['a', 1, 'b'] }, { unevaluated: ['a', 1] }, { node: ['a', 1] }, { most: ['a', 1] }])('%j reports the message', (value) => {
    const result = Schema.decodeUnknownResult(TupleItemsMessage)(value)
    const text = result._tag === 'Failure' ? result.failure.message : ''
    expect(text.split('\n')[0]).toBe('extra')
  })

  it.each([{}, { closed: ['a'] }, { closed: [] }, { rest: ['a', 1, 2] }, { unevaluated: ['a'] }])('accepts %j', (value) => {
    expect(Schema.decodeUnknownResult(TupleItemsMessage)(value)._tag === 'Success').toBe(true)
  })

  it.each([{ closed: 'x' }, { closed: [1] }, { rest: [1] }])('rejects %j', (value) => {
    expect(Schema.decodeUnknownResult(TupleItemsMessage)(value)._tag === 'Success').toBe(false)
  })
})

describe('parameter serialization runtime', () => {
  it('splits a non-exploded form array', () => {
    expect(Schema.decodeUnknownSync(ParamFormNoExplodeIds)('1,2,3')).toStrictEqual([1, 2, 3])
    expect(Result.isSuccess(decode(ParamFormNoExplodeIds, ''))).toBe(false)
  })

  it('gathers a deepObject parameter', () => {
    expect(
      Schema.decodeUnknownSync(ParamDeepObjectFilter)({ 'deep[age]': '5', 'deep[name]': 'bob' }),
    ).toStrictEqual({ age: 5, name: 'bob' })
  })

  it('parses a JSON content parameter without coercing it', () => {
    expect(Schema.decodeUnknownSync(ParamJsonContentPayload)('{"id":1,"tags":["a"]}')).toStrictEqual(
      { id: 1, tags: ['a'] },
    )
    expect(Result.isSuccess(decode(ParamJsonContentPayload, '{"id":"1"}'))).toBe(false)
  })
})

describe('string-formats runtime', () => {
  it('reads int64 / uint64 from a JSON number or a string of digits', () => {
    expect(
      Schema.decodeUnknownSync(StringFormats)({
        id: 9007199254740991,
        size: '18446744073709551615',
        kind: '2',
      }),
    ).toStrictEqual({ id: 9007199254740991n, size: 18446744073709551615n, kind: 2n })
  })

  it.each([
    ['at', '2025-01-01T00:00:00+09:00'],
    ['time', '12:34:56+09:00'],
    ['time', '12:34'],
    ['guid', '00000000-0000-0000-0000-000000000000'],
    ['site', 'https://example.com'],
  ])('accepts %s %j', (key, value) => {
    expect(Result.isSuccess(decode(StringFormats, { [key]: value }))).toBe(true)
  })

  it.each([
    ['id', 1.5],
    ['id', '1.5'],
    ['kind', 3],
    ['at', '2020-02-30T00:00:00Z'],
    ['time', '25:00'],
    ['time', '99:99:99x'],
    ['guid', 'a1b2c3d4e5f69a7b0c9d0e1f2a3b4c5d'],
    ['site', 'ftp://example.com'],
  ])('rejects %s %j', (key, value) => {
    expect(Result.isSuccess(decode(StringFormats, { [key]: value }))).toBe(false)
  })

  it('trims before the format check', () => {
    expect(Schema.decodeUnknownSync(StringFormats)({ slug: ' a ', email: ' a@b.co ' })).toStrictEqual(
      { slug: 'a', email: 'a@b.co' },
    )
  })
})

describe('string length counts code points', () => {
  it('counts an astral character once', () => {
    expect(Result.isSuccess(decode(LengthMessageCode, { code: '🔥🔥🔥🔥🔥🔥' }))).toBe(true)
    expect(Result.isSuccess(decode(LengthMessageCode, { code: '🔥🔥🔥' }))).toBe(false)
  })
})

describe('wire-number runtime', () => {
  it.each<[string, string, number]>([
    ['ratio', '1.5', 1.5],
    ['ratio', '9007199254740993', 9007199254740992],
    ['score', '1e3', 1000],
    ['id', '-9007199254740991', -9007199254740991],
    ['count', '9007199254740991', 9007199254740991],
  ])('decodes %s=%s to %d', (key, text, expected) => {
    expect(Schema.decodeUnknownSync(WireNumberQuery)({ [key]: text })).toStrictEqual({ [key]: expected })
  })

  it.each<[string, string]>([
    ['ratio', '1e999'],
    ['ratio', '-1e999'],
    ['score', '1e999'],
    ['id', '9007199254740992'],
    ['id', '-9007199254740993'],
    ['count', '9007199254740993'],
  ])('rejects %s=%s, which overflows or loses precision', (key, text) => {
    expect(() => Schema.decodeUnknownSync(WireNumberQuery)({ [key]: text })).toThrow()
  })
})

describe('pattern-unicode-flag: a pattern the u flag refuses is read as it is meant (#744)', () => {
  it.each([{}, { word: 'PAY' }, { phone: '123-4567' }, { snake: 'a_b' }, { mail: 'a@b' }, { brace: '{a}' }, { square: 'a]' }, { headers: { 'X-a': 1 } }, { fields: { x_a: 'a' } }, { fields: { b: 1 } }])('accepts %j', (value) => {
    expect(Schema.decodeUnknownResult(PatternUnicodeFlag)(value)._tag === 'Success').toBe(true)
  })

  it.each([{ word: 'x' }, { phone: '1234567' }, { snake: 'ab' }, { mail: 'ab' }, { brace: 'a' }, { square: 'a' }, { headers: { a: 1 } }, { fields: { x_a: 1 } }])('rejects %j', (value) => {
    expect(Schema.decodeUnknownResult(PatternUnicodeFlag)(value)._tag === 'Success').toBe(false)
  })
})

describe('property-names-enum runtime', () => {
  it.each([{}, { none: {} }, { mixed: { a: 'x' } }, { record: {} }, { bare: {} }, { pattern: { ab: 1 } }, { open: { a: 1, ab: 'x' } }, { both: { a: 1 } }, { closed: {} }, { single: { a: 1 } }, { letters: { é: 1, 名前: 2 } }, { short: { ab: 1, 名前: 2, '😀😀': 3 } }])('accepts %j', (value) => {
    expect(() => Schema.decodeUnknownSync(PropertyNamesEnumSchema)(value)).not.toThrow()
  })

  it.each([{ none: { a: 'x' } }, { mixed: { b: 'x' } }, { record: { a: 'x' } }, { bare: { a: 1 } }, { pattern: { b: 1 } }, { open: { a: 1, b: 2 } }, { both: { b: 1 } }, { both: { B: 1 } }, { closed: { x: 1 } }, { single: { b: 1 } }, { letters: { 'p{L}': 1 } }, { letters: { a1: 1 } }, { short: { abc: 1 } }, { short: { '': 1 } }])('rejects %j, whose key propertyNames does not allow', (value) => {
    expect(() => Schema.decodeUnknownSync(PropertyNamesEnumSchema)(value)).toThrow()
  })
})

describe('not-any-value: a not of any value refuses every value (#736)', () => {
  it.each([{}, { empty: [{ id: 1 }] }, { always: [{ id: 1 }] }, { kept: null }, { kept: 1 }])('accepts %j', (value) => {
    expect(Schema.decodeUnknownResult(NotAnyValue)(value)._tag === 'Success').toBe(true)
  })

  it.each([{ empty: [{}] }, { empty: [null] }, { always: [{}] }, { always: [{ id: 'a' }] }, { gone: 1 }, { gone: null }, { both: 'a' }])('rejects %j', (value) => {
    expect(Schema.decodeUnknownResult(NotAnyValue)(value)._tag === 'Success').toBe(false)
  })
})

describe('wire-all-of-conditions: a not and an if in an allOf check the value read (#762)', () => {
  it.each([{}, { page: '1' }, { size: '15' }, { from: '4' }, { from: '10' }, { id: '3' }, { level: '15' }, { level: 'true' }, { tags: ['1', '2'] }])('accepts %j', (value) => {
    expect(Schema.decodeUnknownResult(WireAllOfConditions)(value)._tag === 'Success').toBe(true)
  })

  it.each([{ page: '3' }, { size: '3' }, { size: '11' }, { from: '1' }, { from: '5' }, { from: '11' }, { id: '2' }, { level: '11' }, { tags: ['1', '3'] }])('rejects %j', (value) => {
    expect(Schema.decodeUnknownResult(WireAllOfConditions)(value)._tag === 'Success').toBe(false)
  })
})

describe('wire-all-of-root: an if in the allOf of the parameters checks the values read (#762)', () => {
  it.each([{}, { page: '1' }, { page: '2', sort: 'name' }])('accepts %j', (value) => {
    expect(Schema.decodeUnknownResult(WireAllOfRoot)(value)._tag === 'Success').toBe(true)
  })

  it.each([{ page: '2' }, { page: 'a', sort: 'name' }, { page: '1', cursor: 'x' }])('rejects %j', (value) => {
    expect(Schema.decodeUnknownResult(WireAllOfRoot)(value)._tag === 'Success').toBe(false)
  })
})

describe('int64-ref-checks: a check reads an int64 behind a $ref (#761)', () => {
  it.each([{}, { ids: [1, 3] }, { others: [1, 2] }, { owner: { id: 1 } }, { owner: { id: 3, name: 'a' } }])('accepts %j', (value) => {
    expect(Schema.decodeUnknownResult(Int64RefChecks)(value)._tag === 'Success').toBe(true)
  })

  it.each([{ ids: [1, 2] }, { others: [1, 3] }, { owner: { id: 3 } }])('rejects %j', (value) => {
    expect(Schema.decodeUnknownResult(Int64RefChecks)(value)._tag === 'Success').toBe(false)
  })
})

describe('int64-inner-checks: a not, an if and a contains read the bigint (#761)', () => {
  it.each([{}, { id: 3 }, { id: '3' }, { size: 1 }, { size: 10 }, { parent: 4 }, { parent: null }, { items: [1, 3] }, { owner: { id: 1 } }, { owner: { id: 3, name: 'a' } }])('accepts %j', (value) => {
    expect(Schema.decodeUnknownResult(Int64InnerChecks)(value)._tag === 'Success').toBe(true)
  })

  it.each([{ id: 1 }, { id: '2' }, { size: 15 }, { parent: 3 }, { items: [1, 2] }, { owner: { id: 3 } }])('rejects %j', (value) => {
    expect(Schema.decodeUnknownResult(Int64InnerChecks)(value)._tag === 'Success').toBe(false)
  })
})

describe('empty-object: a value that is not an object is refused (#746)', () => {
  it.each([{}, { meta: {} }, { meta: { a: 1 } }, { empty: {} }, { maybe: null }, { maybe: {} }, { list: [{}] }, { either: 1 }, { either: {} }])('accepts %j', (value) => {
    expect(Schema.decodeUnknownResult(EmptyObject)(value)._tag === 'Success').toBe(true)
  })

  it.each([{ meta: 'x' }, { meta: 1 }, { meta: true }, { meta: [] }, { meta: null }, { empty: 'x' }, { empty: [1] }, { maybe: 'x' }, { list: ['x'] }, { either: 'x' }])('rejects %j', (value) => {
    expect(Schema.decodeUnknownResult(EmptyObject)(value)._tag === 'Success').toBe(false)
  })
})

describe('unevaluated-branches runtime', () => {
  it.each([{}, { a: 1, b: 2 }, { kind: 'x', x: 1 }, { kind: 'x', flag: true }, { kind: 'z', y: 1 }])('accepts %j, whose keys a property or a branch declares', (value) => {
    expect(() => Schema.decodeUnknownSync(UnevaluatedBranchesSchema)(value)).not.toThrow()
  })

  it.each([
    { c: 1 },
    { a: 1, z: 1 },
    { kind: 'x', x: 1, w: 1 },
    { b: 'not a number' },
    { kind: 'x', y: 'str' },
    { kind: 'z', flag: true },
    { c2: 1 },
  ])('rejects %j, which has a key nothing declares', (value) => {
    expect(() => Schema.decodeUnknownSync(UnevaluatedBranchesSchema)(value)).toThrow()
  })
})

describe('unevaluated-shadowed runtime (#93)', () => {
  it.each([{ typed: { a: 'x', b: 's' } }, { open: { a: 'x', b: 1 } }])('accepts %j, whose extra keys additionalProperties evaluates', (value) => {
    expect(() => Schema.decodeUnknownSync(UnevaluatedShadowed)(value)).not.toThrow()
  })

  it.each([{ typed: { b: 1 } }])('rejects %j, which additionalProperties refuses', (value) => {
    expect(() => Schema.decodeUnknownSync(UnevaluatedShadowed)(value)).toThrow()
  })
})

describe('dependent-own-keys runtime (#94)', () => {
  it.each([
    { dep: {} },
    { dep: { "it's": 1, 'back\\slash': 2 } },
    { dep: { toString: 1, x: 2 } },
    { req: { toString: 1 } },
  ])('accepts %j, whose own keys the dependencies hold', (value) => {
    expect(() => Schema.decodeUnknownSync(DependentOwnKeys)(value)).not.toThrow()
  })

  it.each([{ dep: { "it's": 1 } }, { dep: { toString: 1 } }, { req: {} }])('rejects %j, whose own key needs another', (value) => {
    expect(() => Schema.decodeUnknownSync(DependentOwnKeys)(value)).toThrow()
  })
})

describe('object-key-keywords (#131)', () => {
  const passes = (value) => Result.isSuccess(decode(KeyChecks, value))
  it.each([{"counted": {"a": 1, "b": 2}}, {"loose": {"x": 1}}, {"dep": {"a": 1, "b": 2}}, {"dep": {"b": 2}}, {"open": {"x": 1}}, {"strings": {"a": "x"}}, {"letters": {"abc": "x"}}])('accepts %j', (value) => {
    expect(passes(value)).toBe(true)
  })

  it.each([{"counted": {"a": 1}}, {"loose": {"x": 1, "y": 2}}, {"dep": {"a": 1}}, {"open": "text"}, {"open": 5}, {"strings": {}}, {"strings": {"a": 1}}, {"letters": {"abc": 1}}, {"letters": {"1": "x"}}])('rejects %j', (value) => {
    expect(passes(value)).toBe(false)
  })
})

describe('allof-keyword-messages (#145)', () => {
  const message = (n: unknown) => {
    const result = decode(Messaged, { n })
    return Result.isFailure(result) ? result.failure.message : undefined
  }
  it.each([[10, 'high\n  at ["n"]'], [1, 'low\n  at ["n"]'], [7, undefined], ['x', undefined]])('%j reports %j', (n, expected) => {
    expect(message(n)).toStrictEqual(expected)
  })
})

describe('proto-key (#161)', () => {
  it('checks a __proto__ property as an own property', () => {
    expect(Result.isSuccess(Schema.decodeUnknownResult(Proto)(JSON.parse('{"__proto__":{"a":"x"}}')))).toBe(true)
    expect(Result.isSuccess(Schema.decodeUnknownResult(Proto)(JSON.parse('{"__proto__":{"a":1}}')))).toBe(false)
    expect(Result.isSuccess(Schema.decodeUnknownResult(Proto)({}))).toBe(false)
  })

  it('decodes an object default with __proto__ as an own key', () => {
    const out = Schema.decodeUnknownSync(Proto)(JSON.parse('{"__proto__":{"a":"x"}}'))
    expect(Object.hasOwn(out.opts, '__proto__')).toBe(true)
  })

  it('keeps __proto__ an own key of the output, its prototype untouched', () => {
    const out: object = Object(Schema.decodeUnknownSync(Proto)(JSON.parse('{"__proto__":{"a":"x"}}')))
    expect(Object.hasOwn(out, '__proto__')).toBe(true)
    expect(Object.getPrototypeOf(out)).toBe(Object.prototype)
  })

  it('keeps __proto__ an own key of an allOf merge, its prototype untouched (#353)', () => {
    const out: object = Object(Schema.decodeUnknownSync(AllOfNullableRefHolder)(JSON.parse('{"loose":{"__proto__":"p","id":1}}')).loose)
    expect(Object.hasOwn(out, '__proto__')).toBe(true)
    expect(Object.getOwnPropertyDescriptor(out, '__proto__')?.value).toBe('p')
    expect(Object.getPrototypeOf(out)).toBe(Object.prototype)
  })
})

describe('open-object-keys (#170)', () => {
const openObjectAccepts = [{ merged: { a: 'x', b: 'y' } }, { open: { a: 'x', extra: 1 } }, { counted: { a: 1, b: 2 } }, { cond: { a: 'x', b: 'y' } }, { cond: { a: 'y' } }]
const openObjectRejects = [{ merged: { a: 'x' } }, { counted: { a: 1 } }, { cond: { a: 'x' } }]

  it.each(openObjectAccepts)('accepts %j', (value) => {
    expect(Result.isSuccess(Schema.decodeUnknownResult(OpenObjectKeys)(value))).toBe(true)
  })
  it.each(openObjectRejects)('rejects %j', (value) => {
    expect(Result.isSuccess(Schema.decodeUnknownResult(OpenObjectKeys)(value))).toBe(false)
  })
  it('keeps the undeclared keys of an open object', () => {
    expect(Schema.decodeUnknownSync(OpenObjectKeys)({ open: { a: 'x', extra: 1 } })).toStrictEqual({ open: { a: 'x', extra: 1 } })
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
    expect(Result.isSuccess(Schema.decodeUnknownResult(SiblingObjectKeys)(value))).toBe(true)
  })

  it.each([
    { bare: { a: 1 } },
    { required: {} },
    { required: { a: 5 } },
    { either: { a: 'x' } },
    { numberOrObject: { a: 1 } },
    { stringOrObject: { a: 1 } },
  ])('rejects %j', (value) => {
    expect(Result.isSuccess(Schema.decodeUnknownResult(SiblingObjectKeys)(value))).toBe(false)
  })

  it('decodes through the combinator, its defaults included', () => {
    expect(Schema.decodeUnknownSync(SiblingObjectDefault)({})).toStrictEqual({ a: 'z' })
    expect(Result.isSuccess(Schema.decodeUnknownResult(SiblingObjectDefault)({ b: 1 }))).toBe(false)
  })
})

describe('sibling-object-transform: a transforming combinator merges with the sibling key (#261)', () => {
  it('checks the sibling key and decodes the int64', () => {
    expect(Schema.decodeUnknownSync(SiblingTransformed)({ a: 'x', id: 5 })).toStrictEqual({ a: 'x', id: 5n })
    expect(() => Schema.decodeUnknownSync(SiblingTransformed)({ id: 5 })).toThrow()
  })
})

describe('pattern-code-points: a pattern reads an emoji as one character (#743)', () => {
  it.each([{}, { one: '😀' }, { one: 'a' }, { few: '😀😀😀' }, { other: '𠮷' }, { solid: '𠮷' }, { names: { '𠮷': 1 } }, { fields: { '𠮷': 'x' } }, { fields: { '𠮷𠮷': 1 } }])('accepts %j', (value) => {
    expect(Schema.decodeUnknownResult(PatternCodePoints)(value)._tag === 'Success').toBe(true)
  })

  it.each([{ one: '😀😀' }, { few: '😀😀😀😀' }, { other: 'a' }, { solid: ' ' }, { names: { '𠮷𠮷': 1 } }, { fields: { '𠮷': 1 } }])('rejects %j', (value) => {
    expect(Schema.decodeUnknownResult(PatternCodePoints)(value)._tag === 'Success').toBe(false)
  })
})

describe('wire-query: an enum of strings and numbers reads each text as its member (#217)', () => {
  it.each([['1', 1], ['2', 2], ['none', 'none'], ['3', '3']])('reads %j as %j', (text, value) => {
    expect(Schema.decodeUnknownSync(WireQuery)({ level: text }).level).toBe(value)
  })
  it('refuses a text no member spells', () => {
    expect(() => Schema.decodeUnknownSync(WireQuery)({ level: '4' })).toThrow()
  })
})

describe('int64-beside-combinator: an int64 beside a combinator stays in the result', () => {
  it('gives the keys of both sides, the id as a bigint', () => {
    const sent = { id: 1, limit: 2 }
    const read = { id: 1n, limit: 2 }
    const input = { all: sent, any: sent, one: sent, member: sent }
    expect(Schema.decodeUnknownSync(Int64BesideCombinator)(input)).toStrictEqual({ all: read, any: read, one: read, member: read, filled: read })
  })

  it.each([{ all: { id: 1, limit: 2 } }, { any: { id: 1, cursor: 'a' } }, { one: { id: 1, limit: 2 } }, { member: { id: 1, limit: 2 } }])('accepts %j', (value) => {
    expect(Schema.decodeUnknownResult(Int64BesideCombinator)(value)._tag === 'Success').toBe(true)
  })

  it.each([{ all: { id: 1 } }, { all: { limit: 2 } }, { any: { id: 1 } }, { one: { limit: 2 } }, { member: { id: 'x', limit: 2 } }])('rejects %j', (value) => {
    expect(Schema.decodeUnknownResult(Int64BesideCombinator)(value)._tag === 'Success').toBe(false)
  })
})

describe('wire-enum-shadowed: a member a string member spells (#292)', () => {
  it('fills a missing parameter with the default member, not its text', () => {
    expect(Schema.decodeUnknownSync(WireEnumShadowed)({})).toStrictEqual({
      level: 1,
      flag: true,
      ref: 1,
      wrapped: 1,
      union: 1,
    })
  })
  it.each([
    ['1', '1'],
    ['2', 2],
  ])('reads %j as %j', (text, value) => {
    expect(Schema.decodeUnknownSync(WireEnumShadowed)({ level: text }).level).toBe(value)
  })
  it('reads the text "true" as the string member', () => {
    expect(Schema.decodeUnknownSync(WireEnumShadowed)({ flag: 'true' }).flag).toBe('true')
  })
})

describe('wire-allof-default: a default in an allOf member of its own (#406)', () => {
  it('fills a missing parameter with the default', () => {
    expect(Schema.decodeUnknownSync(WireAllOfDefault)({})).toStrictEqual({ page: 1, level: 1 })
  })
  it('reads the text', () => {
    expect(Schema.decodeUnknownSync(WireAllOfDefault)({ page: '2', level: '2' })).toStrictEqual({
      page: 2,
      level: 2,
    })
  })
})

describe('wire-enum-int64: a 64-bit enum of strings and numbers (#407)', () => {
  it('reads each number text as the bigint its member is', () => {
    expect(Schema.decodeUnknownSync(WireEnumInt64)({ rank: '-1', count: '0' })).toStrictEqual({
      rank: -1n,
      count: 0n,
    })
  })
  it('reads the other texts as their members', () => {
    expect(Schema.decodeUnknownSync(WireEnumInt64)({ rank: 'none', count: 'true' })).toStrictEqual({
      rank: 'none',
      count: true,
    })
  })
  it('fills a missing parameter with the default', () => {
    expect(Schema.decodeUnknownSync(WireEnumInt64)({})).toStrictEqual({ rank: 2n })
  })
  it('refuses a text no member spells', () => {
    expect(() => Schema.decodeUnknownSync(WireEnumInt64)({ rank: '3' })).toThrow()
  })
})

describe('wire-const-union: a union of consts reads each text as its first member (#409)', () => {
  it('fills a missing parameter with the default member', () => {
    expect(Schema.decodeUnknownSync(WireConstUnion)({})).toStrictEqual({ level: 1, flag: true })
  })
  it('reads each text as the first member that takes it', () => {
    expect(
      Schema.decodeUnknownSync(WireConstUnion)({ level: '1', flag: 'true', mode: '1' }),
    ).toStrictEqual({ level: '1', flag: 'true', mode: 1 })
    expect(Schema.decodeUnknownSync(WireConstUnion)({ level: '2', flag: 'yes' })).toStrictEqual({
      level: 2,
      flag: true,
    })
  })
  it('refuses a text no member reads', () => {
    expect(() => Schema.decodeUnknownSync(WireConstUnion)({ level: '3' })).toThrow()
  })
})

describe('wire-const-union-ref-enum: a $ref or one-value enum member reads as its const (#421)', () => {
  const decodeQuery = Schema.decodeUnknownSync(WireConstUnionRefEnum)
  it('fills a missing parameter with the default member', () => {
    expect(decodeQuery({})).toStrictEqual({ level: 1, rank: 1, mode: 1, flag: true })
  })
  it('reads each text as the first member that takes it', () => {
    expect(decodeQuery({ level: '1', rank: '1', mode: '1', flag: 'true' })).toStrictEqual({
      level: '1',
      rank: '1',
      mode: '1',
      flag: 'true',
    })
    expect(decodeQuery({ rank: '2', flag: 'yes' })).toStrictEqual({
      level: 1,
      rank: 2,
      mode: 1,
      flag: true,
    })
  })
  it('refuses a text no member reads', () => {
    expect(() => decodeQuery({ level: '2' })).toThrow()
  })
})

describe('object-type-beside-union: the type holds beside a combinator (#738)', () => {
  it.each([{}, { key: { id: 1 } }, { key: { slug: 'h' } }, { key: { id: 1, slug: 'h' } }, { maybe: null }, { maybe: { id: 1 } }, { both: { id: 1, slug: 'h' } }])('accepts %j', (value) => {
    expect(Schema.decodeUnknownResult(ObjectTypeBesideUnion)(value)._tag === 'Success').toBe(true)
  })

  it.each([{ key: null }, { key: 'x' }, { key: true }, { key: 42 }, { key: [] }, { key: {} }, { maybe: 'x' }, { maybe: [] }, { maybe: {} }, { both: 'x' }, { both: { id: 1 } }])('rejects %j', (value) => {
    expect(Schema.decodeUnknownResult(ObjectTypeBesideUnion)(value)._tag === 'Success').toBe(false)
  })
})

describe('wire-const-union-mixed: a union of consts and other members reads in member order (#423)', () => {
  const decodeQuery = Schema.decodeUnknownSync(WireConstUnionMixed)
  it('fills a missing parameter with the default member', () => {
    expect(decodeQuery({})).toStrictEqual({ level: 1, rank: 1, count: 1 })
  })
  it('reads each text as the first member that takes it', () => {
    expect(decodeQuery({ level: '1', rank: '1', count: '1', flag: '1' })).toStrictEqual({
      level: '1',
      rank: '1',
      count: '1',
      flag: true,
    })
    expect(decodeQuery({ level: 'yes', rank: '2', count: '2', flag: 'no' })).toStrictEqual({
      level: true,
      rank: 2,
      count: 2,
      flag: false,
    })
    expect(decodeQuery({ count: 'none' }).count).toBe('none')
  })
  it('refuses a text no member reads', () => {
    expect(() => decodeQuery({ level: '2' })).toThrow()
    expect(() => decodeQuery({ flag: '2' })).toThrow()
  })
})

describe('additional-beside-allof: additionalProperties beside a combinator (#177)', () => {
  const passes = (value: unknown) => Result.isSuccess(decode(Closed, value))
  it.each([{ box: {} }, { box: { a: 'x', b: 'y' } }, { either: 'x' }, { either: { a: 1 } }, {}])(
    'accepts %j',
    (value) => {
      expect(passes(value)).toBe(true)
    },
  )
  it.each([{ box: { c: 1 } }, { box: { a: 'x', c: 1 } }, { either: { c: 1 } }, { filled: { c: 1 } }])(
    'rejects %j',
    (value) => {
      expect(passes(value)).toBe(false)
    },
  )
  it('fills the default of an omitted node', () => {
    expect(Schema.decodeUnknownSync(Closed)({})).toStrictEqual({ filled: {} })
  })
  it.each([{ typed: { a: 'x', c: 5 } }, { maybe: null }, { maybe: { a: 'x' } }])('accepts %j', (value) => {
    expect(passes(value)).toBe(true)
  })
  it.each([{ typed: { c: 'x' } }, { maybe: { c: 1 } }])('rejects %j', (value) => {
    expect(passes(value)).toBe(false)
  })
  it('reports x-additionalProperties-message', () => {
    const result = decode(Closed, { messaged: { c: 1 } })
    expect(Result.isFailure(result) && result.failure.message.includes('no extra keys')).toBe(true)
  })
})

describe('type-list: a list of types with an array or an object takes each of them (#760)', () => {
  it.each([{}, { tags: 'ab' }, { tags: ['a'] }, { owner: { name: 'a' } }, { owner: 'a' }, { owner: null }, { limit: 1 }, { limit: '' }, { node: [1] }, { node: { id: 1 } }])('accepts %j', (value) => {
    expect(Schema.decodeUnknownResult(TypeList)(value)._tag === 'Success').toBe(true)
  })

  it.each([{ tags: 'a' }, { tags: [1] }, { tags: 1 }, { owner: {} }, { owner: 1 }, { limit: 0 }, { limit: true }, { node: ['a'] }, { node: {} }, { node: 'a' }])('rejects %j', (value) => {
    expect(Schema.decodeUnknownResult(TypeList)(value)._tag === 'Success').toBe(false)
  })
})

describe('prefix-items-contains: a contains checks a tuple too (#768)', () => {
  it.each([{}, { open: [3] }, { open: [1, 3] }, { rest: [5, 1, 6] }, { closed: [0, 1] }, { ids: [1, 3] }])('accepts %j', (value) => {
    expect(Schema.decodeUnknownResult(PrefixItemsContains)(value)._tag === 'Success').toBe(true)
  })

  it.each([{ open: [] }, { open: [1, 2] }, { rest: [5, 1] }, { closed: [1, 2] }, { closed: [0, 0] }, { ids: [1, 2] }])('rejects %j', (value) => {
    expect(Schema.decodeUnknownResult(PrefixItemsContains)(value)._tag === 'Success').toBe(false)
  })
})

describe('int64-required-member: a member that only checks an object merges with its int64 (#800)', () => {
  it.each([{ first: { id: 1 } }, { first: { id: 0 } }, { last: { id: -2 } }, { named: { id: 1 } }, { count: { id: 1, name: 'a' } }, { either: { id: 1 } }, { either: { name: 'a' } }, { nested: { id: 1, name: 'a' } }])('accepts %j', (value) => {
    expect(Schema.decodeUnknownResult(Int64RequiredMember)(value)._tag === 'Success').toBe(true)
  })

  it.each([{ first: {} }, { first: { id: null } }, { last: { id: 'bad' } }, { last: {} }, { named: {} }, { count: { id: 1 } }, { either: {} }, { nested: { id: 1 } }])('rejects %j', (value) => {
    expect(Schema.decodeUnknownResult(Int64RequiredMember)(value)._tag === 'Success').toBe(false)
  })
})

describe('shadowed-globals (#337)', () => {
  it('reads Object through globalThis when a schema is named Object', () => {
    expect(Schema.decodeUnknownSync(ShadowedObject)({ a: 'x', b: 1 })).toStrictEqual({ a: 'x', b: 1 })
    expect(Result.isSuccess(decode(ShadowedObject, {}))).toBe(false)
    expect(Result.isSuccess(decode(ShadowedObject, { a: 'x' }))).toBe(false)
  })
})

describe('binary-file-def (#356)', () => {
  it('checks a binary string against the File class, not a $defs entry named File', () => {
    const file = new globalThis.File(['x'], 'x.txt')
    expect(Result.isSuccess(Schema.decodeUnknownResult(BinaryFileUpload)({ blob: file, meta: { name: 'x' } }))).toBe(true)
    expect(Result.isSuccess(Schema.decodeUnknownResult(BinaryFileUpload)({ blob: { name: 'x' } }))).toBe(false)
  })
})

describe('combinator-beside (#321)', () => {
  const passes = (value: unknown) => Result.isSuccess(Schema.decodeUnknownResult(Beside)(value))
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

  const message = (value: unknown) => {
    const result = Schema.decodeUnknownResult(Beside)(value)
    return Result.isFailure(result) ? result.failure.message : undefined
  }
  it('keeps the keys the node names in the decoded value', () => {
    expect(Schema.decodeUnknownSync(Beside)({ closed: { a: 'x', b: 'y' } })).toStrictEqual({
      closed: { a: 'x', b: 'y' },
    })
  })

  it.each([
    [{ either: true }, 'a string or a number\n  at ["either"]'],
    [{ any: 1 }, 'a string or a boolean\n  at ["any"]'],
  ])('%j reports x-error-message beside the combinator', (value, expected) => {
    expect(message(value)).toStrictEqual(expected)
  })
})

describe('allof-shadowed-key (#378)', () => {
  const passes = (value: unknown) => Result.isSuccess(Schema.decodeUnknownResult(Shadowed)(value))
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
  it('keeps the keys written beside the union in the decoded value', () => {
    expect(Schema.decodeUnknownSync(Unevaluated)({ beside: { a: 'x', b: 'y' } })).toStrictEqual({
      beside: { a: 'x', b: 'y' },
    })
  })

  const passes = (value: unknown) => Result.isSuccess(Schema.decodeUnknownResult(Unevaluated)(value))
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
  const passes = (value: unknown) => Result.isSuccess(Schema.decodeUnknownResult(UnionKeys)(value))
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
  it('fills the inner default when the property is given', () => {
    expect(Schema.decodeUnknownSync(InnerDefault)({ p: {} })).toStrictEqual({ p: { c: 'd' } })
  })

  const passes = (value: unknown) => Result.isSuccess(Schema.decodeUnknownResult(InnerDefault)(value))
  it.each([{}, { p: {} }, { p: { b: 'x' } }])('accepts %j', (value) => {
    expect(passes(value)).toBe(true)
  })

  it('rejects a mistyped key', () => {
    expect(passes({ p: { b: 1 } })).toBe(false)
  })
})

describe('pattern-engines: a pattern written for another engine (#213)', () => {
  it.each([
    ['action', 'PAY', true],
    ['action', 'refund', false],
    ['text', 'a\nb', true],
    ['text', 'a--b', false],
    ['lines', 'x\nEND', true],
    ['lines', 'ending', false],
    ['mime', 'text/text', true],
    ['mime', 'text/html', false],
    ['name', 'Zoé', true],
    ['name', 'a1', false],
    ['script', 'é', true],
    ['script', 'я', false],
    ['printable', 'a ~', true],
    ['printable', 'a\tb', false],
    ['token', 'a_1-', true],
    ['token', 'a b', false],
    ['symbols', '+-', true],
    ['symbols', '+a', false],
  ])('%s: %j is accepted: %s', (key, value, accepted) => {
    expect(Result.isSuccess(Schema.decodeUnknownResult(PatternEngines)({ [key]: value }))).toBe(accepted)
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
    expect(Result.isSuccess(Schema.decodeUnknownResult(RefSiblings)({ [key]: value }))).toBe(accepted)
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
    expect(Result.isSuccess(Schema.decodeUnknownResult(Untyped)({ [key]: value }))).toBe(accepted)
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
    expect(Result.isSuccess(Schema.decodeUnknownResult(Tuples)({ [key]: value }))).toBe(accepted)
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
    expect(Result.isSuccess(Schema.decodeUnknownResult(Lists)({ [key]: value }))).toBe(accepted)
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
    expect(Result.isSuccess(Schema.decodeUnknownResult(AllOfSiblings)({ [key]: value }))).toBe(accepted)
  })

  it('accepts an object that leaves every property out', () => {
    expect(Result.isSuccess(Schema.decodeUnknownResult(AllOfSiblings)({}))).toBe(true)
  })
})

describe('keywords-beside-combinator: every keyword beside a combinator holds (#740)', () => {
  it.each([{}, { nickname: 'abc' }, { code: 'abc' }, { code: null }, { count: 3 }, { list: ['a', 'b'] }, { list: null }, { unit: 'a' }, { kind: 'a' }, { owner: 1 }, { owner: [1, 2] }])('accepts %j', (value) => {
    expect(Schema.decodeUnknownResult(KeywordsBesideCombinator)(value)._tag === 'Success').toBe(true)
  })

  it.each([{ nickname: 'abcd' }, { code: 'x' }, { count: 9 }, { list: ['a'] }, { list: [1, 2] }, { unit: 'x' }, { kind: 'x' }, { owner: [1] }])('rejects %j', (value) => {
    expect(Schema.decodeUnknownResult(KeywordsBesideCombinator)(value)._tag === 'Success').toBe(false)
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
    expect(Result.isSuccess(decode(UnionBesideType, { [key]: value }))).toBe(accepted)
  })

  it.each(['ab', 42])('code: %j reports the message the node gives', (code) => {
    const result = decode(UnionBesideType, { code })
    expect(Result.isFailure(result) ? result.failure.message : 'ok').toBe('a code\n  at ["code"]')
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
    expect(Result.isSuccess(Schema.decodeUnknownResult(Conditional)({ [key]: value }))).toBe(accepted)
  })
})

describe('object-default-keys: an object default keeps the keys of every part (#763)', () => {
  it.each([{}, { paging: { page: 1, cursor: 'a' } }, { all: { page: 1, limit: 2 } }, { members: { page: 1, limit: 2 } }])('accepts %j', (value) => {
    expect(Schema.decodeUnknownResult(ObjectDefaultKeys)(value)._tag === 'Success').toBe(true)
  })

  it.each([{ paging: { page: 1 } }, { paging: { limit: 1 } }, { all: { page: 1 } }, { members: { limit: 1 } }])('rejects %j', (value) => {
    expect(Schema.decodeUnknownResult(ObjectDefaultKeys)(value)._tag === 'Success').toBe(false)
  })
})

describe('bigint-number-type: an integer-or-number default is a number (#401)', () => {
  it('fills in a number where the schema reads a number, and a bigint where it reads one', () => {
    expect(Schema.decodeUnknownSync(BigintNumberCounter)({})).toStrictEqual({ mixed: 5, text: 7, big: 5n })
  })
})

describe('allof-int64-integer: a plain integer member beside a 64-bit one reads the same bigint (#402)', () => {
  const read = ((input: unknown) => { const r = Schema.decodeUnknownResult(Amounts)(input); return Result.isSuccess(r) ? r.success : null })

  it.each([
    [{}, { inline: 3n }],
    [{ inline: 5 }, { inline: 5n }],
    [{ inline: -1 }, null],
    [{ inline: 1.5 }, null],
    [{ inline: 1, ref: 5 }, { inline: 1n, ref: 5n }],
    [{ inline: 1, ref: -1 }, null],
    [{ inline: 1, ref: 'x' }, null],
    [{ inline: 1, plain: -7 }, { inline: 1n, plain: -7n }],
  ])('reads %j', (input, expected) => {
    expect(read(input)).toStrictEqual(expected)
  })
})

describe('allof-member-default: a default in an allOf member of its own (#438)', () => {
  const decode = Schema.decodeUnknownSync(AllOfMemberDefault)

  it('fills a missing property with the default read against the node', () => {
    expect(decode({})).toStrictEqual({ retries: 3, label: 'none' })
  })

  it('leaves a property whose default the node refuses optional', () => {
    expect(decode({ mode: 'strict' })).toStrictEqual({ retries: 3, mode: 'strict', label: 'none' })
    expect(Result.isSuccess(Schema.decodeUnknownResult(AllOfMemberDefault)({ mode: 'fast' }))).toBe(
      false,
    )
  })
})

describe('int64-array-default: bigint literals inside an array or object default (#400)', () => {
  it('fills the default as bigints', () => {
    expect(Schema.decodeUnknownSync(Int64ArrayDefault)({})).toStrictEqual({
      ids: [4n, 5n],
      nullable: [7n],
      rows: [{ id: 1n }],
      wide: [8n, 9n],
      row: { id: 2n, name: 'x' },
    })
  })
})

describe('int64-digit-default: a 64-bit default written as digits keeps them (#312)', () => {
  it('fills in the exact bigint, and leaves out a default past the int64 range', () => {
    expect(Schema.decodeUnknownSync(DigitDefaults)({})).toStrictEqual({
      max: 9223372036854775807n,
      ids: [9223372036854775807n, 1n],
      // #403: padded, signed and integral-fraction text is read for its digits, and a
      // value outside the format's range is left out however it is written.
      padded: 9223372036854775807n,
      signed: 18446744073709551615n,
      whole: 7n,
    })
  })
})

describe('ref-array-items: an array beside a $ref applies with the reference (#432)', () => {
  it.each([
    [{ ids: [1, 2] }, true],
    [{ ids: [0] }, false],
    [{ ids: [1, 2, 3, 4] }, false],
    [{ ids: 'x' }, false],
  ])('%j is accepted: %s', (input, accepted) => {
    expect(Result.isSuccess(Schema.decodeUnknownResult(Batch)(input))).toBe(accepted)
  })

  it('fills a missing property with the node\'s own default', () => {
    expect(Schema.decodeUnknownSync(Batch)({})).toStrictEqual({ ids: [1] })
  })
})

describe('wire-default-reader: a default beside a $ref, an allOf or an array (#427)', () => {
  const decode = Schema.decodeUnknownSync(WireDefaultReader)

  it('fills a missing parameter with the default its reader takes', () => {
    expect(decode({})).toStrictEqual({ count: 1, limit: 10, page: 1, ids: [1, 2] })
  })

  it('reads the text where the reader reads text, and the value where it takes it', () => {
    expect(decode({ count: 2, limit: 20, page: '2', ids: ['3'] })).toStrictEqual({
      count: 2,
      limit: 20,
      page: 2,
      ids: [3],
    })
  })
})

describe('wire-union-bigint-default: a default for a 64-bit union member (#424)', () => {
  const read = Schema.decodeUnknownSync(WireUnionBigintDefault)

  it('fills a missing parameter with the bigint the member gives', () => {
    expect(read({})).toStrictEqual({ rank: 1n, level: 1n, size: 5n })
  })

  it('still reads the wire text in member order', () => {
    expect(read({ rank: '1', level: '1', size: '5' })).toStrictEqual({
      rank: '1',
      level: 1n,
      size: '5',
    })
  })
})

describe('string-length-code-points: minLength / maxLength count characters, not UTF-16 units (#296, #588)', () => {
  it.each([{ max: '😀' }, { min: '😀a' }, { nonEmpty: '😀' }, { empty: '' }, { exact: '😀😀' }, { messages: '😀😀😀' }, { member: '😀' }])('accepts %j', (value) => {
    expect(Schema.decodeUnknownResult(CodePointLengths)(value)._tag === 'Success').toBe(true)
  })

  it.each([{ max: 'ab' }, { max: '😀😀' }, { min: '😀' }, { nonEmpty: '' }, { empty: 'a' }, { exact: '😀' }, { exact: 'abc' }, { messages: '😀' }, { messages: 'abcd' }, { member: 'ab' }])('rejects %j', (value) => {
    expect(Schema.decodeUnknownResult(CodePointLengths)(value)._tag === 'Success').toBe(false)
  })
})

describe('not-keywords: a not is refused only by a value its whole schema takes (#591)', () => {
  it.each([{ short: 'ab' }, { short: 5 }, { name: 'x' }, { small: -1 }, { small: 'x' }])('accepts %j', (value) => {
    expect(Schema.decodeUnknownResult(NotKeywords)(value)._tag === 'Success').toBe(true)
  })

  it.each([{ short: 'a' }, { short: '' }, { name: 'root' }, { small: 0 }, { small: 3 }])('rejects %j', (value) => {
    expect(Schema.decodeUnknownResult(NotKeywords)(value)._tag === 'Success').toBe(false)
  })
})

describe('conditional-scalar: if / then / else hold on a string, a number and an array (#592)', () => {
  it.each([{ code: 'x' }, { code: 'ab' }, { level: 10 }, { level: 2 }, { tags: [1] }, { tags: [1, 2] }])('accepts %j', (value) => {
    expect(Schema.decodeUnknownResult(ScalarConditionals)(value)._tag === 'Success').toBe(true)
  })

  it.each([{ code: 'a' }, { code: '' }, { level: 11 }, { level: 4 }, { tags: [] }])('rejects %j', (value) => {
    expect(Schema.decodeUnknownResult(ScalarConditionals)(value)._tag === 'Success').toBe(false)
  })
})

describe('conditional-untyped: if / then / else hold for a value of any type (#723)', () => {
  it.each([{}, { amount: '12' }, { amount: 0 }, { size: 'xl' }, { size: 1 }, { note: 'ab' }, { note: 1 }, { note: null }, { contact: 'a' }, { contact: { phone: '110' } }])('accepts %j', (value) => {
    expect(Schema.decodeUnknownResult(UntypedConditionals)(value)._tag === 'Success').toBe(true)
  })

  it.each([{ amount: 'a' }, { amount: '' }, { amount: -1 }, { amount: true }, { size: 20 }, { size: 'm' }, { note: 'a' }, { contact: {} }, { contact: { phone: '1' } }, { contact: 1 }])('rejects %j', (value) => {
    expect(Schema.decodeUnknownResult(UntypedConditionals)(value)._tag === 'Success').toBe(false)
  })

  const message = (value: unknown) => {
    const result = decode(UntypedConditionals, value)
    return Result.isFailure(result) ? result.failure.message : 'ok'
  }

  it.each<[unknown, string]>([
    [{ amount: 'a' }, 'digits only\n  at ["amount"]'],
    [{ amount: -1 }, 'not below zero\n  at ["amount"]'],
  ])('%j reports %j', (value, expected) => {
    expect(message(value)).toBe(expected)
  })
})

describe('not-beside-combinator: a not holds with the combinator beside it (#723)', () => {
  it.each([{}, { code: 'admin' }, { code: 1 }, { name: 'ab' }, { pet: { meow: 'm' } }, { pet: { bark: 'b', age: 1 } }, { id: 1 }, { id: true }])('accepts %j', (value) => {
    expect(Schema.decodeUnknownResult(Exclusions)(value)._tag === 'Success').toBe(true)
  })

  it.each([{ code: 'root' }, { code: true }, { name: 'xy' }, { name: 'a' }, { pet: { meow: 'm', moo: 1 } }, { pet: {} }, { id: 0 }, { id: false }, { id: 'a' }])('rejects %j', (value) => {
    expect(Schema.decodeUnknownResult(Exclusions)(value)._tag === 'Success').toBe(false)
  })

  const message = (value: unknown) => {
    const result = decode(Exclusions, value)
    return Result.isFailure(result) ? result.failure.message : 'ok'
  }

  it.each<[unknown, string]>([
    [{ pet: { meow: 'm', moo: 1 } }, 'a cow is no pet\n  at ["pet"]'],
  ])('%j reports %j', (value, expected) => {
    expect(message(value)).toBe(expected)
  })
})

describe('wire-checks: a keyword that holds a schema checks the value read from the text (#724)', () => {
  it.each([{}, {page: '3'}, {size: '9'}, {size: '15'}, {tags: ['x', 'y']}, {ids: ['1', '7']}, {limit: '1'}, {limit: 'true'}, {from: '1', to: '7'}, {to: '1'}])('accepts %j', (value) => {
    expect(Schema.decodeUnknownResult(WireChecks)(value)._tag === 'Success').toBe(true)
  })

  it.each([{page: '1'}, {page: 'x'}, {size: '11'}, {tags: ['x']}, {ids: ['1', '2']}, {limit: '0'}, {from: '1', to: '1'}])('rejects %j', (value) => {
    expect(Schema.decodeUnknownResult(WireChecks)(value)._tag === 'Success').toBe(false)
  })
})

describe('not-only-ref: a not that is only a $ref refuses what the definition takes (#725)', () => {
  it.each([{}, { name: 'abc' }, { level: 'abc' }, { size: 3 }, { size: 'a' }, { owner: { nick: 'abc' } }, { owner: { nick: null } }])('accepts %j', (value) => {
    expect(Schema.decodeUnknownResult(NotOnlyRef)(value)._tag === 'Success').toBe(true)
  })

  it.each([{ name: 'ab' }, { level: 'a' }, { size: 2 }, { owner: { nick: 'ab' } }])('rejects %j', (value) => {
    expect(Schema.decodeUnknownResult(NotOnlyRef)(value)._tag === 'Success').toBe(false)
  })
})

describe('false-schema: a property or definition whose schema is false takes no value (#649)', () => {
  it.each([{ name: 'A' }])('accepts %j', (value) => {
    expect(Schema.decodeUnknownResult(FalseSchema)(value)._tag === 'Success').toBe(true)
  })

  it.each([{ name: 'A', legacyId: 42 }, { name: 'A', legacyId: null }, { name: 'A', coupon: 'SAVE' }, {}, { name: 'A', extra: 1 }])('rejects %j', (value) => {
    expect(Schema.decodeUnknownResult(FalseSchema)(value)._tag === 'Success').toBe(false)
  })
})

describe('not-beside-keywords: the keywords beside a not hold without a type (#653)', () => {
  it.each([{ contact: { name: 'A' } }, { method: { name: 'A' } }, { method: { name: 'A', email: 'e' } }, { code: 'abc' }, { code: 1 }])('accepts %j', (value) => {
    expect(Schema.decodeUnknownResult(Contacts)(value)._tag === 'Success').toBe(true)
  })

  it.each([{ contact: {} }, { contact: { name: 1 } }, { contact: null }, { method: { email: 'e' } }, { method: { name: 'A', email: 'e', phone: 'p' } }, { code: 'a' }, { code: 'ab' }])('rejects %j', (value) => {
    expect(Schema.decodeUnknownResult(Contacts)(value)._tag === 'Success').toBe(false)
  })
})

describe('ref-in-not: a not that holds a $ref is checked, beside null, an enum and a brand too (#721)', () => {
  it.each([{}, { owner: { team: 'ops' } }, { owner: 'core' }, { reviewer: null }, { reviewer: {} }, { title: "it's open" }, { title: 'closed' }, { labels: [] }, { labels: ['abc', 'a'] }])('accepts %j', (value) => {
    expect(Schema.decodeUnknownResult(RefInNot)(value)._tag === 'Success').toBe(true)
  })

  it.each([{ owner: { team: 'core' } }, { reviewer: { team: 'docs' } }, { title: 'ab' }, { title: 'open' }, { labels: ['a', 'ab'] }])('rejects %j', (value) => {
    expect(Schema.decodeUnknownResult(RefInNot)(value)._tag === 'Success').toBe(false)
  })
})

describe('ref-in-conditional: an if that is a $ref is checked, beside null and an enum too (#721)', () => {
  it.each([{}, { code: null }, { code: 'x' }, { code: 'abc' }, { size: "child's" }, { size: 'xs' }, { size: 'large' }])('accepts %j', (value) => {
    expect(Schema.decodeUnknownResult(RefInConditional)(value)._tag === 'Success').toBe(true)
  })

  it.each([{ code: '' }, { code: 'a' }, { code: 'ab' }, { size: 's' }, { size: 'xl' }])('rejects %j', (value) => {
    expect(Schema.decodeUnknownResult(RefInConditional)(value)._tag === 'Success').toBe(false)
  })
})

describe('oneof-beside-anyof: a oneOf and an anyOf on one object both apply (#643)', () => {
  it.each([{ email: 'a', first: 'A' }, { phone: 'b', last: 'L' }, { email: 'a', first: 'A', last: 'L' }])('accepts %j', (value) => {
    expect(Schema.decodeUnknownResult(Contact)(value)._tag === 'Success').toBe(true)
  })

  // Only Zod's `z.xor` holds a value to one member of the oneOf, so a value with both keys is
  // not among the rejected rows here.

  it.each([{ email: 'a' }, { phone: 'b' }, { first: 'A' }, {}, { email: 1, first: 'A' }])('rejects %j', (value) => {
    expect(Schema.decodeUnknownResult(Contact)(value)._tag === 'Success').toBe(false)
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
    expect(Schema.decodeUnknownResult(UniqueBatch)(value)._tag === 'Success').toBe(true)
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
    expect(Schema.decodeUnknownResult(UniqueBatch)(value)._tag === 'Success').toBe(false)
  })

  it('compares the elements as they were sent, before a default fills them', () => {
    const value = { defaults: [{}, { qty: 1 }] }
    expect(Schema.decodeUnknownSync(UniqueBatch)(value)).toStrictEqual({ defaults: [{ qty: 1 }, { qty: 1 }] })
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
    expect(Schema.decodeUnknownResult(UnevaluatedOrder)(value)._tag === 'Success').toBe(true)
  })

  it.each([
    { lines: [{}] },
    { lines: [{ sku: 42 }] },
    { lines: [1] },
    { none: [1] },
    { closed: [1] },
    { tagged: ['a', true] },
    { tagged: [1] },
    { evaluated: [1] },
  ])('rejects %j', (value) => {
    expect(Schema.decodeUnknownResult(UnevaluatedOrder)(value)._tag === 'Success').toBe(false)
  })
})

describe('required-message: a missing key reports its x-required-message (#637)', () => {
  const issues = (value: unknown) => {
    const result = Schema.decodeUnknownResult(Survey, { errors: 'all' })(value)
    if (result._tag === 'Success') return 'ok'
    return SchemaIssue.makeFormatterStandardSchemaV1()(result.failure.issue).issues.map(
      (issue) => [issue.path, issue.message],
    )
  }

  it('reports each missing key with the message on it, its $ref or its allOf', () => {
    expect(issues({})).toStrictEqual([
      [['title'], 'Enter a title'],
      [['summary'], 'Enter a title'],
      [['body'], 'Enter a body'],
      [['note'], 'Missing key'],
    ])
  })

  it.each<[unknown, unknown]>([
    [{ summary: 'a', body: 'b', note: 'c' }, [[['title'], 'Enter a title']]],
    [{ title: 'a', body: 'b', note: 'c' }, [[['summary'], 'Enter a title']]],
    [{ title: 'a', summary: 'b', note: 'c' }, [[['body'], 'Enter a body']]],
    [{ title: 'a', summary: 'b', body: 'c' }, [[['note'], 'Missing key']]],
    [{ title: 'a', summary: 'b', body: 'c', note: 'd' }, 'ok'],
  ])('reports %j as %j', (value, expected) => {
    expect(issues(value)).toStrictEqual(expected)
  })
})

describe('wire-union-keywords: a keyword beside a union checks the value the union reads from the text (#845)', () => {
  it.each([{}, { count: '3' }, { count: '5' }, { rank: '2' }, { rank: 'true' }, { code: '123456' }, { code: 'abc' }, { level: '3' }, { level: 'high' }])('accepts %j', (value) => {
    expect(Schema.decodeUnknownResult(WireUnionKeywords)(value)._tag === 'Success').toBe(true)
  })

  it.each([{ count: '9' }, { count: '0' }, { rank: '6' }, { code: 'abcd' }, { level: '9' }])('rejects %j', (value) => {
    expect(Schema.decodeUnknownResult(WireUnionKeywords)(value)._tag === 'Success').toBe(false)
  })
})

describe('param-json-content-text: text that is not JSON is an issue, never the value checked (#872)', () => {
  it('reads the JSON text of a string', () => {
    expect(Schema.decodeUnknownSync(ParamJsonContentText)('"abc"')).toBe('abc')
  })

  it.each(['abc', '', '{', '123'])('rejects %j', (value) => {
    expect(Result.isSuccess(decode(ParamJsonContentText, value))).toBe(false)
  })
})

describe('param-json-content-defs: a definition reads the JSON value, not text (#876)', () => {
  it.each<[string, unknown]>([
    ['{"name":"abc"}', { name: 'abc' }],
    ['{"name":"123"}', { name: '123' }],
    ['{"count":5}', { count: 5 }],
  ])('reads %s', (text, expected) => {
    expect(Schema.decodeUnknownSync(ParamJsonContentDefs)(text)).toStrictEqual(expected)
  })

  it.each(['{"count":"5"}', '{"name":1}', 'abc'])('rejects %j', (value) => {
    expect(Result.isSuccess(decode(ParamJsonContentDefs, value))).toBe(false)
  })
})

describe('param-json-content-empty: an empty value stands for an absent one (#873)', () => {
  it('reads the JSON text', () => {
    expect(Schema.decodeUnknownSync(ParamJsonContentEmpty)('[1,2]')).toStrictEqual([1, 2])
  })

  it.each(['', 'abc', '["1"]'])('rejects %j', (value) => {
    expect(Result.isSuccess(decode(ParamJsonContentEmpty, value))).toBe(false)
  })
})

describe('param-json-content-property: a property read as JSON takes its value or its text (#873)', () => {
  it.each<[unknown, unknown]>([
    [{ filter: '{"q":"a"}' }, { filter: { q: 'a' } }],
    [{ filter: { q: 'a' } }, { filter: { q: 'a' } }],
  ])('reads %j', (value, expected) => {
    expect(Schema.decodeUnknownSync(ParamJsonContentProperty)(value)).toStrictEqual(expected)
  })

  it.each([{ filter: 'abc' }, { filter: '{"q":1}' }])('rejects %j', (value) => {
    expect(Result.isSuccess(decode(ParamJsonContentProperty, value))).toBe(false)
  })
})

describe('param-json-content-self: a schema read as JSON that refers to itself (#873 review)', () => {
  it('reads the JSON text', () => {
    expect(Schema.decodeUnknownSync(ParamJsonContentSelf)('{"label":"a","next":{"label":"b"}}')).toStrictEqual({ label: 'a', next: { label: 'b' } })
  })

  it.each(['abc', '{"next":{"label":1}}'])('rejects %j', (value) => {
    expect(Result.isSuccess(decode(ParamJsonContentSelf, value))).toBe(false)
  })
})

describe('param-json-content-cycle: a property read as JSON whose definition refers back to the root (#873 review)', () => {
  it('reads the JSON text', () => {
    expect(Schema.decodeUnknownSync(ParamJsonContentCycle)({ filter: '{"x":"a","back":{"q":"b"}}' })).toStrictEqual({ filter: { x: 'a', back: { q: 'b' } } })
  })

  it.each([{ filter: 'abc' }, { filter: '{"x":1}' }])('rejects %j', (value) => {
    expect(Result.isSuccess(decode(ParamJsonContentCycle, value))).toBe(false)
  })
})
