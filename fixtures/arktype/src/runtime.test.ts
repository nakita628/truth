import { type } from 'arktype'
import { describe, expect, it } from 'vite-plus/test'
import { BoundsSchema as LibraryErrors } from '../library-errors/output.ts'
import { ConditionalsSchema as ScalarConditionals } from '../conditional-scalar/output.ts'
import { LimitsSchema as UntypedConditionals } from '../conditional-untyped/output.ts'
import { ExclusionsSchema as Exclusions } from '../not-beside-combinator/output.ts'
import { NotsSchema as NotKeywords } from '../not-keywords/output.ts'
import { OrderSchema as FalseSchema } from '../false-schema/output.ts'
import { ContactsSchema as Contacts } from '../not-beside-keywords/output.ts'
import { TicketSchema as RefInNot } from '../ref-in-not/output.ts'
import { ParcelSchema as RefInConditional } from '../ref-in-conditional/output.ts'
import { ContactSchema as Contact } from '../oneof-beside-anyof/output.ts'
import { BatchSchema as UniqueBatch } from '../unique-items-equality/output.ts'
import { OrderSchema as UnevaluatedOrder } from '../unevaluated-items-array/output.ts'
import { LengthsSchema as CodePointLengths } from '../string-length-code-points/output.ts'
import { OrderSchema as RootNameCollision } from '../root-name-collision/output.ts'
import { EnvelopeSchema as RootNameDistinct } from '../root-name-distinct/output.ts'
import { NodeSchema as RootNameCollisionCyclic } from '../root-name-collision-cyclic/output.ts'
import { NodeSchema as RootRefInDefinition } from '../root-ref-in-definition/output.ts'
import { DocumentSchema as ScopeUnionLarge } from '../scope-union-large/output.ts'
import { RequestSchema as DefaultInUnion } from '../default-in-union/output.ts'
import { RankedSchema as EnumInt64MixedBody } from '../enum-int64-mixed-body/output.ts'
import { SettingSchema as CompositeValues } from '../composite-values/output.ts'
import { AnimalSchema as RootReadByDefinition } from '../root-read-by-definition/output.ts'
import { RegistrySchema as DefinitionNamedSchema } from '../definition-named-schema/output.ts'
import { AccountHolderSchema as DefinitionNames } from '../definition-names/output.ts'
import { OwnerSchema as EscapedRefNames } from '../ref-escaped-names/output.ts'
import { LabelSchema as StringLiterals } from '../string-literals/output.ts'
import { MessagesSchema as NullableAndTupleMessages } from '../nullable-and-tuple-messages/output.ts'
import { FallbacksSchema as MessageFallbacks } from '../message-fallbacks/output.ts'
import { KeysSchema as UntypedKeywordMessages } from '../untyped-keyword-messages/output.ts'
import { UserSchema as DefsUser } from '../$defs/output.ts'
import { ConfigSchema as AdditionalConfig } from '../additional-properties/output.ts'
import { UploadSchema as BinaryFileUpload } from '../binary-file-def/output.ts'
import { UploadSchema as BinaryTextKeywordsUpload } from '../binary-text-keywords/output.ts'
import { ClosedSchema as ClosedObjectMessages } from '../closed-object-messages/output.ts'
import { BSchema as ScopeWrappers } from '../scope-wrappers/output.ts'
import { BothSchema as Both } from '../allof-morph-objects/output.ts'
import { BoundedSchema as Bounded } from '../allof-keyword/output.ts'
import { MessagedSchema as Messaged } from '../allof-keyword-messages/output.ts'
import { AmountSchema as Amount } from '../not-int64/output.ts'
import { HeadersSchema as Headers } from '../param-header-array/output.ts'
import { ChoiceSchema as EnumBesideKeywords } from '../enum-beside-keywords/output.ts'
import { RequestSchema as ObjectErrorMessage } from '../object-error-message/output.ts'
import { MetadataSchema as Metadata } from '../pattern-hex/output.ts'
import { CombinedSchema as AllofCombined } from '../allof/output.ts'
import { CommandSchema as ConstMember } from '../const-member/output.ts'
import { MergedSchema as AllofMessageMerged } from '../allof-message/output.ts'
import { StringOrNumberSchema as AnyofStringOrNumber } from '../anyof/output.ts'
import { BrandedTypesSchema as BrandedTypes } from '../brand/output.ts'
import { ASchema as CircularA } from '../circular/output.ts'
import { AccountSchema as NotOnlyRef } from '../not-only-ref/output.ts'
import { IntListSchema as IntList } from '../contains-min-max/output.ts'
import { ImageBagSchema as ImageBag } from '../content-encoding-base64/output.ts'
import { StyleBagSchema as StyleBag } from '../content-schema-json/output.ts'
import { UserSchema as DeepUser } from '../deep-nested-validation/output.ts'
import { ASchema as DefinitionsA } from '../definitions/output.ts'
import { BatchSchema as ListBesideObjectKeywords } from '../list-beside-object-keywords/output.ts'
import { RequestSchema as TupleItemsMessage } from '../tuple-items-message/output.ts'
import { RequestSchema as RequiredUndeclaredKey } from '../required-undeclared-key/output.ts'
import { DependentRequiredSchema as DependentRequired } from '../dependent-schemas/output.ts'
import { AnimalSchema as Animal } from '../discriminated-union/output.ts'
import { ColorSchema as Color } from '../enum-japanese/output.ts'
import { UserSchema as ErrUser } from '../error-messages/output.ts'
import { CodeSchema as LengthMessageCode } from '../length-message/output.ts'
import { AddressSchema as Address } from '../if-then-else/output.ts'
import { PatternSchema as PatternUnicodeFlag } from '../pattern-unicode-flag/output.ts'
import { UserSchema as MetaUser } from '../meta/output.ts'
import { OrderSchema as NestedOrder } from '../nested/output.ts'
import { NotStringSchema as NotString } from '../not/output.ts'
import { BatchSchema as NotAnyValue } from '../not-any-value/output.ts'
import { MaybeStringSchema as MaybeString } from '../nullable-default/output.ts'
import { Schema as NullableLongEnum } from '../nullable-long-enum/output.ts'
import { ShapeSchema as OneofShape } from '../oneof/output.ts'
import { PatternBagSchema as PatternBag } from '../pattern-properties/output.ts'
import { OrderSchema as Int64InnerChecks } from '../int64-inner-checks/output.ts'
import { FilterSchema as WireAllOfConditions } from '../wire-all-of-conditions/output.ts'
import { SearchSchema as WireAllOfRoot } from '../wire-all-of-root/output.ts'
import { BatchSchema as Int64RefChecks } from '../int64-ref-checks/output.ts'
import { TupleSchema as Tuple } from '../prefix-items-unevaluated/output.ts'
import { ConfigSchema as ReadonlyConfig } from '../readonly/output.ts'
import { OrganizationSchema as ScopeMetadataOrganization } from '../scope-metadata/output.ts'
import { PatternsSchema as PatternEngines } from '../pattern-engines/output.ts'
import { TreeSchema as ReadonlyTree } from '../readonly-recursive/output.ts'
import { TuplesSchema as Tuples } from '../prefix-items-shape/output.ts'
import { BesideSchema as AllOfSiblings } from '../allof-siblings/output.ts'
import { BesideSchema as UnionBesideType } from '../union-beside-type/output.ts'
import { ConditionalSchema as Conditional } from '../conditional-beside/output.ts'
import { GlyphSchema as PatternCodePoints } from '../pattern-code-points/output.ts'
import { AmountsSchema as Amounts } from '../allof-int64-integer/output.ts'
import { RequestSchema as Int64BesideCombinator } from '../int64-beside-combinator/output.ts'
import { OrderSchema as DecodedChecksOrder } from '../allof-decoded-checks/output.ts'
import { QuerySchema as WireScopeChecks } from '../wire-scope-checks/output.ts'
import { QuerySchema as WireChecks } from '../wire-checks/output.ts'
import { QuerySchema as WireUnionKeywords } from '../wire-union-keywords/output.ts'
import { BatchSchema as Batch } from '../ref-array-items/output.ts'
import { RefSiblingsSchema as RefSiblings } from '../ref-siblings/output.ts'
import { QuerySchema as WireUnionRefMorph } from '../wire-union-ref-morph/output.ts'
import { RowSchema as PrefixItemsContains } from '../prefix-items-contains/output.ts'
import { LookupSchema as ObjectTypeBesideUnion } from '../object-type-beside-union/output.ts'
import { UntypedSchema as Untyped } from '../untyped-keywords/output.ts'
import { TypedInheritedSchema as TypedInherited } from '../required-inherited-typed/output.ts'
import { Schema as SimpleSchema } from '../simple/output.ts'
import { SearchSchema as TypeList } from '../type-list/output.ts'
import { QuerySchema as WireQuery } from '../wire-query/output.ts'
import { RequestSchema as Int64RequiredMember } from '../int64-required-member/output.ts'
import { QuerySchema as WireEnumShadowed } from '../wire-enum-shadowed/output.ts'
import { QuerySchema as WireAllOfDefault } from '../wire-allof-default/output.ts'
import { QuerySchema as WireEnumInt64 } from '../wire-enum-int64/output.ts'
import { QuerySchema as WireConstUnion } from '../wire-const-union/output.ts'
import { QuerySchema as WireConstUnionMixed } from '../wire-const-union-mixed/output.ts'
import { QuerySchema as WireDefaultReader } from '../wire-default-reader/output.ts'
import { QuerySchema as WireConstUnionRefEnum } from '../wire-const-union-ref-enum/output.ts'
import { TagsSchema as WireScopeArrayTags } from '../wire-scope-array/output.ts'
import { QuerySchema as WireScopeUnionQuery } from '../wire-scope-union/output.ts'
import { QuerySchema as WireScopeNullableQuery } from '../wire-scope-nullable/output.ts'
import { QuerySchema as WireScopeEnumQuery } from '../wire-scope-enum/output.ts'
import { PairSchema as ItemsListPair } from '../items-list/output.ts'
import { FilterSchema as DiscriminatorOwnValuesFilter } from '../discriminator-own-values/output.ts'
import { NodeSchema as ScopeArraysNode } from '../scope-arrays/output.ts'
import { Schema as UnionOperandSchema } from '../union-operand/output.ts'
import { Schema as UnevaluatedBranchesSchema } from '../unevaluated-branches/output.ts'
import { ProfileSchema as KeywordsBesideCombinator } from '../keywords-beside-combinator/output.ts'
import { Schema as PropertyNamesEnumSchema } from '../property-names-enum/output.ts'
import { QuerySchema as WireNumberQuery } from '../wire-number/output.ts'
import { FormatsSchema as StringFormats } from '../string-formats/output.ts'
import { IdsSchema as ParamFormNoExplodeIds } from '../param-form-no-explode/output.ts'
import { FilterSchema as ParamDeepObjectFilter } from '../param-deep-object/output.ts'
import { RequestSchema as ObjectDefaultKeys } from '../object-default-keys/output.ts'
import { PayloadSchema as ParamJsonContentPayload } from '../param-json-content/output.ts'
import { FilterSchema as ParamJsonContentDefs } from '../param-json-content-defs/output.ts'
import { QuerySchema as ParamJsonContentText } from '../param-json-content-text/output.ts'
import { IdsSchema as ParamJsonContentEmpty } from '../param-json-content-empty/output.ts'
import { SearchSchema as ParamJsonContentProperty } from '../param-json-content-property/output.ts'
import { NodeSchema as ParamJsonContentSelf } from '../param-json-content-self/output.ts'
import { SearchSchema as ParamJsonContentCycle } from '../param-json-content-cycle/output.ts'
import { OrderSchema as SplitNestedOrder } from '../split-nested/output.ts'
import { PostSchema as WrappedDefinitions } from '../scope-wrapped-definitions/output.ts'
import { UserSchema as SplitRefsUser } from '../split-refs/output.ts'
import { UserSchema as TitleUser } from '../title/output.ts'
import { AccountSchema as Account } from '../write-only-password/output.ts'
import { ShadowedSchema as UnevaluatedShadowed } from '../unevaluated-shadowed/output.ts'
import { OwnKeysSchema as DependentOwnKeys } from '../dependent-own-keys/output.ts'
import { KeyChecksSchema as KeyChecks } from '../object-key-keywords/output.ts'
import { ClosedSchema as Closed } from '../additional-beside-allof/output.ts'
import { InheritedSchema as Inherited } from '../required-inherited-key/output.ts'
import { ProtoSchema as Proto } from '../proto-key/output.ts'
import { BoxSchema as ReadonlyScope } from '../readonly-scope/output.ts'
import { OptionalSchema as OptionalInherited } from '../optional-inherited-key/output.ts'
import { OpenSchema as OpenObjectKeys } from '../open-object-keys/output.ts'
import { FolderSchema as ReadonlyRootCycle } from '../readonly-root-cycle/output.ts'
import { Schema as SelfReference } from '../self-reference/output.ts'
import { KeysSchema as AllofUnicodeKeys } from '../allof-unicode-keys/output.ts'
import { SiblingsSchema as SiblingObjectKeys } from '../sibling-object-keys/output.ts'
import { BesideSchema as Beside } from '../combinator-beside/output.ts'
import { ShadowedSchema as Shadowed } from '../allof-shadowed-key/output.ts'
import { UnevaluatedSchema as Unevaluated } from '../unevaluated-union/output.ts'
import { UnionKeysSchema as UnionKeys } from '../unevaluated-union-keys/output.ts'
import { InnerDefaultSchema as InnerDefault } from '../allof-inner-default/output.ts'

import { BackrefSchema as AllofBackreferenceKeys } from '../allof-backreference-keys/output.ts'
import { TransformedSchema as SiblingTransformed } from '../sibling-object-transform/output.ts'
import { StepsSchema as MultipleOfFraction } from '../multiple-of-fraction/output.ts'
import { GuardedSchema as ObjectGuardCombinator } from '../object-guard-combinator/output.ts'
import { ObjectSchema as ShadowedObject } from '../shadowed-globals/output.ts'

const issues = (result: unknown) => {
  if (!(result instanceof type.errors)) {
    throw new Error('expected ArkErrors')
  }
  return [...result].map((e) => ({ path: [...e.path], code: e.code, message: e.message }))
}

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
    expect(!(RootRefInDefinition(value) instanceof type.errors)).toBe(expected)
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
      const result = schema(value)
      expect(result instanceof type.errors ? null : result).toStrictEqual(expected)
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
    expect(!(RootNameCollisionCyclic(value) instanceof type.errors)).toBe(expected)
  })
})

describe('scope-union-large: a cyclic union of 32 members type-checks and reads each member (#207)', () => {
  const summary = (value: unknown) => {
    const result = ScopeUnionLarge(value)
    return result instanceof type.errors ? result.summary : 'ok'
  }
  const node = (kind: string, rest: object = {}) => ({ id: 'a', name: 'n', type: kind, ...rest })

  it('reads the first, a middle and the last member', () => {
    expect(summary({ root: node('KIND_01', { field01: 1 }) })).toBe('ok')
    expect(summary({ root: node('KIND_16', { field16: 1 }) })).toBe('ok')
    expect(summary({ root: node('KIND_31', { field31: 1 }) })).toBe('ok')
  })

  it('reads a member that holds the union again', () => {
    const root = node('KIND_00', { children: [node('KIND_31'), node('KIND_03', { children: [] })] })
    expect(ScopeUnionLarge(root.children.length === 2 ? { root } : {})).toStrictEqual({ root })
  })

  it('checks a member against its own keywords', () => {
    expect(summary({ root: node('KIND_31', { field31: 'x' }) })).toBe(
      'root.field31 must be a number (was a string)',
    )
    expect(summary({ root: node('KIND_00') })).toBe('root.children must be an array (was missing)')
  })

  it('checks what a member holds the union to, in every member (#559)', () => {
    // ArkType 2.2.10 skips this check in every member after the first when it comes to the
    // cycle through a member, so the union is written ahead of its members.
    for (const kind of ['KIND_00', 'KIND_03', 'KIND_30']) {
      expect(summary({ root: node(kind, { children: [node('KIND_31', { field31: 'x' })] }) })).toBe(
        'root.children[0].field31 must be a number (was a string)',
      )
      expect(summary({ root: node(kind, { children: [node('KIND_03')] }) })).toBe(
        'root.children[0].children must be an array (was missing)',
      )
      expect(summary({ root: node(kind, { children: [5] }) })).not.toBe('ok')
      expect(summary({ root: node(kind, { children: [node('NOPE')] }) })).not.toBe('ok')
    }
  })

  it('infers the union of the members', () => {
    const read = ScopeUnionLarge.assert({ root: node('KIND_01') })
    const kind: 'KIND_00' | 'KIND_01' | 'KIND_31' | (string & {}) = read.root.type
    // @ts-expect-error `NOPE` is no member's discriminator value
    const none: typeof read.root.type = 'NOPE'
    expect([kind, none]).toStrictEqual(['KIND_01', 'NOPE'])
  })
})

describe('default-in-union: a default is left out, so a union of its objects still builds (#414)', () => {
  // ArkType fills a default with a morph, and refuses a union of a morph with a member whose
  // input overlaps where the type is defined: with the defaults written, this module would
  // not load.
  it('reads a member of the union', () => {
    expect(DefaultInUnion({ shape: { radius: 3 } })).toStrictEqual({ shape: { radius: 3 } })
    expect(DefaultInUnion({ shape: { side: 4 } })).toStrictEqual({ shape: { side: 4 } })
  })

  it('leaves a missing key missing', () => {
    expect(DefaultInUnion({ shape: {} })).toStrictEqual({ shape: {} })
    expect(DefaultInUnion({})).toStrictEqual({})
  })
})

describe('enum-int64-mixed-body: a JSON value is read into a mixed 64-bit enum (#418)', () => {
  const read = (value: unknown) => {
    const result = EnumInt64MixedBody(value)
    return result instanceof type.errors ? null : result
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

describe('nullable-and-tuple-messages: a message reaches the value it is written for (#360, #366)', () => {
  const summary = (value: unknown) => {
    const result = NullableAndTupleMessages(value)
    return result instanceof type.errors ? result.summary : 'ok'
  }

  it.each<[unknown, string]>([
    // A nullable node reports its message for a value of the wrong kind.
    [{ list: 5 }, 'list must be a list (was a number)'],
    [{ list: null }, 'ok'],
    [{ list: [1] }, 'list[0] must be a string (was a number)'],
    [{ list: ['a', 'b'] }, 'list must be few (was ["a","b"])'],
    [{ shape: 5 }, 'shape must be a shape (was a number)'],
    [{ shape: null }, 'ok'],
    [{ shape: { a: 1 } }, 'shape.a must be a string (was a number)'],
    [{ text: 5 }, 'text must be text (was a number)'],
    [{ text: null }, 'ok'],
    // A closed tuple reports its unevaluatedItems message for its length only.
    [{ pair: ['a', 'b'] }, 'pair must be no extras (was 2)'],
    [{ pair: 5 }, 'pair must be a pair (was number)'],
    [{ pair: [1] }, 'pair[0] must be a string (was a number)'],
    [{ pair: ['a'] }, 'ok'],
    [{ plainPair: ['a', 'b'] }, 'plainPair must be no extras (was 2)'],
    [{ plainPair: 5 }, 'plainPair must be an array (was number)'],
  ])('reads %j', (value, expected) => {
    expect(summary(value)).toBe(expected)
  })
})

describe('message-fallbacks: an empty message is none, and a keyword with none reports the node\'s (#358)', () => {
  const message = (value: unknown) => {
    const result = MessageFallbacks(value)
    return result instanceof type.errors ? result[0]?.message : 'ok'
  }

  it.each<[unknown, string]>([
    [{ tags: [] }, 'tags must be bad tags (was [])'],
    [{ tags: ['a', 'a'] }, 'tags must be bad tags (was ["a","a"])'],
    [{ tags: ['a', 'b', 'c'] }, 'tags must be too many tags (was ["a","b","c"])'],
    [{ name: 'a' }, 'name must be bad name (was "a")'],
  ])('reports %j', (value, expected) => {
    expect(message(value)).toBe(expected)
  })

  it('reports the validator\'s own text where every message is empty', () => {
    expect(message({ code: 'a' })).toBe('code must be at least length 2 (was 1)')
  })

  it('takes a value that meets them', () => {
    expect(message({ tags: ['a', 'b'], name: 'ab', code: 'ab' })).toBe('ok')
  })
})

describe('untyped-keyword-messages', () => {
  const message = (value: unknown) => {
    const out = UntypedKeywordMessages(value)
    return out instanceof type.errors ? out.summary : 'ok'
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

describe('simple', () => {
  it('valid', () => {
    const result = SimpleSchema({ name: 'taro' })
    expect(result).toStrictEqual({ name: 'taro' })
  })

  it('invalid: missing required', () => {
    const result = SimpleSchema({ age: 1 })
    expect(issues(result)).toStrictEqual([
      { path: ['name'], code: 'required', message: 'name must be a string (was missing)' },
    ])
  })

  it('invalid: wrong type', () => {
    const result = SimpleSchema({ name: 1 })
    expect(issues(result)).toStrictEqual([
      { path: ['name'], code: 'domain', message: 'name must be a string (was a number)' },
    ])
  })
})

describe('title', () => {
  it('valid', () => {
    const result = TitleUser({ name: 'taro', email: 'a@b.com' })
    expect(result).toStrictEqual({ name: 'taro', email: 'a@b.com' })
  })

  it('invalid: bad email', () => {
    const result = TitleUser({ name: 'a', email: 'not-email' })
    expect(issues(result)).toStrictEqual([
      {
        path: ['email'],
        code: 'pattern',
        message: 'email must be an email address (was "not-email")',
      },
    ])
  })
})

describe('error-messages', () => {
  it('valid', () => {
    const result = ErrUser({ name: 'taro', age: 30, tags: ['a'] })
    expect(result).toStrictEqual({ name: 'taro', age: 30, tags: ['a'] })
  })

  it('invalid: empty/negative', () => {
    const result = ErrUser({ name: '', age: -1, tags: [] })
    expect(issues(result)).toStrictEqual([
      { path: ['age'], code: 'predicate', message: 'age must be Age must be positive (was -1)' },
      {
        path: ['name'],
        code: 'predicate',
        message: 'name must be Only alphabetic characters (was "")',
      },
      { path: ['tags'], code: 'predicate', message: 'tags must be Need at least one tag (was [])' },
    ])
  })

  it('invalid: out-of-bounds', () => {
    const result = ErrUser({ name: '123', age: 200, tags: ['a', 'b', 'c', 'd', 'e', 'f'] })
    expect(issues(result)).toStrictEqual([
      { path: ['age'], code: 'predicate', message: 'age must be Age too large (was 200)' },
      {
        path: ['name'],
        code: 'predicate',
        message: 'name must be Only alphabetic characters (was "123")',
      },
      {
        path: ['tags'],
        code: 'predicate',
        message: 'tags must be Too many tags (was ["a","b","c","d","e","f"])',
      },
    ])
  })
})

describe('allof', () => {
  it('valid', () => {
    const result = AllofCombined({ name: 'x', age: 1 })
    expect(result).toStrictEqual({ name: 'x', age: 1 })
  })

  it('invalid: missing one branch', () => {
    const result = AllofCombined({ name: 'x' })
    expect(issues(result)).toStrictEqual([
      { path: ['age'], code: 'required', message: 'age must be a number (was missing)' },
    ])
  })
})

describe('allof-keyword', () => {
  it('keeps a minimum folded onto the integer', () => {
    expect(Bounded(5)).toBe(5)
    expect(Bounded(3)).toBeInstanceOf(type.errors)
    expect(Bounded(5.5)).toBeInstanceOf(type.errors)
  })
})

describe('pattern, bigint not and header arrays', () => {
  it('treats a braced hex escape as a unicode range', () => {
    expect(Metadata('あ')).toBe('あ')
  })

  it('rejects the bigint 0 excluded by not.enum', () => {
    expect(Amount(0)).toBeInstanceOf(type.errors)
    expect(Amount(1)).toBe(1n)
  })

  it('splits a header array on commas before reading integers', () => {
    expect(Headers({ 'x-ids': '1,2,3' })).toStrictEqual({ 'x-ids': [1, 2, 3] })
    expect(Headers({ 'x-ids': '007' })).toBeInstanceOf(type.errors)
  })
})

describe('allof-message', () => {
  it('valid', () => {
    const result = AllofMessageMerged({ name: 'taro', age: 1 })
    expect(result).toStrictEqual({ name: 'taro', age: 1 })
  })

  it('invalid: aggregated x-allOf-message', () => {
    const result = AllofMessageMerged({ name: 'ab', age: -1 })
    expect(issues(result)).toStrictEqual([
      { path: ['age'], code: 'predicate', message: 'merged validation failed' },
      { path: ['name'], code: 'predicate', message: 'merged validation failed' },
    ])
  })
})

describe('anyof', () => {
  it('valid: string', () => {
    const result = AnyofStringOrNumber('hello')
    expect(result).toBe('hello')
  })

  it('valid: number', () => {
    const result = AnyofStringOrNumber(42)
    expect(result).toBe(42)
  })

  it('invalid: boolean', () => {
    const result = AnyofStringOrNumber(true)
    expect(issues(result)).toStrictEqual([
      {
        path: [],
        code: 'predicate',
        message: 'must be a number or a string (was boolean)',
      },
    ])
  })
})

describe('oneof', () => {
  it('valid: circle', () => {
    const result = OneofShape({ kind: 'circle', radius: 5 })
    expect(result).toStrictEqual({ kind: 'circle', radius: 5 })
  })

  it('valid: rectangle', () => {
    const result = OneofShape({ kind: 'rectangle', width: 1, height: 2 })
    expect(result).toStrictEqual({ kind: 'rectangle', width: 1, height: 2 })
  })

  it('invalid: unknown discriminator', () => {
    const result = OneofShape({ kind: 'triangle' })
    expect(issues(result)).toStrictEqual([
      {
        path: ['kind'],
        code: 'predicate',
        message: 'kind must be "rectangle" or "circle" (was "triangle")',
      },
    ])
  })

  it('invalid: missing branch field', () => {
    const result = OneofShape({ kind: 'circle' })
    expect(issues(result)).toStrictEqual([
      { path: ['radius'], code: 'required', message: 'radius must be a number (was missing)' },
    ])
  })
})

describe('additional-properties', () => {
  it('valid', () => {
    const result = AdditionalConfig({ a: 'hello', b: 'world' })
    expect(result).toStrictEqual({ a: 'hello', b: 'world' })
  })

  it('invalid: non-string value', () => {
    const result = AdditionalConfig({ a: 1 })
    expect(issues(result)).toStrictEqual([
      { path: ['a'], code: 'domain', message: 'a must be a string (was a number)' },
    ])
  })
})

describe('nested', () => {
  it('valid', () => {
    const result = NestedOrder({
      id: 1,
      customer: { name: 'a', email: 'a@b.com' },
      items: [{ name: 'x', price: 1, quantity: 1 }],
      status: 'pending',
    })
    expect(result).toStrictEqual({
      id: 1,
      customer: { name: 'a', email: 'a@b.com' },
      items: [{ name: 'x', price: 1, quantity: 1 }],
      status: 'pending',
    })
  })

  it('invalid: nested errors', () => {
    const result = NestedOrder({
      id: 1.5,
      customer: { name: '', email: 'x' },
      items: [],
      status: 'unknown',
    })
    expect(issues(result)).toStrictEqual([
      {
        path: ['customer', 'email'],
        code: 'pattern',
        message: 'customer.email must be an email address (was "x")',
      },
      {
        path: ['customer', 'name'],
        code: 'minLength',
        message: 'customer.name must be non-empty (was 0)',
      },
      { path: ['id'], code: 'divisor', message: 'id must be an integer (was 1.5)' },
      {
        path: ['status'],
        code: 'predicate',
        message:
          'status must be "confirmed", "delivered", "pending" or "shipped" (was "unknown")',
      },
    ])
  })
})

describe('definition-names: a name that is no identifier reads its own definition', () => {
  it.each([{}, { code: 2 }, { home: { street: 'A' } }, { work: 'A' }, { tree: { children: [{ children: [] }] } }])('accepts %j', (rest) => {
    const value = { name: 'Ada', ...rest }
    expect(!(DefinitionNames(value) instanceof type.errors)).toBe(true)
  })

  // `Address-2` is an object and `Address2` a string.
  it.each([{ name: '' }, { code: '2' }, { home: 'A' }, { work: { street: 'A' } }, { tree: { children: [1] } }])('rejects %j', (rest) => {
    const value = { name: 'Ada', ...rest }
    expect(!(DefinitionNames(value) instanceof type.errors)).toBe(false)
  })
})

describe('root-read-by-definition: a definition may refer to the one that is the root', () => {
  it.each([{ name: 'a' }, { name: 'a', color: 'red' }])('accepts %j', (value) => {
    expect(!(RootReadByDefinition(value) instanceof type.errors)).toBe(true)
  })

  it.each([{}, { name: 'a', color: 'green' }, [{ name: 'a' }]])('rejects %j', (value) => {
    expect(!(RootReadByDefinition(value) instanceof type.errors)).toBe(false)
  })
})

describe('definition-named-schema: a definition may have the name of the import', () => {
  it.each([{}, { label: 'a' }, { schema: { name: 'a', of: { name: 'b' } } }])('accepts %j', (value) => {
    expect(!(DefinitionNamedSchema(value) instanceof type.errors)).toBe(true)
  })

  it.each([{ label: { name: 'a' } }, { schema: 'a' }, { schema: { name: 'a', of: {} } }])('rejects %j', (value) => {
    expect(!(DefinitionNamedSchema(value) instanceof type.errors)).toBe(false)
  })
})

describe('ref-escaped-names: ~1 and ~0 of a $ref are / and ~', () => {
  it.each([{}, { pet: 'Rex' }, { code: 1 }, { flag: true }, { tree: { next: { next: {} } } }])('accepts %j', (value) => {
    expect(!(EscapedRefNames(value) instanceof type.errors)).toBe(true)
  })

  it.each([{ pet: 1 }, { code: 'a' }, { flag: 'a' }, { tree: { next: 1 } }])('rejects %j', (value) => {
    expect(!(EscapedRefNames(value) instanceof type.errors)).toBe(false)
  })
})

describe('string-literals: a string is matched as it is, whatever it holds (#827)', () => {
  // Both quotes, a line break and a backslash at the end.
  const text = `it's "a"\n\\`

  it.each([{ one: text }, { mixed: text }, { mixed: 1 }, { listed: [text] }, { constant: text }, { lines: 'a\nb' }, { lines: 'c' }, { line: 'a\nb' }, { branded: text }, { tagged: { [text]: 'a' } }, { tagged: { [text]: 'b' } }])('accepts %j', (value) => {
    expect(!(StringLiterals(value) instanceof type.errors)).toBe(true)
  })

  it.each([{ one: `it's "a"\n` }, { mixed: 2 }, { listed: ['a'] }, { constant: 'a' }, { lines: 'a' }, { line: 'a\\nb' }, { branded: 1 }, { tagged: { [text]: 'c' } }, { tagged: {} }])('rejects %j', (value) => {
    expect(!(StringLiterals(value) instanceof type.errors)).toBe(false)
  })
})

describe('composite-values: an object or an array is compared by content (#741, #742)', () => {
  it.each([{}, { point: { x: 1, y: 2 } }, { point: { y: 2, x: 1 } }, { pair: [1, 2] }, { either: { a: 1 } }, { either: 'off' }, { other: { a: 2 } }, { others: [2] }])('accepts %j', (value) => {
    expect(!(CompositeValues(value) instanceof type.errors)).toBe(true)
  })

  it.each([{ point: { x: 1 } }, { point: 'x' }, { point: { x: 1, y: 2, z: 3 } }, { pair: [1] }, { pair: [2, 1] }, { either: { a: 2 } }, { either: 'on' }, { other: { a: 1 } }, { others: [1] }, { others: 'x' }])('rejects %j', (value) => {
    expect(!(CompositeValues(value) instanceof type.errors)).toBe(false)
  })
})

describe('brand', () => {
  it('valid', () => {
    const result = BrandedTypes({
      userId: '123e4567-e89b-12d3-a456-426614174000',
      email: 'a@b.com',
      price: 1,
      quantity: 1,
      tags: ['x'],
      name: 'foo',
    })
    expect(result).toStrictEqual({
      userId: '123e4567-e89b-12d3-a456-426614174000',
      email: 'a@b.com',
      price: 1,
      quantity: 1,
      tags: ['x'],
      name: 'foo',
    })
  })

  it('invalid: multiple branded field errors', () => {
    const result = BrandedTypes({
      userId: 'not-uuid',
      email: 'bad',
      price: -1,
      quantity: -1,
      tags: [],
      name: 1,
    })
    expect(issues(result)).toStrictEqual([
      { path: ['email'], code: 'pattern', message: 'email must be an email address (was "bad")' },
      { path: ['name'], code: 'domain', message: 'name must be a string (was a number)' },
      { path: ['price'], code: 'min', message: 'price must be non-negative (was -1)' },
      { path: ['quantity'], code: 'min', message: 'quantity must be non-negative (was -1)' },
      { path: ['tags'], code: 'minLength', message: 'tags must be non-empty' },
      { path: ['userId'], code: 'pattern', message: 'userId must be a UUID (was "not-uuid")' },
    ])
  })
})

describe('$defs', () => {
  it('valid', () => {
    const result = DefsUser({ name: 'taro', address: { street: 's', city: 'c' } })
    expect(result).toStrictEqual({ name: 'taro', address: { street: 's', city: 'c' } })
  })

  it('invalid: nested ref errors', () => {
    const result = DefsUser({ name: 1, address: { street: 1 } })
    expect(issues(result)).toStrictEqual([
      { path: ['name'], code: 'domain', message: 'name must be a string (was a number)' },
      {
        path: ['address', 'city'],
        code: 'required',
        message: 'address.city must be a string (was missing)',
      },
      {
        path: ['address', 'street'],
        code: 'domain',
        message: 'address.street must be a string (was a number)',
      },
    ])
  })
})

describe('circular', () => {
  it('valid', () => {
    const result = CircularA({ b: { a: {} } })
    expect(result).toStrictEqual({ b: { a: {} } })
  })

  it('invalid: deep wrong type', () => {
    const result = CircularA({ b: { a: { b: 'wrong' } } })
    expect(issues(result)).toStrictEqual([
      {
        path: ['b', 'a', 'b'],
        code: 'domain',
        message: 'b.a.b must be an object (was a string)',
      },
    ])
  })
})

describe('definitions', () => {
  it('valid', () => {
    const result = DefinitionsA({ b: { c: 'hello' } })
    expect(result).toStrictEqual({ b: { c: 'hello' } })
  })

  it('invalid: nested ref chain error', () => {
    const result = DefinitionsA({ b: { c: 1 } })
    expect(issues(result)).toStrictEqual([
      { path: ['b', 'c'], code: 'domain', message: 'b.c must be a string (was a number)' },
    ])
  })
})

describe('not', () => {
  it('valid: non-string', () => {
    const result = NotString(42)
    expect(result).toBe(42)
  })

  it('invalid: a string', () => {
    const result = NotString('hello')
    expect(issues(result)).toStrictEqual([
      {
        path: [],
        code: 'predicate',
        message: 'must be Must not be a string (was "hello")',
      },
    ])
  })
})

describe('readonly', () => {
  it('valid', () => {
    const result = ReadonlyConfig({ name: 'foo', tags: ['x'] })
    expect(result).toStrictEqual({ name: 'foo', tags: ['x'] })
  })

  it('invalid: wrong types', () => {
    const result = ReadonlyConfig({ name: 1, tags: [1] })
    expect(issues(result)).toStrictEqual([
      { path: ['name'], code: 'domain', message: 'name must be a string (was a number)' },
      {
        path: ['tags', 0],
        code: 'domain',
        message: 'tags[0] must be a string (was a number)',
      },
    ])
  })
})

describe('split-refs', () => {
  it('valid', () => {
    const result = SplitRefsUser({ name: 'taro', address: { street: 's', city: 'c' } })
    expect(result).toStrictEqual({ name: 'taro', address: { street: 's', city: 'c' } })
  })

  it('invalid: nested ref errors', () => {
    const result = SplitRefsUser({ name: 1, address: { street: 1, city: 1 } })
    expect(issues(result)).toStrictEqual([
      { path: ['name'], code: 'domain', message: 'name must be a string (was a number)' },
      {
        path: ['address', 'city'],
        code: 'domain',
        message: 'address.city must be a string (was a number)',
      },
      {
        path: ['address', 'street'],
        code: 'domain',
        message: 'address.street must be a string (was a number)',
      },
    ])
  })
})

describe('split-nested', () => {
  it('valid', () => {
    const result = SplitNestedOrder({
      id: 1,
      customer: { name: 'a', email: 'a@b.com' },
      status: 'pending',
    })
    expect(result).toStrictEqual({
      id: 1,
      customer: { name: 'a', email: 'a@b.com' },
      status: 'pending',
    })
  })

  it('invalid: nested errors with enum', () => {
    const result = SplitNestedOrder({
      id: 1.5,
      customer: { name: 1, email: 'x' },
      status: 'bad',
    })
    expect(issues(result)).toStrictEqual([
      {
        path: ['customer', 'email'],
        code: 'pattern',
        message: 'customer.email must be an email address (was "x")',
      },
      {
        path: ['customer', 'name'],
        code: 'domain',
        message: 'customer.name must be a string (was a number)',
      },
      { path: ['id'], code: 'divisor', message: 'id must be an integer (was 1.5)' },
      {
        path: ['status'],
        code: 'predicate',
        message: 'status must be "delivered", "pending" or "shipped" (was "bad")',
      },
    ])
  })
})

describe('meta', () => {
  it('valid', () => {
    const result = MetaUser({ id: 1, email: 'a@b.com' })
    expect(result).toStrictEqual({ id: 1, email: 'a@b.com' })
  })

  it('invalid: description-overridden messages', () => {
    const result = MetaUser({ id: 1.5, email: 'bad' })
    expect(issues(result)).toStrictEqual([
      { path: ['email'], code: 'pattern', message: 'email must be email address (was "bad")' },
      { path: ['id'], code: 'divisor', message: 'id must be unique id (was 1.5)' },
    ])
  })
})

describe('discriminated-union', () => {
  it('valid: cat', () => {
    const result = Animal({ kind: 'cat', meow: true })
    expect(result).toStrictEqual({ kind: 'cat', meow: true })
  })

  it('valid: dog', () => {
    const result = Animal({ kind: 'dog', bark: false })
    expect(result).toStrictEqual({ kind: 'dog', bark: false })
  })

  it('invalid: unknown discriminator', () => {
    const result = Animal({ kind: 'fish', meow: true })
    expect(issues(result)).toStrictEqual([
      {
        path: ['kind'],
        code: 'predicate',
        message: 'kind must be "dog" or "cat" (was "fish")',
      },
    ])
  })

  it('invalid: missing branch field', () => {
    const result = Animal({ kind: 'cat' })
    expect(issues(result)).toStrictEqual([
      { path: ['meow'], code: 'required', message: 'meow must be boolean (was missing)' },
    ])
  })
})

describe('prefix-items-unevaluated', () => {
  it('valid', () => {
    const result = Tuple(['hello', true])
    expect(result).toStrictEqual(['hello', true])
  })

  it.each([[['x']], [[]]])('valid: %j, shorter than the prefix (#106)', (value) => {
    expect(Tuple(value)).toStrictEqual(value)
  })

  it('invalid: an extra element that is not an integer', () => {
    expect(Tuple(['x', true, 'y'])).toBeInstanceOf(type.errors)
  })

  it('invalid: wrong element types', () => {
    const result = Tuple([1, 'x'])
    expect(issues(result)).toStrictEqual([
      { path: [0], code: 'domain', message: 'value at [0] must be a string (was a number)' },
      { path: [1], code: 'union', message: 'value at [1] must be boolean (was "x")' },
    ])
  })
})

describe('contains-min-max', () => {
  it('valid: within range', () => {
    const result = IntList([1, 2, 3])
    expect(result).toStrictEqual([1, 2, 3])
  })

  it('invalid: too few matches', () => {
    const result = IntList([1])
    expect(issues(result)).toStrictEqual([
      {
        path: [],
        code: 'predicate',
        message: 'must be valid according to an anonymous predicate (was [1])',
      },
    ])
  })

  it('invalid: too many matches', () => {
    const result = IntList([1, 2, 3, 4])
    expect(issues(result)).toStrictEqual([
      {
        path: [],
        code: 'predicate',
        message: 'must be valid according to an anonymous predicate (was [1,2,3,4])',
      },
    ])
  })

  it('invalid: not array', () => {
    const result = IntList('not array' as never)
    expect(issues(result)).toStrictEqual([
      { path: [], code: 'proto', message: 'must be an array (was string)' },
    ])
  })
})

// pattern-properties: arktype generator emits `type({})` when only
// `patternProperties` is present (no `properties` / `additionalProperties: schema`).
// JSON Schema 2020-12 patternProperties without sibling `properties` is therefore
// not enforced at runtime — covered by the same gap in the Zod generator.
describe.skip('pattern-properties (skip: not enforced at runtime)', () => {
  it('skipped', () => {
    expect(PatternBag).toBeDefined()
  })
})

// content-encoding-base64: JSON Schema `contentEncoding` / `contentMediaType` are
// metadata-only annotations. ArkType generator emits a plain `string` and does not
// validate base64 payloads. Test only covers the structural type fallback.
describe('content-encoding-base64', () => {
  it('valid: any string passes', () => {
    const result = ImageBag({ image: 'iVBORw0KGgo=' })
    expect(result).toStrictEqual({ image: 'iVBORw0KGgo=' })
  })

  it('invalid: non-string image', () => {
    const result = ImageBag({ image: 1 } as never)
    expect(issues(result)).toStrictEqual([
      { path: ['image'], code: 'domain', message: 'image must be a string (was a number)' },
    ])
  })
})

describe('const-member: a const holds beside a $ref and in an allOf (#739)', () => {
  it.each([{}, { either: { mode: 'draft' } }, { either: { mode: 'publish', title: 'R' } }, { mode: 'draft' }, { id: 5 }, { none: null }])('accepts %j', (value) => {
    expect(!(ConstMember(value) instanceof type.errors)).toBe(true)
  })

  it.each([{ either: { mode: 'publish' } }, { either: { mode: 'publish', title: 42 } }, { mode: 'publish' }, { id: 6 }, { none: 'a' }])('rejects %j', (value) => {
    expect(!(ConstMember(value) instanceof type.errors)).toBe(false)
  })
})

describe('enum-beside-keywords: a listed value meets the keywords beside it (#733)', () => {
  it.each([{}, { pick: { id: 1 } }, { code: 'abc' }, { level: 1 }, { level: 5 }, { plain: {} }, { plain: { id: 1 } }])('accepts %j', (value) => {
    expect(!(EnumBesideKeywords(value) instanceof type.errors)).toBe(true)
  })

  it.each([{ pick: {} }, { pick: { id: 2 } }, { code: 'a' }, { level: 9 }, { none: 'a' }, { none: 'abc' }])('rejects %j', (value) => {
    expect(!(EnumBesideKeywords(value) instanceof type.errors)).toBe(false)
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
    const result = ObjectErrorMessage(value)
    const text = result instanceof type.errors ? result.summary : ''
    expect(text).toContain(`must be ${message}`)
  })

  it.each([{ plain: { a: 1 } }, { record: { a: 1 } }])('%j keeps the message of the key', (value) => {
    const result = ObjectErrorMessage(value)
    const text = result instanceof type.errors ? result.summary : ''
    expect(text).toContain('must be a string')
  })

  it.each([{}, { plain: { a: 'x' } }, { least: { a: 'x' } }, { closed: { a: 'x' } }, { nullable: null }])('accepts %j', (value) => {
    expect(!(ObjectErrorMessage(value) instanceof type.errors)).toBe(true)
  })

  it.each([{ plain: 'x' }, { least: {} }, { most: { a: 1, b: 2 } }])('rejects %j', (value) => {
    expect(!(ObjectErrorMessage(value) instanceof type.errors)).toBe(false)
  })
})

// content-schema-json: same as above — `contentSchema` is annotation-only and
// the inner JSON shape is not validated by the generator.
describe('content-schema-json', () => {
  it('valid: any string passes', () => {
    const result = StyleBag({ style: 'eyJuYW1lIjoiZm9vIn0=' })
    expect(result).toStrictEqual({ style: 'eyJuYW1lIjoiZm9vIn0=' })
  })

  it('invalid: non-string style', () => {
    const result = StyleBag({ style: 1 } as never)
    expect(issues(result)).toStrictEqual([
      { path: ['style'], code: 'domain', message: 'style must be a string (was a number)' },
    ])
  })
})

describe('dependent-schemas', () => {
  it('valid: kind + feature both present', () => {
    const result = DependentRequired({ kind: 'a', feature: 'b' })
    expect(result).toStrictEqual({ kind: 'a', feature: 'b' })
  })

  it('valid: neither present', () => {
    const result = DependentRequired({})
    expect(result).toStrictEqual({})
  })

  it('invalid: kind without feature', () => {
    const result = DependentRequired({ kind: 'a' })
    expect(issues(result)).toStrictEqual([
      {
        path: [],
        code: 'predicate',
        message: 'must be valid according to an anonymous predicate (was {"kind":"a"})',
      },
    ])
  })
})

describe('if-then-else', () => {
  it('valid: non-JP country has no postalCode requirement', () => {
    const result = Address({ country: 'US' })
    expect(result).toStrictEqual({ country: 'US' })
  })

  it('valid: JP country with matching postalCode', () => {
    const result = Address({ country: 'JP', postalCode: '100-0001' })
    expect(result).toStrictEqual({ country: 'JP', postalCode: '100-0001' })
  })

  it('invalid: JP country missing postalCode is rejected', () => {
    const result = Address({ country: 'JP' })
    expect(result instanceof type.errors).toBe(true)
  })
})

describe('nullable-default', () => {
  it('valid: string', () => {
    const result = MaybeString('hello')
    expect(result).toBe('hello')
  })

  it('valid: null', () => {
    const result = MaybeString(null)
    expect(result).toBe(null)
  })

  it('invalid: number', () => {
    const result = MaybeString(123 as never)
    expect(issues(result)).toStrictEqual([
      { path: [], code: 'predicate', message: 'must be a string or null (was a number)' },
    ])
  })
})

describe('not-only-ref: a not that is only a $ref refuses what the definition takes (#725)', () => {
  it.each([{}, { name: 'abc' }, { level: 'abc' }, { size: 3 }, { size: 'a' }, { owner: { nick: 'abc' } }, { owner: { nick: null } }])('accepts %j', (value) => {
    expect(!(NotOnlyRef(value) instanceof type.errors)).toBe(true)
  })

  it.each([{ name: 'ab' }, { level: 'a' }, { size: 2 }, { owner: { nick: 'ab' } }])('rejects %j', (value) => {
    expect(!(NotOnlyRef(value) instanceof type.errors)).toBe(false)
  })
})

describe('nullable-long-enum', () => {
  const valid = {
    typeArray: 'v11',
    nullableType: null,
    anyOfNull: 'v0',
    anyOfStringNull: 'other',
    formatUnion: 'a@example.com',
    longFormatUnion: 1,
    tupleRest: ['x', 'v0', null],
    nullableTupleRest: ['x', 'v11', null],
  }

  it('valid: a member, null and a string', () => {
    expect(NullableLongEnum(valid)).toStrictEqual(valid)
    const other = {
      ...valid,
      typeArray: null,
      nullableType: 'v5',
      anyOfNull: null,
      anyOfStringNull: null,
      formatUnion: 'v10',
      longFormatUnion: 'v11',
      tupleRest: ['x'],
    }
    expect(NullableLongEnum(other)).toStrictEqual(other)
  })

  it('invalid: a value outside the enum', () => {
    expect(NullableLongEnum({ ...valid, typeArray: 'v12' })).toBeInstanceOf(type.errors)
    expect(NullableLongEnum({ ...valid, nullableType: 'v12' })).toBeInstanceOf(type.errors)
    expect(NullableLongEnum({ ...valid, anyOfNull: 'v12' })).toBeInstanceOf(type.errors)
    expect(NullableLongEnum({ ...valid, formatUnion: 'v11' })).toBeInstanceOf(type.errors)
    expect(NullableLongEnum({ ...valid, tupleRest: ['x', 'v12'] })).toBeInstanceOf(type.errors)
    expect(NullableLongEnum({ ...valid, nullableTupleRest: ['x', 1] })).toBeInstanceOf(type.errors)
  })
})

describe('enum-japanese', () => {
  it('valid', () => {
    const result = Color('赤')
    expect(result).toBe('赤')
  })

  it('invalid: not in enum', () => {
    const result = Color('黒' as never)
    expect(issues(result)).toStrictEqual([
      {
        path: [],
        code: 'predicate',
        message: 'must be "緑", "赤" or "青" (was "黒")',
      },
    ])
  })
})

describe('deep-nested-validation', () => {
  it('valid', () => {
    const result = DeepUser({
      name: 'taro',
      email: 'a@b.com',
      address: { city: 'Tokyo', zip: '100-0001' },
    })
    expect(result).toStrictEqual({
      name: 'taro',
      email: 'a@b.com',
      address: { city: 'Tokyo', zip: '100-0001' },
    })
  })

  it('invalid: cascade across levels', () => {
    const result = DeepUser({ name: '', email: 'bad', address: { zip: 'x' } })
    expect(issues(result)).toStrictEqual([
      { path: ['email'], code: 'pattern', message: 'email must be an email address (was "bad")' },
      { path: ['name'], code: 'minLength', message: 'name must be non-empty (was 0)' },
      {
        path: ['address', 'zip'],
        code: 'pattern',
        message: 'address.zip must be matched by ^\\d{3}-\\d{4}$ (was "x")',
      },
    ])
  })
})

// write-only-password: JSON Schema `writeOnly` is metadata-only. The generator
// does not attach `.configure({ writeOnly: true })` (would require ArkEnv["meta"]
// augmentation in consumer projects), so password is just a plain `string`.
describe('write-only-password', () => {
  it('valid', () => {
    const result = Account({ name: 'taro', password: 'secret' })
    expect(result).toStrictEqual({ name: 'taro', password: 'secret' })
  })

  it('invalid: wrong types', () => {
    const result = Account({ name: 1 } as never)
    expect(issues(result)).toStrictEqual([
      { path: ['name'], code: 'domain', message: 'name must be a string (was a number)' },
    ])
  })
})

describe('length-message', () => {
  it('valid', () => {
    const result = LengthMessageCode({ code: 'abcdef' })
    expect(result).toStrictEqual({ code: 'abcdef' })
  })

  it('invalid: empty code returns x-length-message via narrow + ctx.mustBe', () => {
    const result = LengthMessageCode({ code: '' })
    expect(issues(result)).toStrictEqual([
      {
        path: ['code'],
        code: 'predicate',
        message: 'code must be Code must be exactly 6 characters (was "")',
      },
    ])
  })
})

describe('scope-metadata (descriptions and intersections inside a scope)', () => {
  it('valid: nested members, parent and audited intersection', () => {
    const result = ScopeMetadataOrganization({
      name: 'acme',
      members: [{ userId: '00000000-0000-4000-8000-000000000000' }],
      parent: { name: 'holding' },
      audited: { userId: '00000000-0000-4000-8000-000000000001', note: 'ok' },
    })
    expect(result).toStrictEqual({
      name: 'acme',
      members: [{ userId: '00000000-0000-4000-8000-000000000000' }],
      parent: { name: 'holding' },
      audited: { userId: '00000000-0000-4000-8000-000000000001', note: 'ok' },
    })
  })

  it('valid: only the required name', () => {
    expect(ScopeMetadataOrganization({ name: 'acme' })).toStrictEqual({ name: 'acme' })
  })

  it('invalid: minItems on an alias array is enforced', () => {
    expect(issues(ScopeMetadataOrganization({ name: 'acme', members: [] }))).toStrictEqual([
      {
        path: ['members'],
        code: 'minLength',
        message: 'members must be The members of the organization.',
      },
    ])
  })

  it('invalid: a recursive alias reference is still validated', () => {
    expect(
      issues(ScopeMetadataOrganization({ name: 'acme', parent: { name: 1 } as never })),
    ).toStrictEqual([
      { path: ['parent', 'name'], code: 'domain', message: 'parent.name must be The organization name. (was a number)' },
    ])
  })

  it('invalid: the allOf intersection still requires the referenced member fields', () => {
    expect(
      issues(ScopeMetadataOrganization({ name: 'acme', audited: { note: 'ok' } as never })),
    ).toStrictEqual([
      { path: ['audited', 'userId'], code: 'required', message: "audited.userId must be a string or The user's id. (was missing)" },
    ])
  })
})

describe('wire-query', () => {
  it('coerces every parameter from its text', () => {
    expect(
      WireQuery({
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

  it('reads an absent parameter named like an Object.prototype member as absent', () => {
    expect(WireQuery({ page: '1' })).toStrictEqual({ page: 1 })
  })

  it('reads the boolean spellings z.stringbool() reads', () => {
    expect(WireQuery({ page: '1', flag: 'yes' })).toStrictEqual({ page: 1, flag: true })
    expect(WireQuery({ page: '1', active: 'YES' })).toStrictEqual({ page: 1, active: true })
  })

  it('reads the JavaScript number grammar and refuses what is not finite', () => {
    expect(WireQuery({ page: '1', offset: '1e3' })).toStrictEqual({ page: 1, offset: 1000 })
    expect(WireQuery({ page: '007', skip: '1.0' })).toBeInstanceOf(type.errors)
    expect(WireQuery({ page: '1', offset: '1e309' })).toBeInstanceOf(type.errors)
    expect(WireQuery({ page: '1', skip: '1.5' })).toBeInstanceOf(type.errors)
    expect(WireQuery({ page: '1', skip: '1e3' })).toBeInstanceOf(type.errors)
    expect(WireQuery({ page: '1', offset: '0x10' })).toBeInstanceOf(type.errors)
  })

  it('reports a bad array element at its index', () => {
    expect(issues(WireQuery({ page: '1', ids: ['1', 'x'] })).map((e) => e.path)).toStrictEqual([
      ['ids', 1],
    ])
  })

  it.each([
    [{ sort: '2' }, ['sort']],
    [{ active: 'false' }, ['active']],
    [{ offset: '-1' }, ['offset']],
    [{ skip: '0' }, ['skip']],
    [{ skip: 'abc' }, ['skip']],
    [{ cursor: '-1' }, ['cursor']],
  ])('rejects %o at %j', (input, path) => {
    expect(issues(WireQuery({ page: '1', ...input })).map((e) => e.path)).toStrictEqual([path])
  })
})

describe('parameter serialization', () => {
  it('splits a non-exploded form array', () => {
    expect(ParamFormNoExplodeIds('1,2,3')).toStrictEqual([1, 2, 3])
    expect(ParamFormNoExplodeIds('')).toBeInstanceOf(type.errors)
  })

  it('gathers a deepObject parameter', () => {
    expect(ParamDeepObjectFilter({ 'deep[age]': '5', 'deep[name]': 'bob' })).toStrictEqual({
      age: 5,
      name: 'bob',
    })
  })

  it('parses a JSON content parameter without coercing it', () => {
    expect(ParamJsonContentPayload('{"id":1,"tags":["a"]}')).toStrictEqual({ id: 1, tags: ['a'] })
    expect(ParamJsonContentPayload('{"id":"1"}')).toBeInstanceOf(type.errors)
  })
})

describe('list-beside-object-keywords: the keywords of every type hold (#737)', () => {
  it.each([{}, { payload: [{ id: 42 }] }, { payload: { id: 1 } }, { payload: null }, { payload: 'ok' }, { tag: 'ab' }, { tag: 5 }, { tag: { a: 1 } }, { tag: true }, { rule: [1] }, { rule: { a: 1, b: 1 } }, { rule: { c: 1 } }])('accepts %j', (value) => {
    expect(!(ListBesideObjectKeywords(value) instanceof type.errors)).toBe(true)
  })

  it.each([{ payload: [{}] }, { payload: [{ id: '42' }] }, { payload: [null] }, { payload: {} }, { tag: 'a' }, { tag: 6 }, { tag: {} }, { rule: [] }, { rule: { a: 1 } }])('rejects %j', (value) => {
    expect(!(ListBesideObjectKeywords(value) instanceof type.errors)).toBe(false)
  })
})

describe('tuple-items-message: an element after the prefix reports its message (#754)', () => {
  it.each([{ closed: ['a', 1] }, { rest: ['a', 'b'] }, { rest: ['a', 1, 'b'] }, { unevaluated: ['a', 1] }, { node: ['a', 1] }, { most: ['a', 1] }])('%j reports the message', (value) => {
    const result = TupleItemsMessage(value)
    expect(result instanceof type.errors ? result.summary : '').toContain('must be extra')
  })

  it.each([{}, { closed: ['a'] }, { closed: [] }, { rest: ['a', 1, 2] }, { unevaluated: ['a'] }])('accepts %j', (value) => {
    expect(!(TupleItemsMessage(value) instanceof type.errors)).toBe(true)
  })

  it.each([{ closed: 'x' }, { closed: [1] }, { rest: [1] }])('rejects %j', (value) => {
    expect(!(TupleItemsMessage(value) instanceof type.errors)).toBe(false)
  })
})

describe('required-undeclared-key: a key only a check asks for stays in the object (#816)', () => {
  it('gives the key back, with and without the int64', () => {
    const input = { first: { code: 'a' }, last: { code: 'a', seq: 1 }, named: { code: 'a', seq: 1 }, either: { name: 'a' } }
    expect(RequiredUndeclaredKey(input)).toStrictEqual({ first: { code: 'a' }, last: { code: 'a', seq: 1n }, named: { code: 'a', seq: 1n }, either: { name: 'a' } })
  })

  it.each([{ first: { code: 'a' } }, { first: { code: 'a', seq: 1 } }, { last: { code: 'a' } }, { named: { code: 'a' } }, { either: { name: 'a' } }])('accepts %j', (value) => {
    expect(!(RequiredUndeclaredKey(value) instanceof type.errors)).toBe(true)
  })

  it.each([{ first: {} }, { first: { seq: 1 } }, { last: {} }, { named: { seq: 1 } }, { either: {} }])('rejects %j', (value) => {
    expect(!(RequiredUndeclaredKey(value) instanceof type.errors)).toBe(false)
  })
})

describe('string-formats', () => {
  it('reads int64 / uint64 from a JSON number or a string of digits', () => {
    expect(
      StringFormats({ id: 9007199254740991, size: '18446744073709551615', kind: '2' }),
    ).toStrictEqual({ id: 9007199254740991n, size: 18446744073709551615n, kind: 2n })
  })

  it.each([
    ['at', '2025-01-01T00:00:00+09:00'],
    ['time', '12:34:56+09:00'],
    ['guid', '00000000-0000-0000-0000-000000000000'],
    ['site', 'https://example.com'],
    ['card', '4111111111111111'],
  ])('accepts %s %j', (key, value) => {
    expect(StringFormats({ [key]: value })).toStrictEqual({ [key]: value })
  })

  it.each([
    ['id', 1.5],
    ['id', '1.5'],
    ['kind', 3],
    ['at', '2020-01-02'],
    ['time', '25:00'],
    ['guid', 'a1b2c3d4e5f69a7b0c9d0e1f2a3b4c5d'],
    ['site', 'ftp://example.com'],
    ['card', '4111111111111112'],
  ])('rejects %s %j', (key, value) => {
    expect(StringFormats({ [key]: value })).toBeInstanceOf(type.errors)
  })

  it('trims before the format check', () => {
    expect(StringFormats({ slug: ' a ', email: ' a@b.co ' })).toStrictEqual({
      slug: 'a',
      email: 'a@b.co',
    })
  })
})

describe('string length counts code points', () => {
  it('counts an astral character once', () => {
    expect(LengthMessageCode({ code: '🔥🔥🔥🔥🔥🔥' })).toStrictEqual({ code: '🔥🔥🔥🔥🔥🔥' })
    expect(LengthMessageCode({ code: '🔥🔥🔥' })).toBeInstanceOf(type.errors)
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
    expect(WireNumberQuery({ [key]: text })).toStrictEqual({ [key]: expected })
  })

  it.each<[string, string]>([
    ['ratio', '1e999'],
    ['ratio', '-1e999'],
    ['score', '1e999'],
    ['id', '9007199254740992'],
    ['id', '-9007199254740993'],
    ['count', '9007199254740993'],
  ])('rejects %s=%s, which overflows or loses precision', (key, text) => {
    expect(WireNumberQuery({ [key]: text })).toBeInstanceOf(type.errors)
  })
})

describe('property-names-enum', () => {
  it.each([{}, { none: {} }, { mixed: { a: 'x' } }, { record: {} }, { bare: {} }, { pattern: { ab: 1 } }, { open: { a: 1, ab: 'x' } }, { both: { a: 1 } }, { closed: {} }, { single: { a: 1 } }, { letters: { é: 1, 名前: 2 } }, { short: { ab: 1, 名前: 2, '😀😀': 3 } }])('accepts %j', (value) => {
    expect(PropertyNamesEnumSchema(value)).not.toBeInstanceOf(type.errors)
  })

  it.each([{ none: { a: 'x' } }, { mixed: { b: 'x' } }, { record: { a: 'x' } }, { bare: { a: 1 } }, { pattern: { b: 1 } }, { open: { a: 1, b: 2 } }, { both: { b: 1 } }, { both: { B: 1 } }, { closed: { x: 1 } }, { single: { b: 1 } }, { letters: { 'p{L}': 1 } }, { letters: { a1: 1 } }, { short: { abc: 1 } }, { short: { '': 1 } }])('rejects %j, whose key propertyNames does not allow', (value) => {
    expect(PropertyNamesEnumSchema(value)).toBeInstanceOf(type.errors)
  })
})

describe('union-operand', () => {
  it.each([
    { tags: ['a', 'b'] },
    { names: ['x', null] },
    { tuple: ['s', 'a', 'b'] },
    { both: 'x' },
    { both: 1 },
    { longNullable: ['a', 'p'] },
    { longNullable: null },
    { longAllOf: 'p' },
    { longAllOf: null },
    { longArrayOrNull: ['p'] },
    { boundaryArray: ['k'] },
    { boundaryAllOf: 'e' },
    { boundaryUnion: ['a'] },
    { boundaryUnion: 'x' },
    { boundaryUnion: null },
  ])('accepts %j', (value) => {
    expect(UnionOperandSchema(value)).not.toBeInstanceOf(type.errors)
  })

  it.each([
    { tags: 'a' },
    { tags: ['c'] },
    { names: 'x' },
    { tuple: ['s', 'c'] },
    { both: true },
    { longNullable: 'a' },
    { longAllOf: 'q' },
    { longArrayOrNull: ['q'] },
    { boundaryArray: ['l'] },
    { boundaryAllOf: 'f' },
    { boundaryUnion: ['f'] },
  ])(
    'rejects %j',
    (value) => {
      expect(UnionOperandSchema(value)).toBeInstanceOf(type.errors)
    },
  )
})

describe('unevaluated-branches', () => {
  it.each([{}, { a: 1, b: 2 }, { kind: 'x', x: 1 }, { kind: 'x', flag: true }, { kind: 'z', y: 1 }])('accepts %j, whose keys a property or a branch declares', (value) => {
    expect(UnevaluatedBranchesSchema(value)).not.toBeInstanceOf(type.errors)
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
    expect(UnevaluatedBranchesSchema(value)).toBeInstanceOf(type.errors)
  })
})

describe('pattern-unicode-flag: a pattern the u flag refuses is read as it is meant (#744)', () => {
  it.each([{}, { word: 'PAY' }, { phone: '123-4567' }, { snake: 'a_b' }, { mail: 'a@b' }, { brace: '{a}' }, { square: 'a]' }, { headers: { 'X-a': 1 } }, { fields: { x_a: 'a' } }, { fields: { b: 1 } }])('accepts %j', (value) => {
    expect(!(PatternUnicodeFlag(value) instanceof type.errors)).toBe(true)
  })

  it.each([{ word: 'x' }, { phone: '1234567' }, { snake: 'ab' }, { mail: 'ab' }, { brace: 'a' }, { square: 'a' }, { headers: { a: 1 } }, { fields: { x_a: 1 } }])('rejects %j', (value) => {
    expect(!(PatternUnicodeFlag(value) instanceof type.errors)).toBe(false)
  })
})

describe('not-any-value: a not of any value refuses every value (#736)', () => {
  it.each([{}, { empty: [{ id: 1 }] }, { always: [{ id: 1 }] }, { kept: null }, { kept: 1 }])('accepts %j', (value) => {
    expect(!(NotAnyValue(value) instanceof type.errors)).toBe(true)
  })

  it.each([{ empty: [{}] }, { empty: [null] }, { always: [{}] }, { always: [{ id: 'a' }] }, { gone: 1 }, { gone: null }, { both: 'a' }])('rejects %j', (value) => {
    expect(!(NotAnyValue(value) instanceof type.errors)).toBe(false)
  })
})

describe('wire-all-of-conditions: a not and an if in an allOf check the value read (#762)', () => {
  it.each([{}, { page: '1' }, { size: '15' }, { from: '4' }, { from: '10' }, { id: '3' }, { level: '15' }, { level: 'true' }, { tags: ['1', '2'] }])('accepts %j', (value) => {
    expect(!(WireAllOfConditions(value) instanceof type.errors)).toBe(true)
  })

  it.each([{ page: '3' }, { size: '3' }, { size: '11' }, { from: '1' }, { from: '5' }, { from: '11' }, { id: '2' }, { level: '11' }, { tags: ['1', '3'] }])('rejects %j', (value) => {
    expect(!(WireAllOfConditions(value) instanceof type.errors)).toBe(false)
  })
})

describe('wire-all-of-root: an if in the allOf of the parameters checks the values read (#762)', () => {
  it.each([{}, { page: '1' }, { page: '2', sort: 'name' }])('accepts %j', (value) => {
    expect(!(WireAllOfRoot(value) instanceof type.errors)).toBe(true)
  })

  it.each([{ page: '2' }, { page: 'a', sort: 'name' }, { page: '1', cursor: 'x' }])('rejects %j', (value) => {
    expect(!(WireAllOfRoot(value) instanceof type.errors)).toBe(false)
  })
})

describe('int64-ref-checks: a check reads an int64 behind a $ref (#761)', () => {
  it.each([{}, { ids: [1, 3] }, { others: [1, 2] }, { owner: { id: 1 } }, { owner: { id: 3, name: 'a' } }])('accepts %j', (value) => {
    expect(!(Int64RefChecks(value) instanceof type.errors)).toBe(true)
  })

  it.each([{ ids: [1, 2] }, { others: [1, 3] }, { owner: { id: 3 } }])('rejects %j', (value) => {
    expect(!(Int64RefChecks(value) instanceof type.errors)).toBe(false)
  })
})

describe('int64-inner-checks: a not, an if and a contains read the bigint (#761)', () => {
  it.each([{}, { id: 3 }, { id: '3' }, { size: 1 }, { size: 10 }, { parent: 4 }, { parent: null }, { items: [1, 3] }, { owner: { id: 1 } }, { owner: { id: 3, name: 'a' } }])('accepts %j', (value) => {
    expect(!(Int64InnerChecks(value) instanceof type.errors)).toBe(true)
  })

  it.each([{ id: 1 }, { id: '2' }, { size: 15 }, { parent: 3 }, { items: [1, 2] }, { owner: { id: 3 } }])('rejects %j', (value) => {
    expect(!(Int64InnerChecks(value) instanceof type.errors)).toBe(false)
  })
})

describe('wire-query nullable array (#155)', () => {
  it.each([
    ['a', ['a']],
    [['a', 'b'], ['a', 'b']],
    ['null', null],
    [null, null],
  ])('reads %j as %j', (labels, expected) => {
    expect(WireQuery({ page: '1', labels })).toStrictEqual({ page: 1, labels: expected })
  })

  it('rejects an item that is not a string', () => {
    expect(WireQuery({ page: '1', labels: [1] })).toBeInstanceOf(type.errors)
  })
})

describe('wire-scope-array (#155)', () => {
  it.each([
    ['a,b', ['a', 'b']],
    [['a'], ['a']],
    ['null', null],
    [null, null],
  ])('reads %j as %j through the scope', (value, expected) => {
    expect(WireScopeArrayTags(value)).toStrictEqual(expected)
  })

  it('holds each item to the scoped Tag', () => {
    expect(WireScopeArrayTags('a,,b')).toBeInstanceOf(type.errors)
  })
})

describe('wire-scope-union (#155)', () => {
  it.each([
    [{ tags: 'a' }, { tags: ['a'] }],
    [{ tags: 'null' }, { tags: null }],
    [{ pick: 'a' }, { pick: ['a'] }],
    [{ pick: ['a', 'b'] }, { pick: ['a', 'b'] }],
  ])('reads %j as %j', (value, expected) => {
    expect(WireScopeUnionQuery(value)).toStrictEqual(expected)
    // A second read goes through the branches the first one built.
    expect(WireScopeUnionQuery(value)).toStrictEqual(expected)
  })

  it.each([{ tags: [''] }, { pick: [''] }])('rejects %j', (value) => {
    expect(WireScopeUnionQuery(value)).toBeInstanceOf(type.errors)
  })
})

describe('scope-arrays', () => {
  it.each([
    { ids: [{ id: 'a' }] },
    { children: [{ ids: [] }] },
    { pair: [{ id: 'a' }] },
    { pair: [] },
    { pair: [{ id: 'a' }, 1] },
    { path: [{ id: 'a' }, { children: [] }] },
    { closed: [] },
    { closed: [{ id: 'a' }] },
    { rest: [{ id: 'a' }, { ids: [] }] },
    { marked: [{ id: 'a' }, 1] },
    { refList: [{ id: 'a' }] },
    { empty: [] },
    { leaves: [] },
    { leaves: [{ id: 'a' }] },
  ])('accepts %j', (value) => {
    expect(ScopeArraysNode(value)).not.toBeInstanceOf(type.errors)
  })

  it.each([
    { ids: [{ id: 1 }] },
    { children: [{ ids: 'x' }] },
    { pair: [{ id: 1 }] },
    { path: [{ id: 'a' }, { ids: 'x' }] },
    { closed: [{ id: 'a' }, { id: 'b' }] },
    { rest: [{ id: 'a' }] },
    { rest: [{ id: 'a' }, { ids: 'x' }] },
    { marked: [{ id: 'a' }] },
    { marked: [{ id: 'a' }, 1, 2, 'x'] },
    { refList: [{ id: 1 }] },
    { empty: [1] },
    { leaves: [1] },
  ])('rejects %j', (value) => {
    expect(ScopeArraysNode(value)).toBeInstanceOf(type.errors)
  })
})

describe('discriminator-own-values', () => {
  it.each([{ type: 'eq', key: 'k' }, { type: 'ne', key: 'k' }, { type: 'and' }, { type: 'or' }])("accepts %j, whose type is a member's own value", (value) => {
    expect(DiscriminatorOwnValuesFilter(value)).not.toBeInstanceOf(type.errors)
  })

  it.each([{ type: 'Comparison', key: 'k' }, { type: 'Compound' }, { type: 'xor' }])('rejects %j', (value) => {
    expect(DiscriminatorOwnValuesFilter(value)).toBeInstanceOf(type.errors)
  })
})

describe('unevaluated-shadowed (#93)', () => {
  it.each([{ typed: { a: 'x', b: 's' } }, { open: { a: 'x', b: 1 } }])('accepts %j, whose extra keys additionalProperties evaluates', (value) => {
    expect(UnevaluatedShadowed(value)).not.toBeInstanceOf(type.errors)
  })

  it.each([{ typed: { b: 1 } }])('rejects %j, which additionalProperties refuses', (value) => {
    expect(UnevaluatedShadowed(value)).toBeInstanceOf(type.errors)
  })
})

describe('dependent-own-keys (#94)', () => {
  it.each([
    { dep: {} },
    { dep: { "it's": 1, 'back\\slash': 2 } },
    { dep: { toString: 1, x: 2 } },
    { req: { toString: 1 } },
  ])('accepts %j, whose own keys the dependencies hold', (value) => {
    expect(DependentOwnKeys(value)).not.toBeInstanceOf(type.errors)
  })

  // `{ req: {} }` is left out: ArkType reads an inherited `toString` as present (#140).
  it.each([{ dep: { "it's": 1 } }, { dep: { toString: 1 } }])('rejects %j, whose own key needs another', (value) => {
    expect(DependentOwnKeys(value)).toBeInstanceOf(type.errors)
  })
})

describe('object-key-keywords (#131)', () => {
  const passes = (value) => !(KeyChecks(value) instanceof type.errors)
  it.each([{"counted": {"a": 1, "b": 2}}, {"loose": {"x": 1}}, {"dep": {"a": 1, "b": 2}}, {"dep": {"b": 2}}, {"open": {"x": 1}}, {"strings": {"a": "x"}}, {"letters": {"abc": "x"}}])('accepts %j', (value) => {
    expect(passes(value)).toBe(true)
  })

  it.each([{"counted": {"a": 1}}, {"loose": {"x": 1, "y": 2}}, {"dep": {"a": 1}}, {"open": "text"}, {"open": 5}, {"strings": {}}, {"strings": {"a": 1}}, {"letters": {"abc": 1}}, {"letters": {"1": "x"}}])('rejects %j', (value) => {
    expect(passes(value)).toBe(false)
  })
})

describe('additional-beside-allof (#138)', () => {
  const passes = (value) => !(Closed(value) instanceof type.errors)
  // ArkType carries no default, so the defaulted key stays required.
  it.each([{"box": {}, "filled": {}}, {"box": {"a": "x", "b": "y"}, "filled": {}}, {"either": "x", "filled": {}}, {"either": {"a": 1}, "filled": {}}])('accepts %j', (value) => {
    expect(passes(value)).toBe(true)
  })

  it.each([{"box": {"c": 1}, "filled": {}}, {"box": {"a": "x", "c": 1}, "filled": {}}, {"either": {"c": 1}, "filled": {}}, {"filled": {"c": 1}}])('rejects %j', (value) => {
    expect(passes(value)).toBe(false)
  })
})

describe('required-inherited-key (#140)', () => {
  const passes = (value: unknown) => !(Inherited(value) instanceof type.errors)
  it('accepts the keys as own keys', () => {
    expect(passes({ toString: 1, constructor: 2 })).toBe(true)
  })

  it.each([{}, { toString: 1 }, { constructor: 2 }])('rejects %j', (value) => {
    expect(passes(value)).toBe(false)
  })
})

describe('allof-keyword-messages (#145)', () => {
  const summary = (n: unknown) => {
    const result = Messaged({ n })
    return result instanceof type.errors ? result.summary : undefined
  }
  it.each([[10, 'high'], [1, 'low']])('%j reports %j', (n, expected) => {
    expect(summary(n)).toContain(expected)
  })
  it.each([[10, 'low'], [1, 'high']])('%j does not report %j', (n, other) => {
    expect(summary(n)).not.toContain(other)
  })
  it.each([7, 'x'])('accepts %j', (n) => {
    expect(summary(n)).toBeUndefined()
  })
})

describe('proto-key (#161)', () => {
  it('checks a __proto__ property as an own property', () => {
    expect(Proto(JSON.parse('{"__proto__":{"a":"x"}}'))).not.toBeInstanceOf(type.errors)
    expect(Proto(JSON.parse('{"__proto__":{"a":1}}'))).toBeInstanceOf(type.errors)
    expect(Proto({})).toBeInstanceOf(type.errors)
  })

  it('keeps __proto__ an own key of the output, its prototype untouched', () => {
    const out: object = Object(Proto(JSON.parse('{"__proto__":{"a":"x"}}')))
    expect(Object.hasOwn(out, '__proto__')).toBe(true)
    expect(Object.getPrototypeOf(out)).toBe(Object.prototype)
  })
})

describe('open-object-keys (#170)', () => {
const openObjectAccepts = [{ merged: { a: 'x', b: 'y' } }, { open: { a: 'x', extra: 1 } }, { counted: { a: 1, b: 2 } }, { cond: { a: 'x', b: 'y' } }, { cond: { a: 'y' } }]
const openObjectRejects = [{ merged: { a: 'x' } }, { counted: { a: 1 } }, { cond: { a: 'x' } }]

  it.each(openObjectAccepts)('accepts %j', (value) => {
    expect(OpenObjectKeys(value)).not.toBeInstanceOf(type.errors)
  })
  it.each(openObjectRejects)('rejects %j', (value) => {
    expect(OpenObjectKeys(value)).toBeInstanceOf(type.errors)
  })
  it('keeps the undeclared keys of an open object', () => {
    expect(OpenObjectKeys({ open: { a: 'x', extra: 1 } })).toStrictEqual({ open: { a: 'x', extra: 1 } })
  })
})

describe('allof-unicode-keys (#175)', () => {
  it.each([{ abc: 1 }, { é: 2 }, { 'a/b': 'x' }])('accepts %j', (value) => {
    expect(AllofUnicodeKeys(value)).not.toBeInstanceOf(type.errors)
  })

  it.each([{ abc: 'x' }, { '1': 1 }, { 'a/b': 1 }])('rejects %j', (value) => {
    expect(AllofUnicodeKeys(value)).toBeInstanceOf(type.errors)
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
    expect(!(SiblingObjectKeys(value) instanceof type.errors)).toBe(true)
  })

  it.each([
    { bare: { a: 1 } },
    { required: {} },
    { required: { a: 5 } },
    { either: { a: 'x' } },
    { numberOrObject: { a: 1 } },
    { stringOrObject: { a: 1 } },
  ])('rejects %j', (value) => {
    expect(!(SiblingObjectKeys(value) instanceof type.errors)).toBe(false)
  })
})

describe('wire-scope-checks: the same in a scope (#724)', () => {
  it.each([{tags: ['x', 'y']}, {names: ['x']}, {names: ['x', 'y']}, {from: '1', to: '7'}, {to: '1'}])('accepts %j', (value) => {
    expect(!(WireScopeChecks(value) instanceof type.errors)).toBe(true)
  })

  it.each([{tags: ['x']}, {names: ['x', 'y', 'z']}, {names: ['abcd']}, {from: '1', to: '1'}])('rejects %j', (value) => {
    expect(!(WireScopeChecks(value) instanceof type.errors)).toBe(false)
  })
})

describe('pattern-code-points: a pattern reads an emoji as one character (#743)', () => {
  it.each([{}, { one: '😀' }, { one: 'a' }, { few: '😀😀😀' }, { other: '𠮷' }, { solid: '𠮷' }, { names: { '𠮷': 1 } }, { fields: { '𠮷': 'x' } }, { fields: { '𠮷𠮷': 1 } }])('accepts %j', (value) => {
    expect(!(PatternCodePoints(value) instanceof type.errors)).toBe(true)
  })

  it.each([{ one: '😀😀' }, { few: '😀😀😀😀' }, { other: 'a' }, { solid: ' ' }, { names: { '𠮷𠮷': 1 } }, { fields: { '𠮷': 1 } }])('rejects %j', (value) => {
    expect(!(PatternCodePoints(value) instanceof type.errors)).toBe(false)
  })
})

describe('wire-checks: a keyword that holds a schema checks the value read from the text (#724)', () => {
  it.each([{}, {page: '3'}, {size: '9'}, {size: '15'}, {tags: ['x', 'y']}, {ids: ['1', '7']}, {limit: '1'}, {limit: 'true'}, {from: '1', to: '7'}, {to: '1'}])('accepts %j', (value) => {
    expect(!(WireChecks(value) instanceof type.errors)).toBe(true)
  })

  it.each([{page: '1'}, {page: 'x'}, {size: '11'}, {tags: ['x']}, {ids: ['1', '2']}, {limit: '0'}, {from: '1', to: '1'}])('rejects %j', (value) => {
    expect(!(WireChecks(value) instanceof type.errors)).toBe(false)
  })
})

describe('int64-beside-combinator: an int64 beside a combinator stays in the result', () => {
  it.each([{ all: { id: 1, limit: 2 } }, { any: { id: 1, cursor: 'a' } }, { one: { id: 1, limit: 2 } }, { member: { id: 1, limit: 2 } }])('accepts %j', (value) => {
    expect(!(Int64BesideCombinator(value) instanceof type.errors)).toBe(true)
  })

  it.each([{ all: { id: 1 } }, { all: { limit: 2 } }, { any: { id: 1 } }, { one: { limit: 2 } }, { member: { id: 'x', limit: 2 } }])('rejects %j', (value) => {
    expect(!(Int64BesideCombinator(value) instanceof type.errors)).toBe(false)
  })
})

describe('optional-inherited-key (#182)', () => {
  const passes = (value: unknown) => !(OptionalInherited(value) instanceof type.errors)
  it.each([{}, { name: 'a' }, { toString: 'x', valueOf: 1 }])('accepts %j', (value) => {
    expect(passes(value)).toBe(true)
  })

  it.each([{ toString: 1 }, { valueOf: 'x' }, { name: 1 }])('rejects %j', (value) => {
    expect(passes(value)).toBe(false)
  })

  it('names the refused key', () => {
    expect(issues(OptionalInherited({ toString: 1 })).map((issue) => issue.path)).toContainEqual(['toString'])
  })
})

describe('allof key checks name the key (#259)', () => {
  it.each([
    [{ abc: 'x' }, 'abc'],
    [{ '1': 1 }, '1'],
  ])('refuses %j at its key', (value, key) => {
    expect(issues(AllofUnicodeKeys(value)).map((issue) => issue.path)).toContainEqual([key])
  })
})

describe('allof-backreference-keys (#259)', () => {
  it.each([{ aa: 1 }, { bb: 2 }, { aa: 1, bb: 2 }, { cc: 3, dd: 4 }])('accepts %j', (value) => {
    expect(AllofBackreferenceKeys({ foo: value })).not.toBeInstanceOf(type.errors)
  })

  it.each([{ ab: 1 }, { bb: 'x' }, { b: 1 }, { cd: 1 }])('rejects %j', (value) => {
    expect(AllofBackreferenceKeys({ foo: value })).toBeInstanceOf(type.errors)
  })

  it('names the refused key under its parent', () => {
    expect(issues(AllofBackreferenceKeys({ foo: { zz: 1 } })).map((issue) => issue.path)).toContainEqual(['foo', 'zz'])
  })
})

describe('an object with no required key refuses arrays and functions (#168)', () => {
  it.each([[[]], [['hello']], [() => 1]])('refuses %j', (value) => {
    expect(AdditionalConfig(value)).toBeInstanceOf(type.errors)
  })

  it('accepts a plain object', () => {
    expect(AdditionalConfig({ a: 'x' })).not.toBeInstanceOf(type.errors)
  })
})

describe('allof-morph-objects: the guard keeps both sides transforming (#168)', () => {
  it('decodes both int64 keys', () => {
    expect(Both({ a: 1, b: '2' })).toStrictEqual({ a: 1n, b: 2n })
  })

  it('refuses an array', () => {
    expect(Both([])).toBeInstanceOf(type.errors)
  })
})

describe('sibling-object-transform: a transforming combinator is parsed alone (#261)', () => {
  it('checks the sibling key and decodes the int64', () => {
    // ArkType's objects keep undeclared keys, so `a` stays.
    expect(SiblingTransformed({ a: 'x', id: 5 })).toStrictEqual({ a: 'x', id: 5n })
    expect(SiblingTransformed({ id: 5 })).toBeInstanceOf(type.errors)
  })
})

describe('prefix-items-contains: a contains checks a tuple too (#768)', () => {
  it.each([{}, { open: [3] }, { open: [1, 3] }, { rest: [5, 1, 6] }, { closed: [0, 1] }, { ids: [1, 3] }])('accepts %j', (value) => {
    expect(!(PrefixItemsContains(value) instanceof type.errors)).toBe(true)
  })

  it.each([{ open: [] }, { open: [1, 2] }, { rest: [5, 1] }, { closed: [1, 2] }, { closed: [0, 0] }, { ids: [1, 2] }])('rejects %j', (value) => {
    expect(!(PrefixItemsContains(value) instanceof type.errors)).toBe(false)
  })
})

describe('object-type-beside-union: the type holds beside a combinator (#738)', () => {
  it.each([{}, { key: { id: 1 } }, { key: { slug: 'h' } }, { key: { id: 1, slug: 'h' } }, { maybe: null }, { maybe: { id: 1 } }, { both: { id: 1, slug: 'h' } }])('accepts %j', (value) => {
    expect(!(ObjectTypeBesideUnion(value) instanceof type.errors)).toBe(true)
  })

  it.each([{ key: null }, { key: 'x' }, { key: true }, { key: 42 }, { key: [] }, { key: {} }, { maybe: 'x' }, { maybe: [] }, { maybe: {} }, { both: 'x' }, { both: { id: 1 } }])('rejects %j', (value) => {
    expect(!(ObjectTypeBesideUnion(value) instanceof type.errors)).toBe(false)
  })
})

describe('scope-wrappers: readonly and brand inside a scope (#102)', () => {
  it('loads and checks through the scope aliases', () => {
    const out = ScopeWrappers({ list: [{ a: 'x' }, { list: [] }], one: [{ a: 'y' }] })
    if (out instanceof type.errors) throw new Error(out.summary)
    // The wrappers keep their static types: `list` is readonly (checked, never run).
    const _readonly = () => {
      // @ts-expect-error a readonly array has no `push`
      out.list?.push({})
    }
    expect(typeof _readonly).toBe('function')
    expect(ScopeWrappers({ one: [{ a: 1 }] })).toBeInstanceOf(type.errors)
  })

  it.each([{ tags: [1] }, { either: 1 }, { map: { k1: 1 } }])(
    'checks a wrapper in an array, a union and a key check: refuses %j',
    (value) => {
      expect(ScopeWrappers(value)).toBeInstanceOf(type.errors)
    },
  )

  it('accepts the same positions with valid values', () => {
    expect(ScopeWrappers({ tags: ['x'], either: 'n', map: { k1: 'v' } })).not.toBeInstanceOf(type.errors)
  })
})

describe('wire-scope-nullable (#242)', () => {
  it.each(['picked', 'typed', 'either'])('reads %s from its text, null included', (key) => {
    expect(WireScopeNullableQuery({ [key]: '1' })).toStrictEqual({ [key]: 1 })
    expect(WireScopeNullableQuery({ [key]: 'true' })).toStrictEqual({ [key]: true })
    expect(WireScopeNullableQuery({ [key]: 'null' })).toStrictEqual({ [key]: null })
    expect(WireScopeNullableQuery({ [key]: 'x' })).toBeInstanceOf(type.errors)
  })

  it('holds a oneOf to its own members, not to the null of a sibling anyOf', () => {
    expect(WireScopeNullableQuery({ sibling: '1' })).toStrictEqual({ sibling: 1 })
    expect(WireScopeNullableQuery({ sibling: 'null' })).toBeInstanceOf(type.errors)
  })

  it('reads a member that names a scope alias', () => {
    expect(WireScopeNullableQuery({ coded: 'a' })).toStrictEqual({ coded: 'a' })
    expect(WireScopeNullableQuery({ coded: '2' })).toStrictEqual({ coded: 2 })
    expect(WireScopeNullableQuery({ coded: 'c' })).toBeInstanceOf(type.errors)
  })

  it('checks a property named like an Object.prototype member beside an alias', () => {
    expect(WireScopeNullableQuery({ constructor: 'x', fixed: 'a' })).toStrictEqual({
      constructor: 'x',
      fixed: ['a'],
    })
    expect(WireScopeNullableQuery({ fixed: '' })).toBeInstanceOf(type.errors)
  })

  it('reads a branded and a readonly array of an alias', () => {
    expect(WireScopeNullableQuery({ branded: 'a', fixed: ['b'] })).toStrictEqual({
      branded: ['a'],
      fixed: ['b'],
    })
    expect(WireScopeNullableQuery({ branded: 'null' })).toStrictEqual({ branded: null })
    expect(WireScopeNullableQuery({ branded: '' })).toBeInstanceOf(type.errors)
  })
})

describe('wire-scope-enum: an enum read from text is held to a not and an if in the scope (#721)', () => {
  it.each([
    [{ level: '3' }, { level: 3 }],
    [{ step: '2' }, { step: 2 }],
    [{ step: '15' }, { step: 15 }],
  ])('reads %j', (value, expected) => {
    expect(WireScopeEnumQuery(value)).toStrictEqual(expected)
  })

  it.each([{ level: '1' }, { level: '2' }, { level: '4' }, { step: '1' }])('rejects %j', (value) => {
    expect(WireScopeEnumQuery(value)).toBeInstanceOf(type.errors)
  })
})

describe('type-list: a list of types with an array or an object takes each of them (#760)', () => {
  it.each([{}, { tags: 'ab' }, { tags: ['a'] }, { owner: { name: 'a' } }, { owner: 'a' }, { owner: null }, { limit: 1 }, { limit: '' }, { node: [1] }, { node: { id: 1 } }])('accepts %j', (value) => {
    expect(!(TypeList(value) instanceof type.errors)).toBe(true)
  })

  it.each([{ tags: 'a' }, { tags: [1] }, { tags: 1 }, { owner: {} }, { owner: 1 }, { limit: 0 }, { limit: true }, { node: ['a'] }, { node: {} }, { node: 'a' }])('rejects %j', (value) => {
    expect(!(TypeList(value) instanceof type.errors)).toBe(false)
  })
})

describe('items-list (#242)', () => {
  it.each([[[]], [['a']], [['a', 1]], [['a', 1, true, false]]])('valid: %j', (value) => {
    expect(ItemsListPair(value)).toStrictEqual(value)
  })

  it.each([[[1]], [['a', 'b']], [['a', 1, 'c']]])('invalid: %j', (value) => {
    expect(ItemsListPair(value)).toBeInstanceOf(type.errors)
  })
})

describe('int64-required-member: a member that only checks an object merges with its int64 (#800)', () => {
  it.each([{ first: { id: 1 } }, { first: { id: 0 } }, { last: { id: -2 } }, { named: { id: 1 } }, { count: { id: 1, name: 'a' } }, { either: { id: 1 } }, { either: { name: 'a' } }, { nested: { id: 1, name: 'a' } }])('accepts %j', (value) => {
    expect(!(Int64RequiredMember(value) instanceof type.errors)).toBe(true)
  })

  it.each([{ first: {} }, { first: { id: null } }, { last: { id: 'bad' } }, { last: {} }, { named: {} }, { count: { id: 1 } }, { either: {} }, { nested: { id: 1 } }])('rejects %j', (value) => {
    expect(!(Int64RequiredMember(value) instanceof type.errors)).toBe(false)
  })
})

describe('readonly-scope (#285)', () => {
  it('loads and reads a readonly scoped object with a nullable readonly array', () => {
    expect(ReadonlyScope({ label: 'a', tags: ['x'] })).toStrictEqual({ label: 'a', tags: ['x'] })
    expect(ReadonlyScope({ tags: null })).toStrictEqual({ tags: null })
    expect(ReadonlyScope({ tags: [1] })).toBeInstanceOf(type.errors)
  })
})

describe('multiple-of-fraction (#294)', () => {
  it.each([[{ price: 0.3, half: 1.5, tenth: 3, count: 4 }], [{ price: 19.99, half: -0.5, tenth: 0, count: 0 }]])(
    'valid: %j',
    (value) => {
      expect(MultipleOfFraction(value)).toStrictEqual(value)
    },
  )

  it.each([[{ price: 0.005, half: 1, tenth: 1, count: 2 }], [{ price: 1, half: 0.25, tenth: 1, count: 2 }], [{ price: 1, half: 1, tenth: 1, count: 3 }]])(
    'invalid: %j',
    (value) => {
      expect(MultipleOfFraction(value)).toBeInstanceOf(type.errors)
    },
  )
})

describe('object-guard-combinator (#320)', () => {
  it('refuses an array where the fields sit in an untyped allOf member', () => {
    expect(ObjectGuardCombinator({ a: 'x' })).toStrictEqual({ a: 'x' })
    expect(ObjectGuardCombinator([])).toBeInstanceOf(type.errors)
  })
})

describe('shadowed-globals (#320)', () => {
  it('reads Object through globalThis when a schema is named Object', () => {
    expect(ShadowedObject({ a: 'x', b: 1 })).toStrictEqual({ a: 'x', b: 1 })
    expect(ShadowedObject({})).toBeInstanceOf(type.errors)
    expect(ShadowedObject({ a: 'x' })).toBeInstanceOf(type.errors)
  })
})

describe('binary-file-def (#356)', () => {
  it('checks a binary string against the File class, not a $defs entry named File', () => {
    const file = new globalThis.File(['x'], 'x.txt')
    expect(BinaryFileUpload({ blob: file, meta: { name: 'x' } })).not.toBeInstanceOf(type.errors)
    expect(BinaryFileUpload({ blob: { name: 'x' } })).toBeInstanceOf(type.errors)
  })
})

describe('binary-text-keywords (#200)', () => {
  const file = (content: string) => new globalThis.File([content], 'x.txt')

  it.each([
    [{ file: file('') }, true],
    [{ file: file('longer than five characters') }, true],
    [{ file: file('a'), named: file('not x'), attachment: file('longer than five') }, true],
    [{ file: 'text' }, false],
    [{ file: new globalThis.Blob(['a']) }, false],
    [{ file: file('a'), attachment: 'text' }, false],
  ])('checks a File and leaves the text keywords beside it out: %#', (value, accepted) => {
    expect(BinaryTextKeywordsUpload.allows(value)).toBe(accepted)
  })

  it('reports x-error-message for a value that is not a File', () => {
    const out = BinaryTextKeywordsUpload({ file: file('a'), named: ' x ' })
    expect(out instanceof type.errors ? out.summary : out).toBe('named must be Upload a file (was string)')
  })
})

describe('closed-object-messages (#361)', () => {
  const summary = (value: unknown) => {
    const out = ClosedObjectMessages(value)
    return out instanceof type.errors ? out.summary : 'ok'
  }

  it('reports the extra-keys message, or x-error-message, for an undeclared key', () => {
    expect(summary({ own: { a: 'x', b: 1 } })).toContain('no extra keys')
    expect(summary({ fallback: { a: 'x', b: 1 } })).toContain('a bad object')
    expect(summary({ own: { a: 'x' }, fallback: { a: 'x' } })).toBe('ok')
  })

  it('refuses a required key no property declares, as JSON Schema does (#369)', () => {
    expect(summary({ requiredExtra: { a: 'x', b: 1 } })).not.toBe('ok')
  })

  it('reports x-properties-message over the description', () => {
    expect(summary({ described: 5 })).toContain('an object with a')
    expect(summary({ described: 5 })).not.toContain('Described')
  })

  it('reports x-properties-message beside a combinator, whose own failure keeps the description (#368)', () => {
    expect(summary({ besideOneOf: 5 })).toBe('besideOneOf must be an object with a (was a number)')
    expect(summary({ besideOneOf: {} })).toBe('besideOneOf must be Described (was {})')
    expect(summary({ besideOneOf: { a: 'x' } })).toBe('ok')
    expect(summary({ besideClosed: 5 })).toContain('an object with a')
    expect(summary({ besideClosed: 5 })).not.toContain('Described')
    expect(summary({ besideClosed: {} })).toContain('Described')
    expect(summary({ besideClosed: { a: 'x' } })).toBe('ok')
    expect(summary({ besideTransform: { a: 1 } })).toBe(
      'besideTransform must be an object with a (was {"a":1})',
    )
    expect(summary({ besideTransform: { a: 'x', b: '2' } })).toBe('ok')
  })
})

describe('combinator-beside (#321)', () => {
  const passes = (value: unknown) => !(Beside(value) instanceof type.errors)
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

describe('allof-shadowed-key (#378)', () => {
  const passes = (value: unknown) => !(Shadowed(value) instanceof type.errors)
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
  const passes = (value: unknown) => !(Unevaluated(value) instanceof type.errors)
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
  const passes = (value: unknown) => !(UnionKeys(value) instanceof type.errors)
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
  const passes = (value: unknown) => !(InnerDefault(value) instanceof type.errors)
  it.each([{}, { p: {} }, { p: { b: 'x' } }])('accepts %j', (value) => {
    expect(passes(value)).toBe(true)
  })

  it('rejects a mistyped key', () => {
    expect(passes({ p: { b: 1 } })).toBe(false)
  })
})

describe('wire-query: an enum of strings and numbers reads each text as its member (#217)', () => {
  it.each([['1', 1], ['2', 2], ['none', 'none'], ['3', '3']])('reads %j as %j', (text, value) => {
    expect(WireQuery({ page: '1', level: text })).toStrictEqual({ page: 1, level: value })
  })
  it('refuses a text no member spells', () => {
    expect(WireQuery({ page: '1', level: '4' }) instanceof type.errors).toBe(true)
  })
})

describe('wire-enum-shadowed: a member a string member spells (#292)', () => {
  it.each([
    ['1', '1'],
    ['2', 2],
  ])('reads %j as %j', (text, value) => {
    expect(
      WireEnumShadowed({ level: text, ref: text, wrapped: text, union: text }),
    ).toStrictEqual({ level: value, ref: value, wrapped: value, union: value })
  })
  it('reads the text "true" as the string member', () => {
    expect(WireEnumShadowed({ flag: 'true' })).toStrictEqual({ flag: 'true' })
  })
})

describe('wire-allof-default: a default in an allOf member of its own (#406)', () => {
  it('reads the text', () => {
    expect(WireAllOfDefault({ page: '2', level: '2' })).toStrictEqual({ page: 2, level: 2 })
  })
})

describe('wire-enum-int64: a 64-bit enum of strings and numbers (#407)', () => {
  it('reads each number text as the bigint its member is', () => {
    expect(WireEnumInt64({ rank: '-1', count: '0' })).toStrictEqual({ rank: -1n, count: 0n })
  })
  it('reads the other texts as their members', () => {
    expect(WireEnumInt64({ rank: 'none', count: 'true' })).toStrictEqual({
      rank: 'none',
      count: true,
    })
  })
  it('refuses a text no member spells', () => {
    expect(WireEnumInt64({ rank: '3' }) instanceof type.errors).toBe(true)
  })
})

describe('wire-const-union: a union of consts reads each text as its first member (#409)', () => {
  it('reads each text as the first member that takes it', () => {
    expect(WireConstUnion({ level: '1', flag: 'true', mode: '1' })).toStrictEqual({
      level: '1',
      flag: 'true',
      mode: 1,
    })
    expect(WireConstUnion({ level: '2', flag: 'yes' })).toStrictEqual({ level: 2, flag: true })
  })
  it('refuses a text no member reads', () => {
    expect(WireConstUnion({ level: '3' }) instanceof type.errors).toBe(true)
  })
})

describe('wire-default-reader: a default beside a $ref, an allOf or an array (#415)', () => {
  it('reads the text where the reader reads text, and the value where it takes it', () => {
    expect(WireDefaultReader({ count: 2, limit: 20, page: '2', ids: ['3'] })).toStrictEqual({
      count: 2,
      limit: 20,
      page: 2,
      ids: [3],
    })
  })

  it('refuses text where an allOf member reads the value (#428)', () => {
    expect(WireDefaultReader({ limit: '20' })).toBeInstanceOf(type.errors)
  })
})

describe('keywords-beside-combinator: every keyword beside a combinator holds (#740)', () => {
  it.each([{}, { nickname: 'abc' }, { code: 'abc' }, { code: null }, { count: 3 }, { list: ['a', 'b'] }, { list: null }, { unit: 'a' }, { kind: 'a' }, { owner: 1 }, { owner: [1, 2] }])('accepts %j', (value) => {
    expect(!(KeywordsBesideCombinator(value) instanceof type.errors)).toBe(true)
  })

  it.each([{ nickname: 'abcd' }, { code: 'x' }, { count: 9 }, { list: ['a'] }, { list: [1, 2] }, { unit: 'x' }, { kind: 'x' }, { owner: [1] }])('rejects %j', (value) => {
    expect(!(KeywordsBesideCombinator(value) instanceof type.errors)).toBe(false)
  })
})

describe('scope-wrapped-definitions: a branded or readonly definition is checked where it is named (#727)', () => {
  it.each([{}, { tags: ['a'] }, { author: { name: 'n', tags: [] } }, { related: [1] }])('accepts %j', (value) => {
    expect(!(WrappedDefinitions(value) instanceof type.errors)).toBe(true)
  })

  it.each([{ tags: [''] }, { author: {} }, { author: { name: 'n', tags: [1] } }, { related: ['a'] }])('rejects %j', (value) => {
    expect(!(WrappedDefinitions(value) instanceof type.errors)).toBe(false)
  })
})

describe('wire-const-union-ref-enum: a $ref or one-value enum member reads as its const (#421)', () => {
  it('reads each text as the first member that takes it', () => {
    expect(
      WireConstUnionRefEnum({ level: '1', rank: '1', mode: '1', flag: 'true' }),
    ).toStrictEqual({ level: '1', rank: '1', mode: '1', flag: 'true' })
    expect(WireConstUnionRefEnum({ rank: '2', flag: 'yes' })).toStrictEqual({
      rank: 2,
      flag: true,
    })
  })
  it('refuses a text no member reads', () => {
    expect(WireConstUnionRefEnum({ level: '2' }) instanceof type.errors).toBe(true)
  })
})

describe('wire-const-union-mixed: a union of consts and other members reads in member order (#423)', () => {
  it('reads each text as the first member that takes it', () => {
    expect(WireConstUnionMixed({ level: '1', rank: '1', count: '1', flag: '1' })).toStrictEqual({
      level: '1',
      rank: '1',
      count: '1',
      flag: true,
    })
    expect(
      WireConstUnionMixed({ level: 'yes', rank: '2', count: '2', flag: 'no' }),
    ).toStrictEqual({ level: true, rank: 2, count: 2, flag: false })
    expect(WireConstUnionMixed({ count: 'none' })).toStrictEqual({ count: 'none' })
  })
  it('refuses a text no member reads', () => {
    expect(WireConstUnionMixed({ level: '2' }) instanceof type.errors).toBe(true)
    expect(WireConstUnionMixed({ flag: '2' }) instanceof type.errors).toBe(true)
  })
})

describe('object-default-keys: an object default keeps the keys of every part (#763)', () => {
  it.each([{}, { paging: { page: 1, cursor: 'a' } }, { all: { page: 1, limit: 2 } }, { members: { page: 1, limit: 2 } }])('accepts %j', (value) => {
    expect(!(ObjectDefaultKeys(value) instanceof type.errors)).toBe(true)
  })

  it.each([{ paging: { page: 1 } }, { paging: { limit: 1 } }, { all: { page: 1 } }, { members: { limit: 1 } }])('rejects %j', (value) => {
    expect(!(ObjectDefaultKeys(value) instanceof type.errors)).toBe(false)
  })
})

describe('scope-wrapped-definitions: a branded or readonly definition is checked where it is named (#727)', () => {
  it.each([{}, { tags: ['a'] }, { author: { name: 'n', tags: [] } }, { related: [1] }])('accepts %j', (value) => {
    expect(!(WrappedDefinitions(value) instanceof type.errors)).toBe(true)
  })

  it.each([{ tags: [''] }, { author: {} }, { author: { name: 'n', tags: [1] } }, { related: ['a'] }])('rejects %j', (value) => {
    expect(!(WrappedDefinitions(value) instanceof type.errors)).toBe(false)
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
    expect(PatternEngines.allows({ [key]: value })).toBe(accepted)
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
    expect(RefSiblings.allows({ [key]: value })).toBe(accepted)
  })
})

// #316: ArkType reads a declared key through the prototype chain, so a missing key named
// like an `Object.prototype` member is refused for the inherited member's type.
describe('required-inherited-typed: a missing required key named like a prototype member (#316)', () => {
  it('accepts the key as an own key of its type', () => {
    expect(TypedInherited.allows({ toString: 'a', count: 1 })).toBe(true)
  })

  it.each([{}, { count: 1 }, { toString: 1, count: 1 }])('rejects %j', (value) => {
    expect(TypedInherited.allows(value)).toBe(false)
  })

  it('reports the missing key at its path, as the type of the inherited member', () => {
    expect(issues(TypedInherited({ count: 1 }))).toStrictEqual([
      { path: ['toString'], code: 'domain', message: 'toString must be a string (was an object)' },
    ])
  })

  it('reports a missing key of any other name as missing', () => {
    expect(issues(TypedInherited({ toString: 'a' }))).toStrictEqual([
      { path: ['count'], code: 'required', message: 'count must be a number (was missing)' },
    ])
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
    expect(Untyped.allows({ [key]: value })).toBe(accepted)
  })
})

// #323: a definition that reaches itself is not wrapped in the readonly thunk, which
// resolved itself again and overflowed the stack on first use.
describe('readonly-recursive: the readonly option on a document with a recursive definition (#323)', () => {
  it.each([
    [{}],
    [{ root: { name: 'a' } }],
    [{ root: { name: 'a', children: [{ name: 'b', children: [{ name: 'c' }] }] } }],
    [{ label: { text: 't' } }],
  ])('accepts %j', (value) => {
    expect(ReadonlyTree.allows(value)).toBe(true)
  })

  it.each([
    [{ root: {} }],
    [{ root: { name: 'a', children: [{ name: 1 }] } }],
    [{ label: { text: 1 } }],
  ])('rejects %j', (value) => {
    expect(ReadonlyTree.allows(value)).toBe(false)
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
  ])('%s: %j is accepted: %s', (key, value, accepted) => {
    expect(Tuples.allows({ [key]: value })).toBe(accepted)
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
    expect(AllOfSiblings.allows({ [key]: value })).toBe(accepted)
  })

  it('accepts an object that leaves every property out', () => {
    expect(AllOfSiblings.allows({})).toBe(true)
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
    expect(UnionBesideType.allows({ [key]: value })).toBe(accepted)
  })

  it.each([
    ['ab', 'code must be a code (was "ab")'],
    [42, 'code must be a code (was a number)'],
  ])('code: %j reports the message the node gives', (code, message) => {
    expect(issues(UnionBesideType({ code }))).toStrictEqual([
      { path: ['code'], code: 'union', message },
    ])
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
    expect(Conditional.allows({ [key]: value })).toBe(accepted)
  })
})

describe('allof-int64-integer: a plain integer member beside a 64-bit one reads the same bigint (#402)', () => {
  const read = ((input: unknown) => { const r = Amounts(input); return r instanceof type.errors ? null : r })

  it.each([
    [{}, {}],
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

describe('allof-decoded-checks: a keyword beside a 64-bit reference reads the decoded value (#296)', () => {
  const read = (input: unknown) => {
    const r = DecodedChecksOrder(input)
    return r instanceof type.errors ? r.summary : r
  }

  it.each([
    [{ id: 7 }, { id: 7n }],
    [{ id: '7' }, { id: 7n }],
    [{ id: 3 }, 'id must be valid according to an anonymous predicate (was 3n)'],
    [{ id: '3' }, 'id must be valid according to an anonymous predicate (was 3n)'],
    [{ id: 7, bounded: '9' }, { id: 7n, bounded: 9n }],
    [{ id: 7, bounded: '3' }, 'bounded must be at least 5 (was 3n)'],
    [{ id: 7, bounded: '10' }, 'bounded must be valid according to an anonymous predicate (was 10n)'],
    [{ id: 7, name: 'abc' }, { id: 7n, name: 'abc' }],
  ])('reads %j', (input, expected) => {
    expect(read(input)).toStrictEqual(expected)
  })

  it('refuses a name over its length', () => {
    expect(DecodedChecksOrder({ id: 7, name: 'abcd' }) instanceof type.errors).toBe(true)
  })
})

describe('readonly-root-cycle: so does one with the readonly option (#726)', () => {
  it.each([{ name: 'a' }, { name: 'a', folders: [{ name: 'b' }] }])('accepts %j', (value) => {
    expect(!(ReadonlyRootCycle(value) instanceof type.errors)).toBe(true)
  })

  it.each([{}, { name: 'a', folders: [{ name: '' }] }])('rejects %j', (value) => {
    expect(!(ReadonlyRootCycle(value) instanceof type.errors)).toBe(false)
  })
})

describe('self-reference: a root that refers to itself loads (#726)', () => {
  it.each([{}, { children: [] }, { children: [{ children: [] }] }])('accepts %j', (value) => {
    expect(!(SelfReference(value) instanceof type.errors)).toBe(true)
  })

  it.each([{ children: [1] }, { children: [{ children: 1 }] }])('rejects %j', (value) => {
    expect(!(SelfReference(value) instanceof type.errors)).toBe(false)
  })
})

describe('ref-array-items: an array beside a $ref applies with the reference (#432)', () => {
  it.each([
    [{ ids: [1, 2] }, true],
    [{ ids: [0] }, false],
    [{ ids: [1, 2, 3, 4] }, false],
    [{ ids: 'x' }, false],
  ])('%j is accepted: %s', (input, accepted) => {
    expect(Batch.allows(input)).toBe(accepted)
  })
})

describe('wire-union-ref-morph: a union whose morph members sit behind $refs (#430)', () => {
  it('reads the text in member order', () => {
    expect(WireUnionRefMorph({ level: '1', rank: '1', name: '1' })).toStrictEqual({
      level: '1',
      rank: '1',
      name: '1',
    })
    expect(WireUnionRefMorph({ rank: '2', name: 'word' })).toStrictEqual({ rank: 2, name: 'word' })
  })

  it('refuses a text no member reads', () => {
    expect(WireUnionRefMorph({ rank: '3' })).toBeInstanceOf(type.errors)
    expect(WireUnionRefMorph({ name: 'ab' })).toBeInstanceOf(type.errors)
  })
})

describe('string-length-code-points: minLength / maxLength count characters, not UTF-16 units (#296, #588)', () => {
  it.each([{ max: '😀' }, { min: '😀a' }, { nonEmpty: '😀' }, { empty: '' }, { exact: '😀😀' }, { messages: '😀😀😀' }, { member: '😀' }])('accepts %j', (value) => {
    expect(!(CodePointLengths(value) instanceof type.errors)).toBe(true)
  })

  it.each([{ max: 'ab' }, { max: '😀😀' }, { min: '😀' }, { nonEmpty: '' }, { empty: 'a' }, { exact: '😀' }, { exact: 'abc' }, { messages: '😀' }, { messages: 'abcd' }, { member: 'ab' }])('rejects %j', (value) => {
    expect(!(CodePointLengths(value) instanceof type.errors)).toBe(false)
  })
})

describe("library-errors: a failed check reports ArkType's own error (#595)", () => {
  it.each<[string, string, unknown]>([
    ['min', 'big must be at least 5 (was 1n)', { big: 1n }],
    ['max', 'big must be at most 10 (was 20n)', { big: 20n }],
    ['divisor', 'big must be a multiple of 5 (was 7n)', { big: 7n }],
    ['min', 'rate must be at least 1 (was 0)', { rate: 0 }],
    ['divisor', 'rate must be a multiple of 0.5 (was 1.25)', { rate: 1.25 }],
    ['minLength', 'tags must be at least length 2 (was 1)', { tags: ['a'] }],
    // The schema's own message, where it gives one.
    ['predicate', 'rate must be too big (was 10)', { rate: 10 }],
    // A check ArkType has no error for is a bare predicate, reported in ArkType's words.
    ['predicate', 'name must be valid according to an anonymous predicate (was "b")', { name: 'b' }],
  ])('%s: %s', (code, message, value) => {
    const result = LibraryErrors(value as never)
    expect(issues(result).map((issue) => [issue.code, issue.message])).toStrictEqual([
      [code, message],
    ])
  })

  it('accepts a value every check holds', () => {
    expect(
      LibraryErrors({ big: 5n, rate: 1.5, tags: ['a', 'b'], name: 'ab' }) instanceof type.errors,
    ).toBe(false)
  })
})

describe('not-keywords: a not is refused only by a value its whole schema takes (#591)', () => {
  it.each([{ short: 'ab' }, { short: 5 }, { name: 'x' }, { small: -1 }, { small: 'x' }])('accepts %j', (value) => {
    expect(!(NotKeywords(value) instanceof type.errors)).toBe(true)
  })

  it.each([{ short: 'a' }, { short: '' }, { name: 'root' }, { small: 0 }, { small: 3 }])('rejects %j', (value) => {
    expect(!(NotKeywords(value) instanceof type.errors)).toBe(false)
  })
})

describe('conditional-scalar: if / then / else hold on a string, a number and an array (#592)', () => {
  it.each([{ code: 'x' }, { code: 'ab' }, { level: 10 }, { level: 2 }, { tags: [1] }, { tags: [1, 2] }])('accepts %j', (value) => {
    expect(!(ScalarConditionals(value) instanceof type.errors)).toBe(true)
  })

  it.each([{ code: 'a' }, { code: '' }, { level: 11 }, { level: 4 }, { tags: [] }])('rejects %j', (value) => {
    expect(!(ScalarConditionals(value) instanceof type.errors)).toBe(false)
  })
})

describe('conditional-untyped: if / then / else hold for a value of any type (#723)', () => {
  it.each([{}, { amount: '12' }, { amount: 0 }, { size: 'xl' }, { size: 1 }, { note: 'ab' }, { note: 1 }, { note: null }, { contact: 'a' }, { contact: { phone: '110' } }])('accepts %j', (value) => {
    expect(!(UntypedConditionals(value) instanceof type.errors)).toBe(true)
  })

  it.each([{ amount: 'a' }, { amount: '' }, { amount: -1 }, { amount: true }, { size: 20 }, { size: 'm' }, { note: 'a' }, { contact: {} }, { contact: { phone: '1' } }, { contact: 1 }])('rejects %j', (value) => {
    expect(!(UntypedConditionals(value) instanceof type.errors)).toBe(false)
  })

  const message = (value: unknown) => {
    const out = UntypedConditionals(value)
    return out instanceof type.errors ? out.summary : 'ok'
  }

  it.each<[unknown, string]>([
    [{ amount: 'a' }, 'amount must be digits only (was "a")'],
    [{ amount: -1 }, 'amount must be not below zero (was -1)'],
  ])('%j reports %j', (value, expected) => {
    expect(message(value)).toBe(expected)
  })
})

describe('not-beside-combinator: a not holds with the combinator beside it (#723)', () => {
  it.each([{}, { code: 'admin' }, { code: 1 }, { name: 'ab' }, { pet: { meow: 'm' } }, { pet: { bark: 'b', age: 1 } }, { id: 1 }, { id: true }])('accepts %j', (value) => {
    expect(!(Exclusions(value) instanceof type.errors)).toBe(true)
  })

  it.each([{ code: 'root' }, { code: true }, { name: 'xy' }, { name: 'a' }, { pet: { meow: 'm', moo: 1 } }, { pet: {} }, { id: 0 }, { id: false }, { id: 'a' }])('rejects %j', (value) => {
    expect(!(Exclusions(value) instanceof type.errors)).toBe(false)
  })

  const message = (value: unknown) => {
    const out = Exclusions(value)
    return out instanceof type.errors ? out.summary : 'ok'
  }

  it.each<[unknown, string]>([
    // ArkType reports what each member of a union misses.
    [{ pet: { meow: 'm', moo: 1 } }, 'pet.bark must be a string (was missing) or pet must be a cow is no pet (was {"meow":"m","moo":1})'],
  ])('%j reports %j', (value, expected) => {
    expect(message(value)).toBe(expected)
  })
})

describe('false-schema: a property or definition whose schema is false takes no value (#649)', () => {
  it.each([{ name: 'A' }])('accepts %j', (value) => {
    expect(!(FalseSchema(value) instanceof type.errors)).toBe(true)
  })

  it.each([{ name: 'A', legacyId: 42 }, { name: 'A', legacyId: null }, { name: 'A', coupon: 'SAVE' }, {}, { name: 'A', extra: 1 }])('rejects %j', (value) => {
    expect(!(FalseSchema(value) instanceof type.errors)).toBe(false)
  })
})

describe('not-beside-keywords: the keywords beside a not hold without a type (#653)', () => {
  it.each([{ contact: { name: 'A' } }, { method: { name: 'A' } }, { method: { name: 'A', email: 'e' } }, { code: 'abc' }, { code: 1 }])('accepts %j', (value) => {
    expect(!(Contacts(value) instanceof type.errors)).toBe(true)
  })

  it.each([{ contact: {} }, { contact: { name: 1 } }, { contact: null }, { method: { email: 'e' } }, { method: { name: 'A', email: 'e', phone: 'p' } }, { code: 'a' }, { code: 'ab' }])('rejects %j', (value) => {
    expect(!(Contacts(value) instanceof type.errors)).toBe(false)
  })
})

describe('ref-in-not: a not that holds a $ref is checked, beside null, an enum and a brand too (#721)', () => {
  it.each([{}, { owner: { team: 'ops' } }, { owner: 'core' }, { reviewer: null }, { reviewer: {} }, { title: "it's open" }, { title: 'closed' }, { labels: [] }, { labels: ['abc', 'a'] }])('accepts %j', (value) => {
    expect(!(RefInNot(value) instanceof type.errors)).toBe(true)
  })

  it.each([{ owner: { team: 'core' } }, { reviewer: { team: 'docs' } }, { title: 'ab' }, { title: 'open' }, { labels: ['a', 'ab'] }])('rejects %j', (value) => {
    expect(!(RefInNot(value) instanceof type.errors)).toBe(false)
  })
})

describe('ref-in-conditional: an if that is a $ref is checked, beside null and an enum too (#721)', () => {
  it.each([{}, { code: null }, { code: 'x' }, { code: 'abc' }, { size: "child's" }, { size: 'xs' }, { size: 'large' }])('accepts %j', (value) => {
    expect(!(RefInConditional(value) instanceof type.errors)).toBe(true)
  })

  it.each([{ code: '' }, { code: 'a' }, { code: 'ab' }, { size: 's' }, { size: 'xl' }])('rejects %j', (value) => {
    expect(!(RefInConditional(value) instanceof type.errors)).toBe(false)
  })
})

describe('oneof-beside-anyof: a oneOf and an anyOf on one object both apply (#643)', () => {
  it.each([{ email: 'a', first: 'A' }, { phone: 'b', last: 'L' }, { email: 'a', first: 'A', last: 'L' }])('accepts %j', (value) => {
    expect(!(Contact(value) instanceof type.errors)).toBe(true)
  })

  // Only Zod's `z.xor` holds a value to one member of the oneOf, so a value with both keys is
  // not among the rejected rows here.

  it.each([{ email: 'a' }, { phone: 'b' }, { first: 'A' }, {}, { email: 1, first: 'A' }])('rejects %j', (value) => {
    expect(!(Contact(value) instanceof type.errors)).toBe(false)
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
    expect(!(UniqueBatch(value) instanceof type.errors)).toBe(true)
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
    expect(!(UniqueBatch(value) instanceof type.errors)).toBe(false)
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
    expect(!(UnevaluatedOrder(value) instanceof type.errors)).toBe(true)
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
    expect(!(UnevaluatedOrder(value) instanceof type.errors)).toBe(false)
  })
})

describe('wire-union-keywords: a keyword beside a union checks the value the union reads from the text (#845)', () => {
  it.each([{}, { count: '3' }, { count: '5' }, { rank: '2' }, { rank: 'true' }, { code: '123456' }, { code: 'abc' }, { level: '3' }, { level: 'high' }])('accepts %j', (value) => {
    expect(!(WireUnionKeywords(value) instanceof type.errors)).toBe(true)
  })

  it.each([{ count: '9' }, { count: '0' }, { rank: '6' }, { code: 'abcd' }, { level: '9' }])('rejects %j', (value) => {
    expect(!(WireUnionKeywords(value) instanceof type.errors)).toBe(false)
  })
})

describe('param-json-content-text: text that is not JSON is an issue, never the value checked (#872)', () => {
  it('reads the JSON text of a string', () => {
    expect(ParamJsonContentText('"abc"')).toBe('abc')
  })

  it.each(['abc', '', '{', '123'])('rejects %j', (value) => {
    expect(!(ParamJsonContentText(value) instanceof type.errors)).toBe(false)
  })
})

describe('param-json-content-defs: a definition reads the JSON value, not text (#876)', () => {
  it.each<[string, unknown]>([
    ['{"name":"abc"}', { name: 'abc' }],
    ['{"name":"123"}', { name: '123' }],
    ['{"count":5}', { count: 5 }],
  ])('reads %s', (text, expected) => {
    expect(ParamJsonContentDefs(text)).toStrictEqual(expected)
  })

  it.each(['{"count":"5"}', '{"name":1}', 'abc'])('rejects %j', (value) => {
    expect(!(ParamJsonContentDefs(value) instanceof type.errors)).toBe(false)
  })
})

describe('param-json-content-empty: an empty value stands for an absent one (#873)', () => {
  it('reads the JSON text', () => {
    expect(ParamJsonContentEmpty('[1,2]')).toStrictEqual([1, 2])
  })

  it.each(['', 'abc', '["1"]'])('rejects %j', (value) => {
    expect(!(ParamJsonContentEmpty(value) instanceof type.errors)).toBe(false)
  })
})

describe('param-json-content-property: a property read as JSON takes its value or its text (#873)', () => {
  it.each<[unknown, unknown]>([
    [{ filter: '{"q":"a"}' }, { filter: { q: 'a' } }],
    [{ filter: { q: 'a' } }, { filter: { q: 'a' } }],
  ])('reads %j', (value, expected) => {
    expect(ParamJsonContentProperty(value)).toStrictEqual(expected)
  })

  it.each([{ filter: 'abc' }, { filter: '{"q":1}' }])('rejects %j', (value) => {
    expect(!(ParamJsonContentProperty(value) instanceof type.errors)).toBe(false)
  })
})

describe('param-json-content-self: a schema read as JSON that refers to itself (#873 review)', () => {
  it('reads the JSON text', () => {
    expect(ParamJsonContentSelf('{"label":"a","next":{"label":"b"}}')).toStrictEqual({ label: 'a', next: { label: 'b' } })
  })

  it.each(['abc', '{"next":{"label":1}}'])('rejects %j', (value) => {
    expect(!(ParamJsonContentSelf(value) instanceof type.errors)).toBe(false)
  })
})

describe('param-json-content-cycle: a property read as JSON whose definition refers back to the root (#873 review)', () => {
  it('reads the JSON text', () => {
    expect(ParamJsonContentCycle({ filter: '{"x":"a","back":{"q":"b"}}' })).toStrictEqual({ filter: { x: 'a', back: { q: 'b' } } })
  })

  it.each([{ filter: 'abc' }, { filter: '{"x":1}' }])('rejects %j', (value) => {
    expect(!(ParamJsonContentCycle(value) instanceof type.errors)).toBe(false)
  })
})
