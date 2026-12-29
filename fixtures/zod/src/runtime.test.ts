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
import { OrderSchema as RootNameCollision } from '../root-name-collision/output.ts'
import { EnvelopeSchema as RootNameDistinct } from '../root-name-distinct/output.ts'
import { NodeSchema as RootNameCollisionCyclic } from '../root-name-collision-cyclic/output.ts'
import { NodeSchema as RootRefInDefinition } from '../root-ref-in-definition/output.ts'
import { SettingSchema as CompositeValues } from '../composite-values/output.ts'
import { AnimalSchema as RootReadByDefinition } from '../root-read-by-definition/output.ts'
import { RegistrySchema as DefinitionNamedSchema } from '../definition-named-schema/output.ts'
import { AccountHolderSchema as DefinitionNames } from '../definition-names/output.ts'
import { OwnerSchema as EscapedRefNames } from '../ref-escaped-names/output.ts'
import { LabelSchema as StringLiterals } from '../string-literals/output.ts'
import { RankedSchema as EnumInt64MixedBody } from '../enum-int64-mixed-body/output.ts'
import { UploadSchema as BinaryStringKeywords } from '../binary-string-keywords/output.ts'
import { FallbacksSchema as MessageFallbacks } from '../message-fallbacks/output.ts'
import { ExtrasSchema as AdditionalBesideIssues } from '../additional-beside-issues/output.ts'
import { LengthsSchema as CodePointLengths } from '../string-length-code-points/output.ts'
import { NamedSchema as InheritedNameKeys } from '../inherited-name-keys/output.ts'
import { KeysSchema as UntypedKeywordMessages } from '../untyped-keyword-messages/output.ts'
import { IdsSchema as Int64ArrayDefault } from '../int64-array-default/output.ts'
import * as z from 'zod'
import { UserSchema as DefsUser } from '../$defs/output.ts'
import { ConfigSchema as AdditionalPropertiesConfig } from '../additional-properties/output.ts'
import { BoundedSchema as Bounded } from '../allof-keyword/output.ts'
import { ChoiceSchema as EnumBesideKeywords } from '../enum-beside-keywords/output.ts'
import { RequestSchema as ObjectErrorMessage } from '../object-error-message/output.ts'
import { MessagedSchema as Messaged } from '../allof-keyword-messages/output.ts'
import { LimitsSchema as Limits } from '../bigint-defaults/output.ts'
import { AmountSchema as Amount } from '../not-int64/output.ts'
import { CommandSchema as ConstMember } from '../const-member/output.ts'
import { FiltersSchema as Filters } from '../object-default/output.ts'
import { FormSchema as MessageFunction } from '../message-function/output.ts'
import { HeadersSchema as Headers } from '../param-header-array/output.ts'
import { MetadataSchema as Metadata } from '../pattern-hex/output.ts'
import { CombinedSchema as Combined } from '../allof/output.ts'
import { UploadSchema as NotUndeclaredKey } from '../not-undeclared-key/output.ts'
import { FilterSchema as ParamDeepObjectFilter } from '../param-deep-object/output.ts'
import { BatchSchema as ListBesideObjectKeywords } from '../list-beside-object-keywords/output.ts'
import { RequestSchema as RequiredUndeclaredKey } from '../required-undeclared-key/output.ts'
import { RequestSchema as KeywordOwnIssues } from '../keyword-own-issues/output.ts'
import { RequestSchema as TupleItemsMessage } from '../tuple-items-message/output.ts'
import { IdsSchema as ParamFormNoExplodeIds } from '../param-form-no-explode/output.ts'
import { PayloadSchema as ParamJsonContentPayload } from '../param-json-content/output.ts'
import { FilterSchema as ParamJsonContentDefs } from '../param-json-content-defs/output.ts'
import { QuerySchema as ParamJsonContentText } from '../param-json-content-text/output.ts'
import { IdsSchema as ParamJsonContentEmpty } from '../param-json-content-empty/output.ts'
import { SearchSchema as ParamJsonContentProperty } from '../param-json-content-property/output.ts'
import { NodeSchema as ParamJsonContentSelf } from '../param-json-content-self/output.ts'
import { SearchSchema as ParamJsonContentCycle } from '../param-json-content-cycle/output.ts'
import { FormatsSchema as StringFormats } from '../string-formats/output.ts'
import { QuerySchema as WireQuery } from '../wire-query/output.ts'
import { QuerySchema as WireEnumShadowed } from '../wire-enum-shadowed/output.ts'
import { PatternSchema as PatternUnicodeFlag } from '../pattern-unicode-flag/output.ts'
import { QuerySchema as WireAllOfDefault } from '../wire-allof-default/output.ts'
import { QuerySchema as WireEnumInt64 } from '../wire-enum-int64/output.ts'
import { QuerySchema as WireConstUnion } from '../wire-const-union/output.ts'
import { QuerySchema as WireConstUnionMixed } from '../wire-const-union-mixed/output.ts'
import { BatchSchema as NotAnyValue } from '../not-any-value/output.ts'
import { QuerySchema as WireDefaultReader } from '../wire-default-reader/output.ts'
import { QuerySchema as WireChecks } from '../wire-checks/output.ts'
import { QuerySchema as WireUnionKeywords } from '../wire-union-keywords/output.ts'
import { QuerySchema as WireConstUnionRefEnum } from '../wire-const-union-ref-enum/output.ts'
import { OrderSchema as Int64InnerChecks } from '../int64-inner-checks/output.ts'
import { FilterSchema as WireAllOfConditions } from '../wire-all-of-conditions/output.ts'
import { SearchSchema as WireAllOfRoot } from '../wire-all-of-root/output.ts'
import { BatchSchema as Int64RefChecks } from '../int64-ref-checks/output.ts'
import { FilterSchema as DiscriminatorOwnValuesFilter } from '../discriminator-own-values/output.ts'
import { Schema as UnevaluatedBranchesSchema } from '../unevaluated-branches/output.ts'
import { Schema as PropertyNamesEnumSchema } from '../property-names-enum/output.ts'
import { QuerySchema as WireNumberQuery } from '../wire-number/output.ts'
import { GlyphSchema as PatternCodePoints } from '../pattern-code-points/output.ts'
import { RequestSchema as Int64BesideCombinator } from '../int64-beside-combinator/output.ts'
import { MergedSchema as Merged } from '../allof-message/output.ts'
import { StringOrNumberSchema as StringOrNumber } from '../anyof/output.ts'
import { BrandedTypesSchema as BrandedTypes } from '../brand/output.ts'
import { ASchema as CircularA } from '../circular/output.ts'
import { ASchema as DefinitionsA } from '../definitions/output.ts'
import { AnimalSchema as DiscriminatedAnimal } from '../discriminated-union/output.ts'
import { LookupSchema as ObjectTypeBesideUnion } from '../object-type-beside-union/output.ts'
import { UserSchema as ErrorMessagesUser } from '../error-messages/output.ts'
import { CodeSchema as LengthMessageCode } from '../length-message/output.ts'
import { RowSchema as PrefixItemsContains } from '../prefix-items-contains/output.ts'
import { UserSchema as MetaUser } from '../meta/output.ts'
import { RequestSchema as Int64RequiredMember } from '../int64-required-member/output.ts'
import { OrderSchema as NestedOrder } from '../nested/output.ts'
import { NotStringSchema as NotString } from '../not/output.ts'
import { SearchSchema as TypeList } from '../type-list/output.ts'
import { ShapeSchema as Shape } from '../oneof/output.ts'
import { ConfigSchema as ReadonlyConfig } from '../readonly/output.ts'
import { Schema as SelfRefSchema } from '../self-reference/output.ts'
import { PatternsSchema as PatternEngines } from '../pattern-engines/output.ts'
import { TuplesSchema as Tuples } from '../prefix-items-shape/output.ts'
import { ListsSchema as Lists } from '../items-list/output.ts'
import { BesideSchema as AllOfSiblings } from '../allof-siblings/output.ts'
import { BesideSchema as UnionBesideType } from '../union-beside-type/output.ts'
import { ConditionalSchema as Conditional } from '../conditional-beside/output.ts'
import { CounterSchema as BigintNumberCounter } from '../bigint-number-type/output.ts'
import { ProfileSchema as KeywordsBesideCombinator } from '../keywords-beside-combinator/output.ts'
import { AmountsSchema as Amounts } from '../allof-int64-integer/output.ts'
import { DigitsSchema as DigitDefaults } from '../int64-digit-default/output.ts'
import { FallbacksSchema as Fallbacks } from '../catch-prefault-values/output.ts'
import { RequestSchema as ObjectDefaultKeys } from '../object-default-keys/output.ts'
import { BatchSchema as Batch } from '../ref-array-items/output.ts'
import { FlagsSchema as WireBooleanValue } from '../wire-boolean-value/output.ts'
import { QuerySchema as WireUnionBigintDefault } from '../wire-union-bigint-default/output.ts'
import { RefSiblingsSchema as RefSiblings } from '../ref-siblings/output.ts'
import { UntypedSchema as Untyped } from '../untyped-keywords/output.ts'
import { Schema as SimpleSchema } from '../simple/output.ts'
import { OrderSchema as SplitNestedOrder } from '../split-nested/output.ts'
import { UserSchema as SplitRefsUser } from '../split-refs/output.ts'
import { UserSchema as TitleUser } from '../title/output.ts'
import { ShadowedSchema as UnevaluatedShadowed } from '../unevaluated-shadowed/output.ts'
import { OwnKeysSchema as DependentOwnKeys } from '../dependent-own-keys/output.ts'
import { KeyChecksSchema as KeyChecks } from '../object-key-keywords/output.ts'
import { ClosedSchema as Closed } from '../additional-beside-allof/output.ts'
import { ProtoSchema as Proto } from '../proto-key/output.ts'
import { OpenSchema as OpenObjectKeys } from '../open-object-keys/output.ts'
import { SiblingsSchema as SiblingObjectKeys } from '../sibling-object-keys/output.ts'
import { BesideSchema as Beside } from '../combinator-beside/output.ts'
import { ShadowedSchema as Shadowed } from '../allof-shadowed-key/output.ts'
import { UnevaluatedSchema as Unevaluated } from '../unevaluated-union/output.ts'
import { UnionKeysSchema as UnionKeys } from '../unevaluated-union-keys/output.ts'
import { InnerDefaultSchema as InnerDefault } from '../allof-inner-default/output.ts'
import { SettingsSchema as AllOfMemberDefault } from '../allof-member-default/output.ts'
import { TransformedSchema as SiblingTransformed } from '../sibling-object-transform/output.ts'
import { ObjectSchema as ShadowedObject } from '../shadowed-globals/output.ts'
import { StepsSchema as EnumMultipleOf } from '../enum-multiple-of/output.ts'
import { PicksSchema as ConstBesideEnum } from '../const-beside-enum/output.ts'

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
    expect(RootRefInDefinition.safeParse(value).success).toBe(expected)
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
      const result = schema.safeParse(value)
      expect(result.success ? result.data : null).toStrictEqual(expected)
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
    expect(RootNameCollisionCyclic.safeParse(value).success).toBe(expected)
  })
})

describe('enum-int64-mixed-body: a JSON value is read into a mixed 64-bit enum (#418)', () => {
  const read = (value: unknown) => {
    const result = EnumInt64MixedBody.safeParse(value)
    return result.success ? result.data : null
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

describe('binary-string-keywords: a binary string is a file, whatever string keywords sit beside it (#364)', () => {
  it('takes a file of any size and name', () => {
    const file = new File(['a longer body than five'], 'report.txt')
    expect(BinaryStringKeywords.parse({ file })).toStrictEqual({ file })
  })

  it('refuses text with the message of the node', () => {
    const result = BinaryStringKeywords.safeParse({ file: 'text' })
    expect(result.success ? [] : result.error.issues.map((issue) => issue.message)).toStrictEqual([
      'a file',
    ])
  })
})

describe('message-fallbacks: an empty message is none, and a keyword with none reports the node\'s (#358)', () => {
  const message = (value: unknown) => {
    const result = MessageFallbacks.safeParse(value)
    return result.success ? 'ok' : result.error.issues[0]?.message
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
    expect(message({ code: 'a' })).toBe('Too small: expected string to have >=2 characters')
  })

  it('takes a value that meets them', () => {
    expect(message({ tags: ['a', 'b'], name: 'ab', code: 'ab' })).toBe('ok')
  })
})

describe('untyped-keyword-messages', () => {
  const message = (value: unknown) => {
    const result = UntypedKeywordMessages.safeParse(value)
    return result.success ? 'ok' : result.error.issues.map((issue) => issue.message).join('; ')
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

describe('string-length-code-points: minLength / maxLength count characters, not UTF-16 units (#296)', () => {
  const message = (value: unknown) => {
    const result = CodePointLengths.safeParse(value)
    return result.success ? 'ok' : result.error.issues.map((issue) => issue.message).join('; ')
  }

  it.each([
    [{ max: '😀' }, 'ok'],
    [{ max: 'ab' }, 'Too big: expected string to have <=1 characters'],
    [{ max: '😀😀' }, 'Too big: expected string to have <=1 characters'],
    [{ min: '😀' }, 'Too small: expected string to have >=2 characters'],
    [{ min: '😀a' }, 'ok'],
    [{ nonEmpty: '' }, 'Too small: expected string to have >=1 characters'],
    [{ nonEmpty: '😀' }, 'ok'],
    [{ empty: '' }, 'ok'],
    [{ empty: 'a' }, 'Too big: expected string to have <=0 characters'],
    [{ exact: '😀😀' }, 'ok'],
    [{ exact: '😀' }, 'Too small: expected string to have exactly 2 characters'],
    [{ exact: 'abc' }, 'Too big: expected string to have exactly 2 characters'],
    [{ messages: '😀' }, 'too short'],
    [{ messages: '😀😀😀' }, 'ok'],
    [{ messages: 'abcd' }, 'too long'],
    [{ member: '😀' }, 'ok'],
    [{ member: 'ab' }, 'Too big: expected string to have <=1 characters'],
  ])('reads %j', (value, expected) => {
    expect(message(value)).toBe(expected)
  })
})

describe('string-length-code-points: a failure is the issue Zod raises (#296)', () => {
  it('reports too_big with the bound', () => {
    const result = CodePointLengths.safeParse({ max: 'ab' })
    expect(result.success ? [] : result.error.issues).toStrictEqual(
      z.object({ max: z.string().max(1) }).safeParse({ max: 'ab' }).error?.issues,
    )
  })

  it('reports too_small with the bound', () => {
    const result = CodePointLengths.safeParse({ min: 'a' })
    expect(result.success ? [] : result.error.issues).toStrictEqual(
      z.object({ min: z.string().min(2) }).safeParse({ min: 'a' }).error?.issues,
    )
  })

  it('reports an exact length as Zod does', () => {
    const result = CodePointLengths.safeParse({ exact: 'a' })
    expect(result.success ? [] : result.error.issues).toStrictEqual(
      z.object({ exact: z.string().length(2) }).safeParse({ exact: 'a' }).error?.issues,
    )
  })
})

describe('additional-beside-issues: a key refused beside a combinator is reported at its path (#333)', () => {
  const first = (value: unknown) => {
    const result = AdditionalBesideIssues.safeParse(value)
    const issue = result.success ? undefined : result.error.issues[0]
    return issue === undefined ? 'ok' : [issue.path, issue.message]
  }

  it.each<[unknown, unknown]>([
    [{ held: { k: 'x', extra: 5 } }, 'ok'],
    [{ held: { k: 'x', extra: 's' } }, [['held', 'extra'], 'an integer']],
    [{ closed: { k: 'x' } }, 'ok'],
    [{ closed: { k: 'x', extra: 5 } }, [['closed', 'extra'], 'not this shape']],
    [{ named: { k: 'x', extra: 1 } }, 'ok'],
    [{ named: { k: 'x', extra: 's' } }, [['named', 'extra'], 'extras are integers']],
    [{ untyped: 'text' }, 'ok'],
    [{ untyped: { k: 'x' } }, 'ok'],
    [{ untyped: { k: 'x', extra: 1 } }, [['untyped', 'extra'], 'Unrecognized key: "extra"']],
  ])('reads %j', (value, expected) => {
    expect(first(value)).toStrictEqual(expected)
  })

  it('keeps the keys it checked', () => {
    expect(AdditionalBesideIssues.parse({ held: { k: 'x', extra: 5 } })).toStrictEqual({
      held: { k: 'x', extra: 5 },
    })
  })
})

describe('an unknown key beside a combinator is the issue Zod reports for one (#751)', () => {
  it.each([
    [z.locales.en(), 'Unrecognized key: "c"'],
    [z.locales.ja(), '認識されていないキー: "c"'],
  ])('in the locale it is set to, %#', (locale, message) => {
    z.config(locale)
    const issues = Beside.safeParse({ closed: { b: 'y', c: 1 } }).error?.issues
    z.config(z.locales.en())
    expect(issues).toStrictEqual([{ code: 'unrecognized_keys', keys: ['c'], path: ['closed', 'c'], message }])
  })
})

describe('inherited-name-keys', () => {
  const read = (value: unknown) => {
    const result = InheritedNameKeys.safeParse(value)
    return result.success ? result.data : 'refused'
  }

  it('takes an object that leaves an optional key named like an Object.prototype member out (#281)', () => {
    expect(read({ named: {} })).toStrictEqual({ named: {} })
    expect(globalThis.Object.keys((read({ named: {} }) as { named: object }).named)).toStrictEqual([])
    expect(read({ named: { constructor: 'x', toString: 'y', valueOf: 1 } })).toStrictEqual({
      named: { constructor: 'x', toString: 'y', valueOf: 1 },
    })
    expect(read({ named: { constructor: 1 } })).toBe('refused')
  })

  it('refuses a required one that was not sent, and does not count one that was not', () => {
    expect(read({ required: {} })).toBe('refused')
    expect(read({ required: { constructor: 'x' } })).toStrictEqual({ required: { constructor: 'x' } })
    expect(read({ counted: {} })).toBe('refused')
    expect(read({ counted: { constructor: 'x' } })).toStrictEqual({ counted: { constructor: 'x' } })
  })

  it('waits on a key only when the value sent it (#314)', () => {
    expect(read({ dependent: {} })).toStrictEqual({ dependent: {} })
    expect(read({ dependent: { constructor: 1 } })).toBe('refused')
    expect(read({ dependent: { constructor: 1, a: 1 } })).toStrictEqual({
      dependent: { constructor: 1, a: 1 },
    })
    expect(read({ needsPrototype: {} })).toBe('refused')
    expect(read({ needsPrototype: { prototype: 1 } })).toStrictEqual({
      needsPrototype: { prototype: 1 },
    })
  })

  it('stays a member a discriminated union reads', () => {
    expect(read({ variant: { kind: 'a' } })).toStrictEqual({ variant: { kind: 'a' } })
    expect(read({ variant: { kind: 'a', constructor: 's' } })).toStrictEqual({
      variant: { kind: 'a', constructor: 's' },
    })
    expect(read({ variant: { kind: 'a', constructor: 1 } })).toBe('refused')
    expect(read({ variant: { kind: 'b' } })).toStrictEqual({ variant: { kind: 'b' } })
  })
})

describe('zod fixtures: error-messages runtime', () => {
  it('valid input passes', () => {
    expect(
      ErrorMessagesUser.safeParse({ name: 'taro', age: 25, tags: ['x'] }).success,
    ).toBe(true)
  })

  it('short name returns x-minimum-message', () => {
    const result = ErrorMessagesUser.safeParse({ name: 'a', age: 25, tags: ['x'] })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues).toStrictEqual([
        {
          origin: 'string',
          code: 'too_small',
          minimum: 3,
          inclusive: true,
          path: ['name'],
          message: 'Name too short',
        },
      ])
    }
  })

  it('name longer than maxLength returns x-maximum-message', () => {
    const result = ErrorMessagesUser.safeParse({
      name: 'a'.repeat(21),
      age: 25,
      tags: ['x'],
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues).toStrictEqual([
        {
          origin: 'string',
          code: 'too_big',
          maximum: 20,
          inclusive: true,
          path: ['name'],
          message: 'Name too long',
        },
      ])
    }
  })

  it('name failing pattern returns x-pattern-message', () => {
    const result = ErrorMessagesUser.safeParse({ name: 'abc123', age: 25, tags: ['x'] })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues).toStrictEqual([
        {
          origin: 'string',
          code: 'invalid_format',
          format: 'regex',
          pattern: '/^[a-zA-Z]+$/',
          path: ['name'],
          message: 'Only alphabetic characters',
        },
      ])
    }
  })

  it('negative age returns x-minimum-message', () => {
    const result = ErrorMessagesUser.safeParse({ name: 'taro', age: -1, tags: ['x'] })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues).toStrictEqual([
        {
          origin: 'number',
          code: 'too_small',
          minimum: 0,
          inclusive: true,
          path: ['age'],
          message: 'Age must be positive',
        },
      ])
    }
  })

  it('empty tags returns x-minimum-message', () => {
    const result = ErrorMessagesUser.safeParse({ name: 'taro', age: 25, tags: [] })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues).toStrictEqual([
        {
          origin: 'array',
          code: 'too_small',
          minimum: 1,
          inclusive: true,
          path: ['tags'],
          message: 'Need at least one tag',
        },
      ])
    }
  })
})

describe('zod fixtures: allof runtime', () => {
  it('valid input passes', () => {
    expect(Combined.safeParse({ name: 'taro', age: 30 }).success).toBe(true)
  })

  it('missing age fails with invalid_type', () => {
    const result = Combined.safeParse({ name: 'taro' })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues).toStrictEqual([
        {
          expected: 'number',
          code: 'invalid_type',
          path: ['age'],
          message: 'Invalid input: expected number, received undefined',
        },
      ])
    }
  })
})

describe('zod fixtures: allof-keyword runtime', () => {
  it('keeps a minimum folded onto the integer', () => {
    expect(Bounded.safeParse(5).success).toBe(true)
    expect(Bounded.safeParse(3).success).toBe(false)
    expect(Bounded.safeParse(5.5).success).toBe(false)
  })
})

describe('zod fixtures: pattern, bigint not, defaults and header arrays', () => {
  it('treats a braced hex escape as a unicode range', () => {
    expect(Metadata.safeParse('あ').success).toBe(true)
  })

  it('rejects the bigint 0 excluded by not.enum', () => {
    expect(Amount.safeParse(0).success).toBe(false)
    expect(Amount.safeParse(1)).toStrictEqual({ success: true, data: 1n })
  })

  it('drops undeclared keys from an object default', () => {
    expect(Filters.parse(undefined)).toStrictEqual({ fetch_connection_secrets: false })
  })

  it('splits a header array on commas before reading integers', () => {
    expect(Headers.parse({ 'x-ids': '1,2,3' })).toStrictEqual({ 'x-ids': [1, 2, 3] })
    expect(Headers.safeParse({ 'x-ids': '007' }).success).toBe(false)
  })
})

describe('zod fixtures: allof-message runtime', () => {
  it('valid input passes', () => {
    expect(Merged.safeParse({ name: 'taro', age: 25 }).success).toBe(true)
  })

  it('age below minimum rewrites message via x-allOf-message', () => {
    const result = Merged.safeParse({ name: 'taro', age: -1 })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues).toStrictEqual([
        {
          origin: 'number',
          code: 'too_small',
          minimum: 0,
          inclusive: true,
          path: ['age'],
          message: 'merged validation failed',
        },
      ])
    }
  })
})

describe('definition-names: a name that is no identifier reads its own definition', () => {
  it.each([{}, { code: 2 }, { home: { street: 'A' } }, { work: 'A' }, { tree: { children: [{ children: [] }] } }])('accepts %j', (rest) => {
    const value = { name: 'Ada', ...rest }
    expect(DefinitionNames.safeParse(value).success).toBe(true)
  })

  // `Address-2` is an object and `Address2` a string.
  it.each([{ name: '' }, { code: '2' }, { home: 'A' }, { work: { street: 'A' } }, { tree: { children: [1] } }])('rejects %j', (rest) => {
    const value = { name: 'Ada', ...rest }
    expect(DefinitionNames.safeParse(value).success).toBe(false)
  })
})

describe('root-read-by-definition: a definition may refer to the one that is the root', () => {
  it.each([{ name: 'a' }, { name: 'a', color: 'red' }])('accepts %j', (value) => {
    expect(RootReadByDefinition.safeParse(value).success).toBe(true)
  })

  it.each([{}, { name: 'a', color: 'green' }, [{ name: 'a' }]])('rejects %j', (value) => {
    expect(RootReadByDefinition.safeParse(value).success).toBe(false)
  })
})

describe('definition-named-schema: a definition may have the name of the import', () => {
  it.each([{}, { label: 'a' }, { schema: { name: 'a', of: { name: 'b' } } }])('accepts %j', (value) => {
    expect(DefinitionNamedSchema.safeParse(value).success).toBe(true)
  })

  it.each([{ label: { name: 'a' } }, { schema: 'a' }, { schema: { name: 'a', of: {} } }])('rejects %j', (value) => {
    expect(DefinitionNamedSchema.safeParse(value).success).toBe(false)
  })
})

describe('ref-escaped-names: ~1 and ~0 of a $ref are / and ~', () => {
  it.each([{}, { pet: 'Rex' }, { code: 1 }, { flag: true }, { tree: { next: { next: {} } } }])('accepts %j', (value) => {
    expect(EscapedRefNames.safeParse(value).success).toBe(true)
  })

  it.each([{ pet: 1 }, { code: 'a' }, { flag: 'a' }, { tree: { next: 1 } }])('rejects %j', (value) => {
    expect(EscapedRefNames.safeParse(value).success).toBe(false)
  })
})

describe('string-literals: a string is matched as it is, whatever it holds (#827)', () => {
  // Both quotes, a line break and a backslash at the end.
  const text = `it's "a"\n\\`

  it.each([{ one: text }, { mixed: text }, { mixed: 1 }, { listed: [text] }, { constant: text }, { lines: 'a\nb' }, { lines: 'c' }, { line: 'a\nb' }, { branded: text }, { tagged: { [text]: 'a' } }, { tagged: { [text]: 'b' } }])('accepts %j', (value) => {
    expect(StringLiterals.safeParse(value).success).toBe(true)
  })

  it.each([{ one: `it's "a"\n` }, { mixed: 2 }, { listed: ['a'] }, { constant: 'a' }, { lines: 'a' }, { line: 'a\\nb' }, { branded: 1 }, { tagged: { [text]: 'c' } }, { tagged: {} }])('rejects %j', (value) => {
    expect(StringLiterals.safeParse(value).success).toBe(false)
  })
})

describe('composite-values: an object or an array is compared by content (#741, #742)', () => {
  it.each([{}, { point: { x: 1, y: 2 } }, { point: { y: 2, x: 1 } }, { pair: [1, 2] }, { either: { a: 1 } }, { either: 'off' }, { other: { a: 2 } }, { others: [2] }])('accepts %j', (value) => {
    expect(CompositeValues.safeParse(value).success).toBe(true)
  })

  it.each([{ point: { x: 1 } }, { point: 'x' }, { point: { x: 1, y: 2, z: 3 } }, { pair: [1] }, { pair: [2, 1] }, { either: { a: 2 } }, { either: 'on' }, { other: { a: 1 } }, { others: [1] }, { others: 'x' }])('rejects %j', (value) => {
    expect(CompositeValues.safeParse(value).success).toBe(false)
  })
})

describe('zod fixtures: anyof runtime', () => {
  it('string passes', () => {
    expect(StringOrNumber.safeParse('hello').success).toBe(true)
  })

  it('number passes', () => {
    expect(StringOrNumber.safeParse(42).success).toBe(true)
  })

  it('boolean fails with x-anyOf-message', () => {
    const result = StringOrNumber.safeParse(true)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues).toStrictEqual([
        {
          code: 'invalid_union',
          errors: [
            [
              {
                expected: 'string',
                code: 'invalid_type',
                path: [],
                message: 'Invalid input: expected string, received boolean',
              },
            ],
            [
              {
                expected: 'number',
                code: 'invalid_type',
                path: [],
                message: 'Invalid input: expected number, received boolean',
              },
            ],
          ],
          path: [],
          message: 'Must be string or number',
        },
      ])
    }
  })
})

describe('zod fixtures: oneof runtime', () => {
  it('circle passes', () => {
    expect(Shape.safeParse({ kind: 'circle', radius: 1 }).success).toBe(true)
  })

  it('rectangle passes', () => {
    expect(Shape.safeParse({ kind: 'rectangle', width: 1, height: 2 }).success).toBe(true)
  })

  it('unknown discriminator returns x-oneOf-message', () => {
    const result = Shape.safeParse({ kind: 'triangle', side: 1 })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues).toStrictEqual([
        {
          code: 'invalid_union',
          errors: [],
          note: 'No matching discriminator',
          discriminator: 'kind',
          options: ['circle', 'rectangle'],
          path: ['kind'],
          message: 'Must be a valid shape',
        },
      ])
    }
  })
})

describe('zod fixtures: not runtime', () => {
  it('number passes (not string)', () => {
    expect(NotString.safeParse(42).success).toBe(true)
  })

  it('boolean passes (not string)', () => {
    expect(NotString.safeParse(true).success).toBe(true)
  })

  it('string fails with x-not-message', () => {
    const result = NotString.safeParse('hello')
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues).toStrictEqual([
        {
          code: 'custom',
          path: [],
          message: 'Must not be a string',
        },
      ])
    }
  })
})

describe('zod fixtures: additional-properties runtime', () => {
  it('record of strings passes', () => {
    expect(AdditionalPropertiesConfig.safeParse({ a: 'x', b: 'y' }).success).toBe(true)
  })

  it('non-string value fails with invalid_type', () => {
    const result = AdditionalPropertiesConfig.safeParse({ a: 1 })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues).toStrictEqual([
        {
          expected: 'string',
          code: 'invalid_type',
          path: ['a'],
          message: 'Invalid input: expected string, received number',
        },
      ])
    }
  })
})

describe('zod fixtures: nested runtime', () => {
  it('valid order passes', () => {
    expect(
      NestedOrder.safeParse({
        id: 1,
        customer: { name: 'taro', email: 'a@b.com' },
        items: [{ name: 'apple', price: 100, quantity: 2 }],
        status: 'pending',
      }).success,
    ).toBe(true)
  })

  it('invalid status returns enum invalid_value', () => {
    const result = NestedOrder.safeParse({
      id: 1,
      customer: { name: 'taro', email: 'a@b.com' },
      items: [],
      status: 'invalid',
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues).toStrictEqual([
        {
          code: 'invalid_value',
          values: ['pending', 'confirmed', 'shipped', 'delivered'],
          path: ['status'],
          message: 'Invalid option: expected one of "pending"|"confirmed"|"shipped"|"delivered"',
        },
      ])
    }
  })
})

describe('zod fixtures: brand runtime', () => {
  it('valid branded types pass', () => {
    expect(
      BrandedTypes.safeParse({
        userId: '00000000-0000-4000-8000-000000000000',
        email: 'a@b.com',
        price: 10,
        quantity: 1,
        tags: ['x'],
        name: 'item',
      }).success,
    ).toBe(true)
  })

  it('bad uuid fails with invalid_format', () => {
    const result = BrandedTypes.safeParse({
      userId: 'not-uuid',
      email: 'a@b.com',
      price: 1,
      quantity: 1,
      tags: ['x'],
      name: 'a',
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues).toStrictEqual([
        {
          origin: 'string',
          code: 'invalid_format',
          format: 'uuid',
          pattern:
            '/^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/',
          path: ['userId'],
          message: 'Invalid UUID',
        },
      ])
    }
  })
})

describe('zod fixtures: readonly runtime', () => {
  it('valid config passes (count optional)', () => {
    expect(ReadonlyConfig.safeParse({ name: 'a', tags: ['x'] }).success).toBe(true)
  })

  it('valid config with count passes', () => {
    expect(ReadonlyConfig.safeParse({ name: 'a', tags: ['x', 'y'], count: 2 }).success).toBe(
      true,
    )
  })

  it('missing required name fails', () => {
    const result = ReadonlyConfig.safeParse({ tags: ['x'] })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues).toStrictEqual([
        {
          expected: 'string',
          code: 'invalid_type',
          path: ['name'],
          message: 'Invalid input: expected string, received undefined',
        },
      ])
    }
  })
})

describe('zod fixtures: circular runtime', () => {
  it('deeply nested cycle passes', () => {
    expect(CircularA.safeParse({ b: { a: { b: { a: {} } } } }).success).toBe(true)
  })

  it('non-object at deep path fails', () => {
    const result = CircularA.safeParse({ b: { a: 'bad' } })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues).toStrictEqual([
        {
          expected: 'object',
          code: 'invalid_type',
          path: ['b', 'a'],
          message: 'Invalid input: expected object, received string',
        },
      ])
    }
  })
})

describe('zod fixtures: definitions runtime', () => {
  it('valid chained $ref passes', () => {
    expect(DefinitionsA.safeParse({ b: { c: 'hello' } }).success).toBe(true)
  })

  it('wrong leaf type fails', () => {
    const result = DefinitionsA.safeParse({ b: { c: 123 } })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues).toStrictEqual([
        {
          expected: 'string',
          code: 'invalid_type',
          path: ['b', 'c'],
          message: 'Invalid input: expected string, received number',
        },
      ])
    }
  })
})

describe('zod fixtures: simple runtime', () => {
  it('required name passes (age optional)', () => {
    expect(SimpleSchema.safeParse({ name: 'taro' }).success).toBe(true)
  })

  it('missing name fails', () => {
    const result = SimpleSchema.safeParse({})
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues).toStrictEqual([
        {
          expected: 'string',
          code: 'invalid_type',
          path: ['name'],
          message: 'Invalid input: expected string, received undefined',
        },
      ])
    }
  })
})

describe('enum-beside-keywords: a listed value meets the keywords beside it (#733)', () => {
  it.each([{}, { pick: { id: 1 } }, { code: 'abc' }, { level: 1 }, { level: 5 }, { plain: {} }, { plain: { id: 1 } }])('accepts %j', (value) => {
    expect(EnumBesideKeywords.safeParse(value).success).toBe(true)
  })

  it.each([{ pick: {} }, { pick: { id: 2 } }, { code: 'a' }, { level: 9 }, { none: 'a' }, { none: 'abc' }])('rejects %j', (value) => {
    expect(EnumBesideKeywords.safeParse(value).success).toBe(false)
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
    expect(ObjectErrorMessage.safeParse(value).error?.issues.map((issue) => issue.message)).toStrictEqual([message])
  })

  it.each([{ plain: { a: 1 } }, { record: { a: 1 } }])('%j keeps the message of the key', (value) => {
    expect(ObjectErrorMessage.safeParse(value).error?.issues.map((issue) => issue.message)).not.toContain('bad')
  })

  it.each([{}, { plain: { a: 'x' } }, { least: { a: 'x' } }, { closed: { a: 'x' } }, { nullable: null }])('accepts %j', (value) => {
    expect(ObjectErrorMessage.safeParse(value).success).toBe(true)
  })

  it.each([{ plain: 'x' }, { least: {} }, { most: { a: 1, b: 2 } }])('rejects %j', (value) => {
    expect(ObjectErrorMessage.safeParse(value).success).toBe(false)
  })
})

describe('zod fixtures: title runtime', () => {
  it('valid user passes', () => {
    expect(TitleUser.safeParse({ name: 'taro', email: 'a@b.com' }).success).toBe(true)
  })

  it('bad email fails with invalid_format', () => {
    const result = TitleUser.safeParse({ name: 'x', email: 'bad' })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues).toStrictEqual([
        {
          origin: 'string',
          code: 'invalid_format',
          format: 'email',
          pattern:
            "/^(?:[A-Za-z0-9_'+\\-]+\\.)*[A-Za-z0-9_'+\\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\\-]*\\.)+[A-Za-z]{2,}$/",
          path: ['email'],
          message: 'Invalid email address',
        },
      ])
    }
  })
})

describe('const-member: a const holds beside a $ref and in an allOf (#739)', () => {
  it.each([{}, { either: { mode: 'draft' } }, { either: { mode: 'publish', title: 'R' } }, { mode: 'draft' }, { id: 5 }, { none: null }])('accepts %j', (value) => {
    expect(ConstMember.safeParse(value).success).toBe(true)
  })

  it.each([{ either: { mode: 'publish' } }, { either: { mode: 'publish', title: 42 } }, { mode: 'publish' }, { id: 6 }, { none: 'a' }])('rejects %j', (value) => {
    expect(ConstMember.safeParse(value).success).toBe(false)
  })
})

describe('zod fixtures: meta runtime', () => {
  it('valid user passes (role optional)', () => {
    expect(MetaUser.safeParse({ id: 1, email: 'a@b.com' }).success).toBe(true)
  })

  it('missing required email fails', () => {
    const result = MetaUser.safeParse({ id: 1 })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues).toStrictEqual([
        {
          expected: 'string',
          code: 'invalid_type',
          path: ['email'],
          message: 'Invalid input: expected string, received undefined',
        },
      ])
    }
  })
})

describe('zod fixtures: $defs runtime', () => {
  it('user without optional address passes', () => {
    expect(DefsUser.safeParse({ name: 'taro' }).success).toBe(true)
  })

  it('partial address fails', () => {
    const result = DefsUser.safeParse({ name: 'x', address: { street: 'a' } })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues).toStrictEqual([
        {
          expected: 'string',
          code: 'invalid_type',
          path: ['address', 'city'],
          message: 'Invalid input: expected string, received undefined',
        },
      ])
    }
  })
})

describe('not-undeclared-key: a not sees a key the object does not declare (#767)', () => {
  it.each([{}, { file: { path: 'a' } }, { file: { path: 'a', size: 1 } }, { range: { from: 1, to: 2 } }, { owner: { id: 1 } }])('accepts %j', (value) => {
    expect(NotUndeclaredKey.safeParse(value).success).toBe(true)
  })

  it.each([{ file: { url: 'b' } }, { range: { from: 1, to: 2, step: 1 } }, { owner: { id: 0 } }, { owner: { id: 1, name: 'a' } }, { legacy: true }])('rejects %j', (value) => {
    expect(NotUndeclaredKey.safeParse(value).success).toBe(false)
  })
})

describe('message-function: a message written as a function is applied to the issue (#745)', () => {
  it.each([
    [{ required: {} }, 'Got invalid_type'],
    [{ typed: {} }, 'needed'],
    [{ typed: { name: 1 } }, 'Got invalid_type'],
    [{ closed: { b: 1 } }, 'Got unrecognized_keys'],
    [{ closed: 'x' }, 'Got invalid_type'],
    [{ unevaluated: { b: 1 } }, 'Got custom'],
    [{ rest: { b: 'x' } }, 'Got custom'],
    [{ patterns: { n: 'x' } }, 'Got custom'],
  ])('%j reports %j', (value, message) => {
    expect(MessageFunction.safeParse(value).error?.issues.map((issue) => issue.message)).toStrictEqual([message])
  })
})

describe('zod fixtures: self-reference runtime', () => {
  it('nested children pass', () => {
    expect(
      SelfRefSchema.safeParse({
        children: [{ children: [{ children: [] }] }],
      }).success,
    ).toBe(true)
  })

  it('non-array children at depth fails', () => {
    const result = SelfRefSchema.safeParse({ children: [{ children: 'bad' }] })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues).toStrictEqual([
        {
          expected: 'array',
          code: 'invalid_type',
          path: ['children', 0, 'children'],
          message: 'Invalid input: expected array, received string',
        },
      ])
    }
  })
})

describe('zod fixtures: split-refs runtime', () => {
  it('valid split user passes', () => {
    expect(
      SplitRefsUser.safeParse({
        name: 'taro',
        address: { street: 'main', city: 'tokyo' },
      }).success,
    ).toBe(true)
  })

  it('wrong-type field in referenced schema fails', () => {
    const result = SplitRefsUser.safeParse({
      name: 'x',
      address: { street: 1, city: 'b' },
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues).toStrictEqual([
        {
          expected: 'string',
          code: 'invalid_type',
          path: ['address', 'street'],
          message: 'Invalid input: expected string, received number',
        },
      ])
    }
  })
})

describe('zod fixtures: split-nested runtime', () => {
  it('valid split-nested order passes', () => {
    expect(
      SplitNestedOrder.safeParse({
        id: 1,
        customer: {
          name: 'taro',
          email: 'a@b.com',
          address: { street: 'a', city: 'b' },
        },
        status: 'pending',
      }).success,
    ).toBe(true)
  })

  it('bad email deep inside customer fails', () => {
    const result = SplitNestedOrder.safeParse({
      id: 1,
      customer: { name: 'x', email: 'bad', address: { street: 'a', city: 'b' } },
      status: 'pending',
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues).toStrictEqual([
        {
          origin: 'string',
          code: 'invalid_format',
          format: 'email',
          pattern:
            "/^(?:[A-Za-z0-9_'+\\-]+\\.)*[A-Za-z0-9_'+\\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\\-]*\\.)+[A-Za-z]{2,}$/",
          path: ['customer', 'email'],
          message: 'Invalid email address',
        },
      ])
    }
  })
})

describe('zod fixtures: discriminated-union runtime', () => {
  it('valid: cat', () => {
    expect(DiscriminatedAnimal.safeParse({ kind: 'cat', meow: true }).success).toBe(true)
  })

  it('valid: dog', () => {
    expect(DiscriminatedAnimal.safeParse({ kind: 'dog', bark: false }).success).toBe(true)
  })

  it('invalid: unknown discriminator', () => {
    const result = DiscriminatedAnimal.safeParse({ kind: 'fish', meow: true })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues).toStrictEqual([
        {
          code: 'invalid_union',
          errors: [],
          note: 'No matching discriminator',
          discriminator: 'kind',
          options: ['cat', 'dog'],
          path: ['kind'],
          message: "Invalid discriminator value. Expected 'cat' | 'dog'",
        },
      ])
    }
  })

  it('invalid: missing variant-specific property', () => {
    const result = DiscriminatedAnimal.safeParse({ kind: 'cat' })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues).toStrictEqual([
        {
          expected: 'boolean',
          code: 'invalid_type',
          path: ['meow'],
          message: 'Invalid input: expected boolean, received undefined',
        },
      ])
    }
  })
})

describe('zod fixtures: length-message runtime', () => {
  it('valid: exactly 6 chars passes', () => {
    expect(LengthMessageCode.safeParse({ code: 'abcdef' }).success).toBe(true)
  })

  it('invalid: short code returns x-length-message', () => {
    const result = LengthMessageCode.safeParse({ code: '' })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues).toStrictEqual([
        {
          origin: 'string',
          code: 'too_small',
          minimum: 6,
          inclusive: true,
          exact: true,
          path: ['code'],
          message: 'Code must be exactly 6 characters',
        },
      ])
    }
  })

  it('invalid: long code returns x-length-message', () => {
    const result = LengthMessageCode.safeParse({ code: 'abcdefg' })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues).toStrictEqual([
        {
          origin: 'string',
          code: 'too_big',
          maximum: 6,
          inclusive: true,
          exact: true,
          path: ['code'],
          message: 'Code must be exactly 6 characters',
        },
      ])
    }
  })
})

describe('tuple-items-message: an element after the prefix reports its message (#754)', () => {
  it.each([{ closed: ['a', 1] }, { rest: ['a', 'b'] }, { rest: ['a', 1, 'b'] }, { unevaluated: ['a', 1] }, { node: ['a', 1] }, { most: ['a', 1] }])('%j reports the message', (value) => {
    expect(TupleItemsMessage.safeParse(value).error?.issues.map((issue) => issue.message)).toStrictEqual(['extra'])
  })

  it.each([{}, { closed: ['a'] }, { closed: [] }, { rest: ['a', 1, 2] }, { unevaluated: ['a'] }])('accepts %j', (value) => {
    expect(TupleItemsMessage.safeParse(value).success).toBe(true)
  })

  it.each([{ closed: 'x' }, { closed: [1] }, { rest: [1] }])('rejects %j', (value) => {
    expect(TupleItemsMessage.safeParse(value).success).toBe(false)
  })
})

describe('required-undeclared-key: a key only a check asks for stays in the object (#816)', () => {
  it('gives the key back, with and without the int64', () => {
    const input = { first: { code: 'a' }, last: { code: 'a', seq: 1 }, named: { code: 'a', seq: 1 }, either: { name: 'a' } }
    expect(RequiredUndeclaredKey.parse(input)).toStrictEqual({ first: { code: 'a' }, last: { code: 'a', seq: 1n }, named: { code: 'a', seq: 1n }, either: { name: 'a' } })
  })

  it.each([{ first: { code: 'a' } }, { first: { code: 'a', seq: 1 } }, { last: { code: 'a' } }, { named: { code: 'a' } }, { either: { name: 'a' } }])('accepts %j', (value) => {
    expect(RequiredUndeclaredKey.safeParse(value).success).toBe(true)
  })

  it.each([{ first: {} }, { first: { seq: 1 } }, { last: {} }, { named: { seq: 1 } }, { either: {} }])('rejects %j', (value) => {
    expect(RequiredUndeclaredKey.safeParse(value).success).toBe(false)
  })
})

describe('keyword-own-issues: a keyword checked outside its type reports the issue Zod has for it (#753)', () => {
  it.each([
    [{ text: 'a' }, 'too_small', ['text']],
    [{ ref: 'a' }, 'too_small', ['ref']],
    [{ pattern: 'a' }, 'invalid_format', ['pattern']],
    [{ most: 11 }, 'too_big', ['most']],
    [{ above: 0 }, 'too_small', ['above']],
    [{ step: 3 }, 'not_multiple_of', ['step']],
    [{ list: [1] }, 'too_small', ['list']],
    [{ items: ['a', 1] }, 'invalid_type', ['items', 1]],
    [{ keys: {} }, 'too_small', ['keys']],
    [{ pair: ['a'] }, 'too_small', ['pair']],
    [{ worded: 'a' }, 'custom', ['worded']],
  ])('%j reports %s', (value, code, path) => {
    const issues = KeywordOwnIssues.safeParse(value).error?.issues
    expect(issues?.map((issue) => [issue.code, issue.path])).toStrictEqual([[code, path]])
  })

  it.each([{}, { text: 'abc', ref: 'abc', pattern: 'b', most: 10, above: 1, step: 4 }, { text: 1, most: 'x', list: 'x' }, { list: [1, 2], items: ['a'], keys: { a: 1 }, pair: ['a', 1] }])('accepts %j', (value) => {
    expect(KeywordOwnIssues.safeParse(value).success).toBe(true)
  })

  it.each([{ text: 'a' }, { above: 0 }])('rejects %j', (value) => {
    expect(KeywordOwnIssues.safeParse(value).success).toBe(false)
  })
})

describe('list-beside-object-keywords: the keywords of every type hold (#737)', () => {
  it.each([{}, { payload: [{ id: 42 }] }, { payload: { id: 1 } }, { payload: null }, { payload: 'ok' }, { tag: 'ab' }, { tag: 5 }, { tag: { a: 1 } }, { tag: true }, { rule: [1] }, { rule: { a: 1, b: 1 } }, { rule: { c: 1 } }])('accepts %j', (value) => {
    expect(ListBesideObjectKeywords.safeParse(value).success).toBe(true)
  })

  it.each([{ payload: [{}] }, { payload: [{ id: '42' }] }, { payload: [null] }, { payload: {} }, { tag: 'a' }, { tag: 6 }, { tag: {} }, { rule: [] }, { rule: { a: 1 } }])('rejects %j', (value) => {
    expect(ListBesideObjectKeywords.safeParse(value).success).toBe(false)
  })
})

describe('zod fixtures: wire-query runtime', () => {
  it('coerces every parameter from its text', () => {
    expect(
      WireQuery.parse({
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
    expect(WireQuery.parse({})).toStrictEqual({ page: 1 })
  })

  it('reads a JSON number and refuses integer text that is not a decimal integer', () => {
    expect(WireQuery.parse({ page: '1', offset: '1e3' })).toStrictEqual({ page: 1, offset: 1000 })
  })

  it('reports a bad array element at its index', () => {
    const result = WireQuery.safeParse({ ids: ['1', 'x'] })
    expect(result.error?.issues.map((issue) => issue.path)).toStrictEqual([['ids', 1]])
  })

  it.each([
    [{ sort: '2' }, 'sort'],
    [{ active: 'false' }, 'active'],
    [{ offset: '-1' }, 'offset'],
    [{ offset: '0x10' }, 'offset'],
    [{ offset: '' }, 'offset'],
    [{ page: '007' }, 'page'],
    [{ skip: '0' }, 'skip'],
    [{ skip: '1.0' }, 'skip'],
    [{ skip: '1e3' }, 'skip'],
    [{ skip: 'abc' }, 'skip'],
    [{ cursor: '-1' }, 'cursor'],
  ])('rejects %o at %s', (input, key) => {
    const result = WireQuery.safeParse(input)
    expect(result.error?.issues.map((issue) => issue.path)).toStrictEqual([[key]])
  })

  it('documents each parameter by its input as the number the spec says, bounds included', () => {
    const { properties } = z.toJSONSchema(WireQuery, {
      io: 'input',
      unrepresentable: 'any',
    })
    const safe = Number.MAX_SAFE_INTEGER
    expect(properties?.page).toStrictEqual({ type: 'integer', minimum: 1, maximum: safe })
    expect(properties?.ids).toStrictEqual({
      type: 'array',
      items: { type: 'integer', minimum: -safe, maximum: safe },
    })
    expect(properties?.sort).toStrictEqual({
      anyOf: [
        { type: 'number', const: 1 },
        { type: 'number', const: -1 },
      ],
    })
    expect(properties?.offset).toStrictEqual({ type: 'number', minimum: 0 })
  })
})

describe('zod fixtures: parameter serialization runtime', () => {
  it('splits a non-exploded form array', () => {
    expect(ParamFormNoExplodeIds.parse('1,2,3')).toStrictEqual([1, 2, 3])
    expect(ParamFormNoExplodeIds.safeParse('').success).toBe(false)
  })

  it('gathers a deepObject parameter', () => {
    expect(ParamDeepObjectFilter.parse({ 'deep[age]': '5', 'deep[name]': 'bob' })).toStrictEqual({
      age: 5,
      name: 'bob',
    })
  })

  it('parses a JSON content parameter without coercing it', () => {
    expect(ParamJsonContentPayload.parse('{"id":1,"tags":["a"]}')).toStrictEqual({
      id: 1,
      tags: ['a'],
    })
    expect(ParamJsonContentPayload.safeParse('{"id":"1"}').success).toBe(false)
  })
})

describe('zod fixtures: string-formats runtime', () => {
  it.each([
    ['card', '4111111111111112', 'credit_card', 'Invalid credit card number'],
    ['iban', 'GB82WEST12345698765433', 'iban', 'Invalid IBAN'],
    ['currency', 'ZZZ', 'currency_code', 'Invalid currency code'],
  ])('%s refuses %j as Zod words it (#752)', (key, value, format, message) => {
    const issue = StringFormats.partial().safeParse({ [key]: value }).error?.issues[0]
    expect(issue).toMatchObject({ code: 'invalid_format', format, message })
  })

  it('reads int64 / uint64 from a JSON number or a string of digits', () => {
    expect(
      StringFormats.parse({ id: 9007199254740991, size: '18446744073709551615', kind: '2' }),
    ).toStrictEqual({ id: 9007199254740991n, size: 18446744073709551615n, kind: 2n })
  })

  it.each([
    ['at', '2025-01-01T00:00:00+09:00'],
    ['time', '12:34:56+09:00'],
    ['guid', '00000000-0000-0000-0000-000000000000'],
    ['site', 'https://example.com'],
    ['card', '4111111111111111'],
    ['iban', 'GB82WEST12345698765432'],
    ['currency', 'JPY'],
  ])('accepts %s %j', (key, value) => {
    expect(StringFormats.safeParse({ [key]: value }).success).toBe(true)
  })

  it.each([
    ['id', 1.5],
    ['id', '1.5'],
    ['kind', 3],
    ['time', '25:00'],
    ['guid', 'a1b2c3d4e5f69a7b0c9d0e1f2a3b4c5d'],
    ['site', 'ftp://example.com'],
    ['card', '4111111111111112'],
    ['iban', 'GB82WEST12345698765433'],
    ['currency', 'ABC'],
  ])('rejects %s %j', (key, value) => {
    expect(StringFormats.safeParse({ [key]: value }).success).toBe(false)
  })

  it('trims before the format check', () => {
    expect(StringFormats.parse({ slug: ' a ', email: ' a@b.co ' })).toStrictEqual({
      slug: 'a',
      email: 'a@b.co',
    })
  })
})

describe('bigint-defaults', () => {
  it('checks a minimum beside a numeric exclusiveMinimum, and a maximum beside an exclusiveMaximum', () => {
    expect([5n, 6n, 7n, 8n].map((between) => Limits.safeParse({ between }).success)).toStrictEqual(
      [false, true, true, false],
    )
  })

  it('fills the int64 and bigint defaults as bigints', () => {
    expect(Limits.parse({})).toStrictEqual({ large: 9007199254740992n, big: 5n, maybe: 6n })
  })

  it('reads an int64 enum member beyond 2^53', () => {
    expect(Limits.parse({ level: "9007199254740992" }).level).toBe(9007199254740992n)
  })
})

describe('zod fixtures: wire-number runtime', () => {
  it.each<[string, string, number]>([
    ['ratio', '1.5', 1.5],
    ['ratio', '9007199254740993', 9007199254740992],
    ['score', '1e3', 1000],
    ['id', '-9007199254740991', -9007199254740991],
    ['count', '9007199254740991', 9007199254740991],
  ])('decodes %s=%s to %d', (key, text, expected) => {
    expect(WireNumberQuery.parse({ [key]: text })).toStrictEqual({ [key]: expected })
  })

  it.each<[string, string]>([
    ['ratio', '1e999'],
    ['ratio', '-1e999'],
    ['score', '1e999'],
    ['id', '9007199254740992'],
    ['id', '-9007199254740993'],
    ['count', '9007199254740993'],
  ])('rejects %s=%s, which overflows or loses precision', (key, text) => {
    expect(WireNumberQuery.safeParse({ [key]: text }).success).toBe(false)
  })
})

describe('pattern-unicode-flag: a pattern the u flag refuses is read as it is meant (#744)', () => {
  it.each([{}, { word: 'PAY' }, { phone: '123-4567' }, { snake: 'a_b' }, { mail: 'a@b' }, { brace: '{a}' }, { square: 'a]' }, { headers: { 'X-a': 1 } }, { fields: { x_a: 'a' } }, { fields: { b: 1 } }])('accepts %j', (value) => {
    expect(PatternUnicodeFlag.safeParse(value).success).toBe(true)
  })

  it.each([{ word: 'x' }, { phone: '1234567' }, { snake: 'ab' }, { mail: 'ab' }, { brace: 'a' }, { square: 'a' }, { headers: { a: 1 } }, { fields: { x_a: 1 } }])('rejects %j', (value) => {
    expect(PatternUnicodeFlag.safeParse(value).success).toBe(false)
  })
})

describe('zod fixtures: property-names-enum runtime', () => {
  it.each([{}, { none: {} }, { mixed: { a: 'x' } }, { record: {} }, { bare: {} }, { pattern: { ab: 1 } }, { open: { a: 1, ab: 'x' } }, { both: { a: 1 } }, { closed: {} }, { single: { a: 1 } }, { letters: { é: 1, 名前: 2 } }, { short: { ab: 1, 名前: 2, '😀😀': 3 } }])('accepts %j', (value) => {
    expect(PropertyNamesEnumSchema.safeParse(value).success).toBe(true)
  })

  it.each([{ none: { a: 'x' } }, { mixed: { b: 'x' } }, { record: { a: 'x' } }, { bare: { a: 1 } }, { pattern: { b: 1 } }, { open: { a: 1, b: 2 } }, { both: { b: 1 } }, { both: { B: 1 } }, { closed: { x: 1 } }, { single: { b: 1 } }, { letters: { 'p{L}': 1 } }, { letters: { a1: 1 } }, { short: { abc: 1 } }, { short: { '': 1 } }])('rejects %j, whose key propertyNames does not allow', (value) => {
    expect(PropertyNamesEnumSchema.safeParse(value).success).toBe(false)
  })
})

describe('not-any-value: a not of any value refuses every value (#736)', () => {
  it.each([{}, { empty: [{ id: 1 }] }, { always: [{ id: 1 }] }, { kept: null }, { kept: 1 }])('accepts %j', (value) => {
    expect(NotAnyValue.safeParse(value).success).toBe(true)
  })

  it.each([{ empty: [{}] }, { empty: [null] }, { always: [{}] }, { always: [{ id: 'a' }] }, { gone: 1 }, { gone: null }, { both: 'a' }])('rejects %j', (value) => {
    expect(NotAnyValue.safeParse(value).success).toBe(false)
  })
})

describe('zod fixtures: unevaluated-branches runtime', () => {
  it.each([{}, { a: 1, b: 2 }, { kind: 'x', x: 1 }, { kind: 'x', flag: true }, { kind: 'z', y: 1 }])('accepts %j, whose keys a property or a branch declares', (value) => {
    expect(UnevaluatedBranchesSchema.safeParse(value).success).toBe(true)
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
    expect(UnevaluatedBranchesSchema.safeParse(value).success).toBe(false)
  })
})

describe('wire-all-of-conditions: a not and an if in an allOf check the value read (#762)', () => {
  it.each([{}, { page: '1' }, { size: '15' }, { from: '4' }, { from: '10' }, { id: '3' }, { level: '15' }, { level: 'true' }, { tags: ['1', '2'] }])('accepts %j', (value) => {
    expect(WireAllOfConditions.safeParse(value).success).toBe(true)
  })

  it.each([{ page: '3' }, { size: '3' }, { size: '11' }, { from: '1' }, { from: '5' }, { from: '11' }, { id: '2' }, { level: '11' }, { tags: ['1', '3'] }])('rejects %j', (value) => {
    expect(WireAllOfConditions.safeParse(value).success).toBe(false)
  })
})

describe('wire-all-of-root: an if in the allOf of the parameters checks the values read (#762)', () => {
  it.each([{}, { page: '1' }, { page: '2', sort: 'name' }])('accepts %j', (value) => {
    expect(WireAllOfRoot.safeParse(value).success).toBe(true)
  })

  it.each([{ page: '2' }, { page: 'a', sort: 'name' }, { page: '1', cursor: 'x' }])('rejects %j', (value) => {
    expect(WireAllOfRoot.safeParse(value).success).toBe(false)
  })
})

describe('int64-ref-checks: a check reads an int64 behind a $ref (#761)', () => {
  it.each([{}, { ids: [1, 3] }, { others: [1, 2] }, { owner: { id: 1 } }, { owner: { id: 3, name: 'a' } }])('accepts %j', (value) => {
    expect(Int64RefChecks.safeParse(value).success).toBe(true)
  })

  it.each([{ ids: [1, 2] }, { others: [1, 3] }, { owner: { id: 3 } }])('rejects %j', (value) => {
    expect(Int64RefChecks.safeParse(value).success).toBe(false)
  })
})

describe('int64-inner-checks: a not, an if and a contains read the bigint (#761)', () => {
  it.each([{}, { id: 3 }, { id: '3' }, { size: 1 }, { size: 10 }, { parent: 4 }, { parent: null }, { items: [1, 3] }, { owner: { id: 1 } }, { owner: { id: 3, name: 'a' } }])('accepts %j', (value) => {
    expect(Int64InnerChecks.safeParse(value).success).toBe(true)
  })

  it.each([{ id: 1 }, { id: '2' }, { size: 15 }, { parent: 3 }, { items: [1, 2] }, { owner: { id: 3 } }])('rejects %j', (value) => {
    expect(Int64InnerChecks.safeParse(value).success).toBe(false)
  })
})

describe('zod fixtures: discriminator-own-values runtime', () => {
  it.each([{ type: 'eq', key: 'k' }, { type: 'ne', key: 'k' }, { type: 'and' }, { type: 'or' }])("accepts %j, whose type is a member's own value", (value) => {
    expect(DiscriminatorOwnValuesFilter.safeParse(value).success).toBe(true)
  })

  it.each([{ type: 'Comparison', key: 'k' }, { type: 'Compound' }, { type: 'xor' }])('rejects %j', (value) => {
    expect(DiscriminatorOwnValuesFilter.safeParse(value).success).toBe(false)
  })
})

describe('zod fixtures: unevaluated-shadowed runtime (#93)', () => {
  it.each([{ typed: { a: 'x', b: 's' } }, { open: { a: 'x', b: 1 } }])('accepts %j, whose extra keys additionalProperties evaluates', (value) => {
    expect(UnevaluatedShadowed.safeParse(value).success).toBe(true)
  })

  it.each([{ typed: { b: 1 } }])('rejects %j, which additionalProperties refuses', (value) => {
    expect(UnevaluatedShadowed.safeParse(value).success).toBe(false)
  })
})

describe('zod fixtures: dependent-own-keys runtime (#94)', () => {
  it.each([
    { dep: {} },
    { dep: { "it's": 1, 'back\\slash': 2 } },
    { dep: { toString: 1, x: 2 } },
    { req: { toString: 1 } },
  ])('accepts %j, whose own keys the dependencies hold', (value) => {
    expect(DependentOwnKeys.safeParse(value).success).toBe(true)
  })

  it.each([{ dep: { "it's": 1 } }, { dep: { toString: 1 } }, { req: {} }])('rejects %j, whose own key needs another', (value) => {
    expect(DependentOwnKeys.safeParse(value).success).toBe(false)
  })
})

describe('object-key-keywords (#131)', () => {
  const passes = (value) => KeyChecks.safeParse(value).success
  it.each([{"counted": {"a": 1, "b": 2}}, {"loose": {"x": 1}}, {"dep": {"a": 1, "b": 2}}, {"dep": {"b": 2}}, {"open": {"x": 1}}, {"strings": {"a": "x"}}, {"letters": {"abc": "x"}}])('accepts %j', (value) => {
    expect(passes(value)).toBe(true)
  })

  it.each([{"counted": {"a": 1}}, {"loose": {"x": 1, "y": 2}}, {"dep": {"a": 1}}, {"open": "text"}, {"open": 5}, {"strings": {}}, {"strings": {"a": 1}}, {"letters": {"abc": 1}}, {"letters": {"1": "x"}}])('rejects %j', (value) => {
    expect(passes(value)).toBe(false)
  })
})

describe('additional-beside-allof (#138)', () => {
  const passes = (value) => Closed.safeParse(value).success
  it.each([{"box": {}}, {"box": {"a": "x", "b": "y"}}, {"either": "x"}, {"either": {"a": 1}}, {}])('accepts %j', (value) => {
    expect(passes(value)).toBe(true)
  })

  it.each([{"box": {"c": 1}}, {"box": {"a": "x", "c": 1}}, {"either": {"c": 1}}, {"filled": {"c": 1}}])('rejects %j', (value) => {
    expect(passes(value)).toBe(false)
  })
})

describe('allof-keyword-messages (#145)', () => {
  const messages = (n: unknown) => Messaged.safeParse({ n }).error?.issues.map((i) => i.message)
  it.each([[10, ['high']], [1, ['low']], [7, undefined], ['x', undefined]])('%j reports %j', (n, expected) => {
    expect(messages(n)).toStrictEqual(expected)
  })
})

describe('allof-keyword-messages shared message (#145)', () => {
  it('reports a message two keywords share once', () => {
    expect(Messaged.safeParse({ s: 'b' }).error?.issues.map((i) => i.message)).toStrictEqual(['bad'])
  })
})

describe('proto-key (#161)', () => {
  it('fills an object default with __proto__ as an own key', () => {
    const out = Proto.parse(JSON.parse('{"__proto__":{"a":"x"}}'))
    expect(Object.hasOwn(out.opts ?? {}, '__proto__')).toBe(true)
  })
})

describe('open-object-keys (#170)', () => {
const openObjectAccepts = [{ merged: { a: 'x', b: 'y' } }, { open: { a: 'x', extra: 1 } }, { counted: { a: 1, b: 2 } }, { cond: { a: 'x', b: 'y' } }, { cond: { a: 'y' } }]
const openObjectRejects = [{ merged: { a: 'x' } }, { counted: { a: 1 } }, { cond: { a: 'x' } }]

  it.each(openObjectAccepts)('accepts %j', (value) => {
    expect(OpenObjectKeys.safeParse(value).success).toBe(true)
  })
  it.each(openObjectRejects)('rejects %j', (value) => {
    expect(OpenObjectKeys.safeParse(value).success).toBe(false)
  })
  it('keeps the undeclared keys of an open object', () => {
    expect(OpenObjectKeys.parse({ open: { a: 'x', extra: 1 } })).toStrictEqual({ open: { a: 'x', extra: 1 } })
  })
})

describe('pattern-code-points: a pattern reads an emoji as one character (#743)', () => {
  it.each([{}, { one: '😀' }, { one: 'a' }, { few: '😀😀😀' }, { other: '𠮷' }, { solid: '𠮷' }, { names: { '𠮷': 1 } }, { fields: { '𠮷': 'x' } }, { fields: { '𠮷𠮷': 1 } }])('accepts %j', (value) => {
    expect(PatternCodePoints.safeParse(value).success).toBe(true)
  })

  it.each([{ one: '😀😀' }, { few: '😀😀😀😀' }, { other: 'a' }, { solid: ' ' }, { names: { '𠮷𠮷': 1 } }, { fields: { '𠮷': 1 } }])('rejects %j', (value) => {
    expect(PatternCodePoints.safeParse(value).success).toBe(false)
  })
})

describe('int64-beside-combinator: an int64 beside a combinator stays in the result', () => {
  it('gives the keys of both sides, the id as a bigint', () => {
    const sent = { id: 1, limit: 2 }
    const read = { id: 1n, limit: 2 }
    const input = { all: sent, any: sent, one: sent, member: sent }
    expect(Int64BesideCombinator.parse(input)).toStrictEqual({ all: read, any: read, one: read, member: read, filled: read })
  })

  it.each([{ all: { id: 1, limit: 2 } }, { any: { id: 1, cursor: 'a' } }, { one: { id: 1, limit: 2 } }, { member: { id: 1, limit: 2 } }])('accepts %j', (value) => {
    expect(Int64BesideCombinator.safeParse(value).success).toBe(true)
  })

  it.each([{ all: { id: 1 } }, { all: { limit: 2 } }, { any: { id: 1 } }, { one: { limit: 2 } }, { member: { id: 'x', limit: 2 } }])('rejects %j', (value) => {
    expect(Int64BesideCombinator.safeParse(value).success).toBe(false)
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
    expect(SiblingObjectKeys.safeParse(value).success).toBe(true)
  })

  it.each([
    { bare: { a: 1 } },
    { required: {} },
    { required: { a: 5 } },
    { either: { a: 'x' } },
    { numberOrObject: { a: 1 } },
    { stringOrObject: { a: 1 } },
  ])('rejects %j', (value) => {
    expect(SiblingObjectKeys.safeParse(value).success).toBe(false)
  })
})

describe('sibling-object-transform: a transforming combinator merges with the sibling key (#261)', () => {
  it('checks the sibling key and decodes the int64 without a merge error', () => {
    expect(SiblingTransformed.parse({ a: 'x', id: 5 })).toStrictEqual({ a: 'x', id: 5n })
    expect(SiblingTransformed.safeParse({ id: 5 }).success).toBe(false)
  })
})

describe('sibling-object-keys: an untyped node merges and keeps its keys (#261)', () => {
  it('keeps the sibling key in the output', () => {
    expect(SiblingObjectKeys.parse({ bare: { a: 'x' } })).toStrictEqual({ bare: { a: 'x' } })
  })
})

describe('int64-array-default (#265)', () => {
  it('fills the default as bigints', () => {
    expect(Int64ArrayDefault.parse({})).toStrictEqual({ ids: [4n, 5n], nullable: [7n], rows: [{ id: 1n }] })
  })
})

describe('shadowed-globals (#337)', () => {
  it('reads Object through globalThis when a schema is named Object', () => {
    expect(ShadowedObject.parse({ a: 'x', b: 1 })).toStrictEqual({ a: 'x', b: 1 })
    expect(ShadowedObject.safeParse({}).success).toBe(false)
    expect(ShadowedObject.safeParse({ a: 'x' }).success).toBe(false)
  })
})

describe('combinator-beside (#321)', () => {
  const passes = (value: unknown) => Beside.safeParse(value).success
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

  const messages = (value: unknown) => Beside.safeParse(value).error?.issues.map((i) => i.message)
  it.each([
    [{ either: true }, ['a string or a number']],
    [{ any: 1 }, ['a string or a boolean']],
  ])('%j reports x-error-message beside the combinator', (value, expected) => {
    expect(messages(value)).toStrictEqual(expected)
  })
})

describe('object-type-beside-union: the type holds beside a combinator (#738)', () => {
  it.each([{}, { key: { id: 1 } }, { key: { slug: 'h' } }, { key: { id: 1, slug: 'h' } }, { maybe: null }, { maybe: { id: 1 } }, { both: { id: 1, slug: 'h' } }])('accepts %j', (value) => {
    expect(ObjectTypeBesideUnion.safeParse(value).success).toBe(true)
  })

  it.each([{ key: null }, { key: 'x' }, { key: true }, { key: 42 }, { key: [] }, { key: {} }, { maybe: 'x' }, { maybe: [] }, { maybe: {} }, { both: 'x' }, { both: { id: 1 } }])('rejects %j', (value) => {
    expect(ObjectTypeBesideUnion.safeParse(value).success).toBe(false)
  })
})

describe('allof-shadowed-key (#378)', () => {
  const passes = (value: unknown) => Shadowed.safeParse(value).success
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
  const passes = (value: unknown) => Unevaluated.safeParse(value).success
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

describe('type-list: a list of types with an array or an object takes each of them (#760)', () => {
  it.each([{}, { tags: 'ab' }, { tags: ['a'] }, { owner: { name: 'a' } }, { owner: 'a' }, { owner: null }, { limit: 1 }, { limit: '' }, { node: [1] }, { node: { id: 1 } }])('accepts %j', (value) => {
    expect(TypeList.safeParse(value).success).toBe(true)
  })

  it.each([{ tags: 'a' }, { tags: [1] }, { tags: 1 }, { owner: {} }, { owner: 1 }, { limit: 0 }, { limit: true }, { node: ['a'] }, { node: {} }, { node: 'a' }])('rejects %j', (value) => {
    expect(TypeList.safeParse(value).success).toBe(false)
  })
})

describe('prefix-items-contains: a contains checks a tuple too (#768)', () => {
  it.each([{}, { open: [3] }, { open: [1, 3] }, { rest: [5, 1, 6] }, { closed: [0, 1] }, { ids: [1, 3] }])('accepts %j', (value) => {
    expect(PrefixItemsContains.safeParse(value).success).toBe(true)
  })

  it.each([{ open: [] }, { open: [1, 2] }, { rest: [5, 1] }, { closed: [1, 2] }, { closed: [0, 0] }, { ids: [1, 2] }])('rejects %j', (value) => {
    expect(PrefixItemsContains.safeParse(value).success).toBe(false)
  })
})

describe('int64-required-member: a member that only checks an object merges with its int64 (#800)', () => {
  it('gives the id as a bigint, in either order', () => {
    const input = { first: { id: 1 }, last: { id: 1 }, named: { id: 1 } }
    expect(Int64RequiredMember.parse(input)).toStrictEqual({ first: { id: 1n }, last: { id: 1n }, named: { id: 1n } })
  })

  it.each([{ first: { id: 1 } }, { first: { id: 0 } }, { last: { id: -2 } }, { named: { id: 1 } }, { count: { id: 1, name: 'a' } }, { either: { id: 1 } }, { either: { name: 'a' } }, { nested: { id: 1, name: 'a' } }])('accepts %j', (value) => {
    expect(Int64RequiredMember.safeParse(value).success).toBe(true)
  })

  it.each([{ first: {} }, { first: { id: null } }, { last: { id: 'bad' } }, { last: {} }, { named: {} }, { count: { id: 1 } }, { either: {} }, { nested: { id: 1 } }])('rejects %j', (value) => {
    expect(Int64RequiredMember.safeParse(value).success).toBe(false)
  })
})

describe('unevaluated-union-keys (#388)', () => {
  const passes = (value: unknown) => UnionKeys.safeParse(value).success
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
  const passes = (value: unknown) => InnerDefault.safeParse(value).success
  it.each([{}, { p: {} }, { p: { b: 'x' } }])('accepts %j', (value) => {
    expect(passes(value)).toBe(true)
  })

  it('rejects a mistyped key', () => {
    expect(passes({ p: { b: 1 } })).toBe(false)
  })
})

describe('wire-query: an enum of strings and numbers reads each text as its member (#217)', () => {
  it.each([['1', 1], ['2', 2], ['none', 'none'], ['3', '3']])('reads %j as %j', (text, value) => {
    expect(WireQuery.parse({ level: text }).level).toBe(value)
  })
  it('refuses a text no member spells', () => {
    expect(WireQuery.safeParse({ level: '4' }).success).toBe(false)
  })
})

describe('wire-enum-shadowed: a member a string member spells (#292)', () => {
  it('fills a missing parameter with the default member, not its text', () => {
    expect(WireEnumShadowed.parse({})).toStrictEqual({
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
    expect(WireEnumShadowed.parse({ level: text }).level).toBe(value)
  })
  it('reads the text "true" as the string member', () => {
    expect(WireEnumShadowed.parse({ flag: 'true' }).flag).toBe('true')
  })
})

describe('wire-allof-default: a default in an allOf member of its own (#406)', () => {
  it('fills a missing parameter with the default', () => {
    expect(WireAllOfDefault.parse({})).toStrictEqual({ page: 1, level: 1 })
  })
  it('reads the text', () => {
    expect(WireAllOfDefault.parse({ page: '2', level: '2' })).toStrictEqual({ page: 2, level: 2 })
  })
})

describe('wire-enum-int64: a 64-bit enum of strings and numbers (#407)', () => {
  it('reads each number text as the bigint its member is', () => {
    expect(WireEnumInt64.parse({ rank: '-1', count: '0' })).toStrictEqual({ rank: -1n, count: 0n })
  })
  it('reads the other texts as their members', () => {
    expect(WireEnumInt64.parse({ rank: 'none', count: 'true' })).toStrictEqual({
      rank: 'none',
      count: true,
    })
  })
  it('fills a missing parameter with the default', () => {
    expect(WireEnumInt64.parse({})).toStrictEqual({ rank: 2n })
  })
  it('refuses a text no member spells', () => {
    expect(WireEnumInt64.safeParse({ rank: '3' }).success).toBe(false)
  })
})

describe('wire-const-union: a union of consts reads each text as its first member (#409)', () => {
  it('fills a missing parameter with the default member', () => {
    expect(WireConstUnion.parse({})).toStrictEqual({ level: 1, flag: true })
  })
  it('reads each text as the first member that takes it', () => {
    expect(WireConstUnion.parse({ level: '1', flag: 'true', mode: '1' })).toStrictEqual({
      level: '1',
      flag: 'true',
      mode: 1,
    })
    expect(WireConstUnion.parse({ level: '2', flag: 'yes' })).toStrictEqual({
      level: 2,
      flag: true,
    })
  })
  it('refuses a text no member reads', () => {
    expect(WireConstUnion.safeParse({ level: '3' }).success).toBe(false)
  })
})

describe('wire-default-reader: a default beside a $ref, an allOf or an array (#415)', () => {
  it('fills a missing parameter with the default', () => {
    expect(WireDefaultReader.parse({})).toStrictEqual({
      count: 1,
      limit: 10,
      page: 1,
      ids: [1, 2],
    })
  })
  it('reads the text where the reader reads text, and the value where it takes it', () => {
    expect(WireDefaultReader.parse({ count: 2, limit: 20, page: '2', ids: ['3'] })).toStrictEqual({
      count: 2,
      limit: 20,
      page: 2,
      ids: [3],
    })
  })
})

describe('wire-const-union-ref-enum: a $ref or one-value enum member reads as its const (#421)', () => {
  it('fills a missing parameter with the default member', () => {
    expect(WireConstUnionRefEnum.parse({})).toStrictEqual({
      level: 1,
      rank: 1,
      mode: 1,
      flag: true,
    })
  })
  it('reads each text as the first member that takes it', () => {
    expect(
      WireConstUnionRefEnum.parse({ level: '1', rank: '1', mode: '1', flag: 'true' }),
    ).toStrictEqual({ level: '1', rank: '1', mode: '1', flag: 'true' })
    expect(WireConstUnionRefEnum.parse({ rank: '2', flag: 'yes' })).toStrictEqual({
      level: 1,
      rank: 2,
      mode: 1,
      flag: true,
    })
  })
  it('refuses a text no member reads', () => {
    expect(WireConstUnionRefEnum.safeParse({ level: '2' }).success).toBe(false)
  })
})

describe('allof-member-default: a default in an allOf member of its own (#412)', () => {
  it('fills a missing property with the default read against the node', () => {
    expect(AllOfMemberDefault.parse({})).toStrictEqual({ retries: 3, label: 'none' })
  })
  it('leaves a property whose default the node refuses optional', () => {
    expect(AllOfMemberDefault.parse({ mode: 'strict' })).toStrictEqual({
      retries: 3,
      mode: 'strict',
      label: 'none',
    })
    expect(AllOfMemberDefault.safeParse({ mode: 'fast' }).success).toBe(false)
  })
})

describe('wire-const-union-mixed: a union of consts and other members reads in member order (#423)', () => {
  it('fills a missing parameter with the default member', () => {
    expect(WireConstUnionMixed.parse({})).toStrictEqual({ level: 1, rank: 1, count: 1 })
  })
  it('reads each text as the first member that takes it', () => {
    expect(
      WireConstUnionMixed.parse({ level: '1', rank: '1', count: '1', flag: '1' }),
    ).toStrictEqual({ level: '1', rank: '1', count: '1', flag: true })
    expect(
      WireConstUnionMixed.parse({ level: 'yes', rank: '2', count: '2', flag: 'no' }),
    ).toStrictEqual({ level: true, rank: 2, count: 2, flag: false })
    expect(WireConstUnionMixed.parse({ count: 'none' }).count).toBe('none')
  })
  it('refuses a text no member reads', () => {
    expect(WireConstUnionMixed.safeParse({ level: '2' }).success).toBe(false)
    expect(WireConstUnionMixed.safeParse({ flag: '2' }).success).toBe(false)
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
    expect(PatternEngines.safeParse({ [key]: value }).success).toBe(accepted)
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
    expect(RefSiblings.safeParse({ [key]: value }).success).toBe(accepted)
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
    expect(Untyped.safeParse({ [key]: value }).success).toBe(accepted)
  })
})

describe('keywords-beside-combinator: every keyword beside a combinator holds (#740)', () => {
  it.each([{}, { nickname: 'abc' }, { code: 'abc' }, { code: null }, { count: 3 }, { list: ['a', 'b'] }, { list: null }, { unit: 'a' }, { kind: 'a' }, { owner: 1 }, { owner: [1, 2] }])('accepts %j', (value) => {
    expect(KeywordsBesideCombinator.safeParse(value).success).toBe(true)
  })

  it.each([{ nickname: 'abcd' }, { code: 'x' }, { count: 9 }, { list: ['a'] }, { list: [1, 2] }, { unit: 'x' }, { kind: 'x' }, { owner: [1] }])('rejects %j', (value) => {
    expect(KeywordsBesideCombinator.safeParse(value).success).toBe(false)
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
    expect(Tuples.safeParse({ [key]: value }).success).toBe(accepted)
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
    expect(Lists.safeParse({ [key]: value }).success).toBe(accepted)
  })
})

describe('object-default-keys: an object default keeps the keys of every part (#763)', () => {
  it('gives the whole default, and none where a required key is missing', () => {
    const paging = { page: 1, limit: 10 }
    expect(ObjectDefaultKeys.parse({})).toStrictEqual({ paging, all: paging, members: paging })
  })

  it.each([{}, { paging: { page: 1, cursor: 'a' } }, { all: { page: 1, limit: 2 } }, { members: { page: 1, limit: 2 } }])('accepts %j', (value) => {
    expect(ObjectDefaultKeys.safeParse(value).success).toBe(true)
  })

  it.each([{ paging: { page: 1 } }, { paging: { limit: 1 } }, { all: { page: 1 } }, { members: { limit: 1 } }])('rejects %j', (value) => {
    expect(ObjectDefaultKeys.safeParse(value).success).toBe(false)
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
    expect(AllOfSiblings.safeParse({ [key]: value }).success).toBe(accepted)
  })

  it('accepts an object that leaves every property out', () => {
    expect(AllOfSiblings.safeParse({}).success).toBe(true)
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
    expect(UnionBesideType.safeParse({ [key]: value }).success).toBe(accepted)
  })

  it.each<[unknown, readonly string[]]>([
    ['ab', ['a code']],
    [42, ['a code', 'a code']],
  ])('code: %j reports the message the node gives', (code, messages) => {
    const result = UnionBesideType.safeParse({ code })
    expect(result.success ? [] : result.error.issues.map((issue) => issue.message)).toStrictEqual(
      messages,
    )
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
    expect(Conditional.safeParse({ [key]: value }).success).toBe(accepted)
  })
})

describe('bigint-number-type: an integer-or-number default is a number (#401)', () => {
  it('fills in a number where the schema reads a number, and a bigint where it reads one', () => {
    expect(BigintNumberCounter.parse({})).toStrictEqual({ mixed: 5, text: 7, big: 5n })
  })
})

describe('allof-int64-integer: a plain integer member beside a 64-bit one reads the same bigint (#402)', () => {
  const read = ((input: unknown) => { const r = Amounts.safeParse(input); return r.success ? r.data : null })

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

describe('int64-digit-default: a 64-bit default written as digits keeps them (#312)', () => {
  it('fills in the exact bigint, and leaves out a default past the int64 range', () => {
    expect(DigitDefaults.parse({})).toStrictEqual({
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

describe('catch-prefault-values: x-catch and x-prefault are read as a default is (#404)', () => {
  it('falls back to a bigint on a 64-bit integer and fills in a number first', () => {
    expect(Fallbacks.parse({ count: 'oops' })).toStrictEqual({ count: 7n, level: 3 })
  })

  it('leaves out a fallback the node does not take', () => {
    expect(Fallbacks.safeParse({ count: 1, level: 1, mode: 'z' }).success).toBe(false)
  })
})

describe('ref-array-items: an array beside a $ref applies with the reference (#432)', () => {
  it.each([
    [{ ids: [1, 2] }, true],
    [{ ids: [0] }, false],
    [{ ids: [1, 2, 3, 4] }, false],
    [{ ids: 'x' }, false],
  ])('%j is accepted: %s', (input, accepted) => {
    expect(Batch.safeParse(input).success).toBe(accepted)
  })

  it('fills a missing property with the node\'s own default', () => {
    expect(Batch.parse({})).toStrictEqual({ ids: [1] })
  })
})

describe('wire-boolean-value: a boolean with x-coerce: false reads the value on the wire (#442)', () => {
  it('reads a boolean as it is, and text where the node is coerced', () => {
    expect(WireBooleanValue.parse({ read: true, text: 'true' })).toStrictEqual({
      read: true,
      text: true,
    })
  })

  it('refuses text where the value is read', () => {
    expect(WireBooleanValue.safeParse({ read: 'true' }).success).toBe(false)
  })

  it('reads the text 1 as the const beside the boolean, not as true', () => {
    expect(WireBooleanValue.parse({ either: '1' })).toStrictEqual({ either: 1 })
    expect(WireBooleanValue.parse({ either: false })).toStrictEqual({ either: false })
  })
})

describe('wire-union-bigint-default: a default for a 64-bit union member (#424)', () => {
  const read = (value: unknown) => WireUnionBigintDefault.parse(value)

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

describe('not-keywords: a not is refused only by a value its whole schema takes (#591)', () => {
  it.each([{ short: 'ab' }, { short: 5 }, { name: 'x' }, { small: -1 }, { small: 'x' }])('accepts %j', (value) => {
    expect(NotKeywords.safeParse(value).success).toBe(true)
  })

  it.each([{ short: 'a' }, { short: '' }, { name: 'root' }, { small: 0 }, { small: 3 }])('rejects %j', (value) => {
    expect(NotKeywords.safeParse(value).success).toBe(false)
  })
})

describe('conditional-scalar: if / then / else hold on a string, a number and an array (#592)', () => {
  it.each([{ code: 'x' }, { code: 'ab' }, { level: 10 }, { level: 2 }, { tags: [1] }, { tags: [1, 2] }])('accepts %j', (value) => {
    expect(ScalarConditionals.safeParse(value).success).toBe(true)
  })

  it.each([{ code: 'a' }, { code: '' }, { level: 11 }, { level: 4 }, { tags: [] }])('rejects %j', (value) => {
    expect(ScalarConditionals.safeParse(value).success).toBe(false)
  })
})

describe('conditional-untyped: if / then / else hold for a value of any type (#723)', () => {
  it.each([{}, { amount: '12' }, { amount: 0 }, { size: 'xl' }, { size: 1 }, { note: 'ab' }, { note: 1 }, { note: null }, { contact: 'a' }, { contact: { phone: '110' } }])('accepts %j', (value) => {
    expect(UntypedConditionals.safeParse(value).success).toBe(true)
  })

  it.each([{ amount: 'a' }, { amount: '' }, { amount: -1 }, { amount: true }, { size: 20 }, { size: 'm' }, { note: 'a' }, { contact: {} }, { contact: { phone: '1' } }, { contact: 1 }])('rejects %j', (value) => {
    expect(UntypedConditionals.safeParse(value).success).toBe(false)
  })

  const message = (value: unknown) => {
    const result = UntypedConditionals.safeParse(value)
    return result.success ? 'ok' : result.error.issues.map((issue) => issue.message).join('; ')
  }

  it.each<[unknown, string]>([
    [{ amount: 'a' }, 'digits only'],
    [{ amount: -1 }, 'not below zero'],
  ])('%j reports %j', (value, expected) => {
    expect(message(value)).toBe(expected)
  })
})

describe('not-beside-combinator: a not holds with the combinator beside it (#723)', () => {
  it.each([{}, { code: 'admin' }, { code: 1 }, { name: 'ab' }, { pet: { meow: 'm' } }, { pet: { bark: 'b', age: 1 } }, { id: 1 }, { id: true }])('accepts %j', (value) => {
    expect(Exclusions.safeParse(value).success).toBe(true)
  })

  it.each([{ code: 'root' }, { code: true }, { name: 'xy' }, { name: 'a' }, { pet: { meow: 'm', moo: 1 } }, { pet: {} }, { id: 0 }, { id: false }, { id: 'a' }])('rejects %j', (value) => {
    expect(Exclusions.safeParse(value).success).toBe(false)
  })

  const message = (value: unknown) => {
    const result = Exclusions.safeParse(value)
    return result.success ? 'ok' : result.error.issues.map((issue) => issue.message).join('; ')
  }

  it.each<[unknown, string]>([
    [{ pet: { meow: 'm', moo: 1 } }, 'a cow is no pet'],
  ])('%j reports %j', (value, expected) => {
    expect(message(value)).toBe(expected)
  })
})

describe('wire-checks: a keyword that holds a schema checks the value read from the text (#724)', () => {
  it.each([{}, {page: '3'}, {size: '9'}, {size: '15'}, {tags: ['x', 'y']}, {ids: ['1', '7']}, {limit: '1'}, {limit: 'true'}, {from: '1', to: '7'}, {to: '1'}])('accepts %j', (value) => {
    expect(WireChecks.safeParse(value).success).toBe(true)
  })

  it.each([{page: '1'}, {page: 'x'}, {size: '11'}, {tags: ['x']}, {ids: ['1', '2']}, {limit: '0'}, {from: '1', to: '1'}])('rejects %j', (value) => {
    expect(WireChecks.safeParse(value).success).toBe(false)
  })
})

describe('not-only-ref: a not that is only a $ref refuses what the definition takes (#725)', () => {
  it.each([{}, { name: 'abc' }, { level: 'abc' }, { size: 3 }, { size: 'a' }, { owner: { nick: 'abc' } }, { owner: { nick: null } }])('accepts %j', (value) => {
    expect(NotOnlyRef.safeParse(value).success).toBe(true)
  })

  it.each([{ name: 'ab' }, { level: 'a' }, { size: 2 }, { owner: { nick: 'ab' } }])('rejects %j', (value) => {
    expect(NotOnlyRef.safeParse(value).success).toBe(false)
  })
})

describe('false-schema: a property or definition whose schema is false takes no value (#649)', () => {
  it.each([{ name: 'A' }])('accepts %j', (value) => {
    expect(FalseSchema.safeParse(value).success).toBe(true)
  })

  it.each([{ name: 'A', legacyId: 42 }, { name: 'A', legacyId: null }, { name: 'A', coupon: 'SAVE' }, {}, { name: 'A', extra: 1 }])('rejects %j', (value) => {
    expect(FalseSchema.safeParse(value).success).toBe(false)
  })
})

describe('not-beside-keywords: the keywords beside a not hold without a type (#653)', () => {
  it.each([{ contact: { name: 'A' } }, { method: { name: 'A' } }, { method: { name: 'A', email: 'e' } }, { code: 'abc' }, { code: 1 }])('accepts %j', (value) => {
    expect(Contacts.safeParse(value).success).toBe(true)
  })

  it.each([{ contact: {} }, { contact: { name: 1 } }, { contact: null }, { method: { email: 'e' } }, { method: { name: 'A', email: 'e', phone: 'p' } }, { code: 'a' }, { code: 'ab' }])('rejects %j', (value) => {
    expect(Contacts.safeParse(value).success).toBe(false)
  })
})

describe('ref-in-not: a not that holds a $ref is checked, beside null, an enum and a brand too (#721)', () => {
  it.each([{}, { owner: { team: 'ops' } }, { owner: 'core' }, { reviewer: null }, { reviewer: {} }, { title: "it's open" }, { title: 'closed' }, { labels: [] }, { labels: ['abc', 'a'] }])('accepts %j', (value) => {
    expect(RefInNot.safeParse(value).success).toBe(true)
  })

  it.each([{ owner: { team: 'core' } }, { reviewer: { team: 'docs' } }, { title: 'ab' }, { title: 'open' }, { labels: ['a', 'ab'] }])('rejects %j', (value) => {
    expect(RefInNot.safeParse(value).success).toBe(false)
  })
})

describe('ref-in-conditional: an if that is a $ref is checked, beside null and an enum too (#721)', () => {
  it.each([{}, { code: null }, { code: 'x' }, { code: 'abc' }, { size: "child's" }, { size: 'xs' }, { size: 'large' }])('accepts %j', (value) => {
    expect(RefInConditional.safeParse(value).success).toBe(true)
  })

  it.each([{ code: '' }, { code: 'a' }, { code: 'ab' }, { size: 's' }, { size: 'xl' }])('rejects %j', (value) => {
    expect(RefInConditional.safeParse(value).success).toBe(false)
  })
})

describe('oneof-beside-anyof: a oneOf and an anyOf on one object both apply (#643)', () => {
  it.each([{ email: 'a', first: 'A' }, { phone: 'b', last: 'L' }, { email: 'a', first: 'A', last: 'L' }])('accepts %j', (value) => {
    expect(Contact.safeParse(value).success).toBe(true)
  })

  it.each([{ email: 'a' }, { phone: 'b' }, { first: 'A' }, {}, { email: 1, first: 'A' }, { email: 'a', phone: 'b', first: 'A' }])('rejects %j', (value) => {
    expect(Contact.safeParse(value).success).toBe(false)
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
    expect(UniqueBatch.safeParse(value).success).toBe(true)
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
    expect(UniqueBatch.safeParse(value).success).toBe(false)
  })

  it('compares the elements as they were sent, before a default fills them', () => {
    const value = { defaults: [{}, { qty: 1 }] }
    expect(UniqueBatch.parse(value)).toStrictEqual({ defaults: [{ qty: 1 }, { qty: 1 }] })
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
    expect(UnevaluatedOrder.safeParse(value).success).toBe(true)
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
    expect(UnevaluatedOrder.safeParse(value).success).toBe(false)
  })
})

describe('wire-union-keywords: a keyword beside a union checks the value the union reads from the text (#845)', () => {
  it.each([{}, { count: '3' }, { count: '5' }, { rank: '2' }, { rank: 'true' }, { code: '123456' }, { code: 'abc' }, { level: '3' }, { level: 'high' }])('accepts %j', (value) => {
    expect(WireUnionKeywords.safeParse(value).success).toBe(true)
  })

  it.each([{ count: '9' }, { count: '0' }, { rank: '6' }, { code: 'abcd' }, { level: '9' }])('rejects %j', (value) => {
    expect(WireUnionKeywords.safeParse(value).success).toBe(false)
  })
})

describe('enum-multiple-of: an enum or a const keeps only the values multipleOf takes (#864)', () => {
  it.each([{}, { even: 2 }, { even: 4 }, { tenths: 0.3 }])('accepts %j', (value) => {
    expect(EnumMultipleOf.safeParse(value).success).toBe(true)
  })

  it.each([{ even: 1 }, { even: 3 }, { tenths: 0.35 }, { none: 3 }])('rejects %j', (value) => {
    expect(EnumMultipleOf.safeParse(value).success).toBe(false)
  })
})

describe('const-beside-enum: a const holds only where the enum beside it lists it (#865)', () => {
  it.each([{}, { listed: 2 }, { reordered: { a: 1, b: 2 } }])('accepts %j', (value) => {
    expect(ConstBesideEnum.safeParse(value).success).toBe(true)
  })

  it.each([{ listed: 3 }, { unlisted: 1 }, { unlisted: 2 }, { reordered: { a: 1 } }])('rejects %j', (value) => {
    expect(ConstBesideEnum.safeParse(value).success).toBe(false)
  })
})

describe('param-json-content-text: text that is not JSON is an issue, never the value checked (#872)', () => {
  it('reads the JSON text of a string', () => {
    expect(ParamJsonContentText.parse('"abc"')).toBe('abc')
  })

  it.each(['abc', '', '{', '123'])('rejects %j', (value) => {
    expect(ParamJsonContentText.safeParse(value).success).toBe(false)
  })
})

describe('param-json-content-defs: a definition reads the JSON value, not text (#876)', () => {
  it.each<[string, unknown]>([
    ['{"name":"abc"}', { name: 'abc' }],
    ['{"name":"123"}', { name: '123' }],
    ['{"count":5}', { count: 5 }],
  ])('reads %s', (text, expected) => {
    expect(ParamJsonContentDefs.parse(text)).toStrictEqual(expected)
  })

  it.each(['{"count":"5"}', '{"name":1}', 'abc'])('rejects %j', (value) => {
    expect(ParamJsonContentDefs.safeParse(value).success).toBe(false)
  })
})

describe('param-json-content-empty: an empty value stands for an absent one (#873)', () => {
  it('reads the JSON text', () => {
    expect(ParamJsonContentEmpty.parse('[1,2]')).toStrictEqual([1, 2])
  })

  it.each(['', 'abc', '["1"]'])('rejects %j', (value) => {
    expect(ParamJsonContentEmpty.safeParse(value).success).toBe(false)
  })
})

describe('param-json-content-property: a property read as JSON takes its value or its text (#873)', () => {
  it.each<[unknown, unknown]>([
    [{ filter: '{"q":"a"}' }, { filter: { q: 'a' } }],
    [{ filter: { q: 'a' } }, { filter: { q: 'a' } }],
  ])('reads %j', (value, expected) => {
    expect(ParamJsonContentProperty.parse(value)).toStrictEqual(expected)
  })

  it.each([{ filter: 'abc' }, { filter: '{"q":1}' }])('rejects %j', (value) => {
    expect(ParamJsonContentProperty.safeParse(value).success).toBe(false)
  })
})

describe('param-json-content-self: a schema read as JSON that refers to itself (#873 review)', () => {
  it('reads the JSON text', () => {
    expect(ParamJsonContentSelf.parse('{"label":"a","next":{"label":"b"}}')).toStrictEqual({ label: 'a', next: { label: 'b' } })
  })

  it.each(['abc', '{"next":{"label":1}}'])('rejects %j', (value) => {
    expect(ParamJsonContentSelf.safeParse(value).success).toBe(false)
  })
})

describe('param-json-content-cycle: a property read as JSON whose definition refers back to the root (#873 review)', () => {
  it('reads the JSON text', () => {
    expect(ParamJsonContentCycle.parse({ filter: '{"x":"a","back":{"q":"b"}}' })).toStrictEqual({ filter: { x: 'a', back: { q: 'b' } } })
  })

  it.each([{ filter: 'abc' }, { filter: '{"x":1}' }])('rejects %j', (value) => {
    expect(ParamJsonContentCycle.safeParse(value).success).toBe(false)
  })
})
