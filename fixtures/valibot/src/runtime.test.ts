import * as v from 'valibot'
import { IdsSchema as Int64ArrayDefault } from '../int64-array-default/output.ts'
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
import { NamedSchema as InheritedNameKeys } from '../inherited-name-keys/output.ts'
import { ShapeSchema as DiscriminatorProto } from '../discriminator-proto/output.ts'
import { KeysSchema as UntypedKeywordMessages } from '../untyped-keyword-messages/output.ts'
import { ConfigSchema as AdditionalConfig } from '../additional-properties/output.ts'
import { BoundedSchema as Bounded } from '../allof-keyword/output.ts'
import { MessagedSchema as Messaged } from '../allof-keyword-messages/output.ts'
import { AmountSchema as Amount } from '../not-int64/output.ts'
import { ChoiceSchema as EnumBesideKeywords } from '../enum-beside-keywords/output.ts'
import { RequestSchema as ObjectErrorMessage } from '../object-error-message/output.ts'
import { FiltersSchema as Filters } from '../object-default/output.ts'
import { HeadersSchema as Headers } from '../param-header-array/output.ts'
import { MetadataSchema as Metadata } from '../pattern-hex/output.ts'
import { CommandSchema as ConstMember } from '../const-member/output.ts'
import { CombinedSchema as Combined } from '../allof/output.ts'
import { MergedSchema as Merged } from '../allof-message/output.ts'
import { PetSchema as DiscriminatedPet } from '../discriminated-union/output.ts'
import { AddressSchema as IfThenElseAddress } from '../if-then-else/output.ts'
import { UploadSchema as NotUndeclaredKey } from '../not-undeclared-key/output.ts'
import { CodeSchema as LengthMessageCode } from '../length-message/output.ts'
import { BatchSchema as ListBesideObjectKeywords } from '../list-beside-object-keywords/output.ts'
import { StringOrNumberSchema as StringOrNumber } from '../anyof/output.ts'
import { RequestSchema as RequiredUndeclaredKey } from '../required-undeclared-key/output.ts'
import { RequestSchema as TupleItemsMessage } from '../tuple-items-message/output.ts'
import { BrandedTypesSchema as BrandedTypes } from '../brand/output.ts'
import { ASchema as CircularA } from '../circular/output.ts'
import { UserSchema as DefsUser } from '../$defs/output.ts'
import { ASchema as DefinitionsA } from '../definitions/output.ts'
import { PatternSchema as PatternUnicodeFlag } from '../pattern-unicode-flag/output.ts'
import { UserSchema as ErrorUser } from '../error-messages/output.ts'
import { UserSchema as MetaUser } from '../meta/output.ts'
import { OrderSchema as Order } from '../nested/output.ts'
import { NotStringSchema as NotString } from '../not/output.ts'
import { BatchSchema as NotAnyValue } from '../not-any-value/output.ts'
import { ShapeSchema as Shape } from '../oneof/output.ts'
import { ConfigSchema as ReadonlyConfig } from '../readonly/output.ts'
import { Schema as SelfSchema } from '../self-reference/output.ts'
import { Schema as DateTimeSchema } from '../date-time/output.ts'
import { OrderSchema as Int64InnerChecks } from '../int64-inner-checks/output.ts'
import { FilterSchema as WireAllOfConditions } from '../wire-all-of-conditions/output.ts'
import { SearchSchema as WireAllOfRoot } from '../wire-all-of-root/output.ts'
import { BatchSchema as Int64RefChecks } from '../int64-ref-checks/output.ts'
import { PatternsSchema as PatternEngines } from '../pattern-engines/output.ts'
import { TuplesSchema as Tuples } from '../prefix-items-shape/output.ts'
import { ListsSchema as Lists } from '../items-list/output.ts'
import { BesideSchema as AllOfSiblings } from '../allof-siblings/output.ts'
import { GlyphSchema as PatternCodePoints } from '../pattern-code-points/output.ts'
import { BesideSchema as UnionBesideType } from '../union-beside-type/output.ts'
import { RequestSchema as Int64BesideCombinator } from '../int64-beside-combinator/output.ts'
import { ConditionalSchema as Conditional } from '../conditional-beside/output.ts'
import { CounterSchema as BigintNumberCounter } from '../bigint-number-type/output.ts'
import { AmountsSchema as Amounts } from '../allof-int64-integer/output.ts'
import { DigitsSchema as DigitDefaults } from '../int64-digit-default/output.ts'
import { BatchSchema as Batch } from '../ref-array-items/output.ts'
import { QuerySchema as WireNullTextReader } from '../wire-null-text-reader/output.ts'
import { LookupSchema as ObjectTypeBesideUnion } from '../object-type-beside-union/output.ts'
import { QuerySchema as WireArrayDefaultElements } from '../wire-array-default-elements/output.ts'
import { QuerySchema as WireObjectDefaultFields } from '../wire-object-default-fields/output.ts'
import { RowSchema as PrefixItemsContains } from '../prefix-items-contains/output.ts'
import { QuerySchema as WireUnionTypeDefault } from '../wire-union-type-default/output.ts'
import { RequestSchema as Int64RequiredMember } from '../int64-required-member/output.ts'
import { SearchSchema as TypeList } from '../type-list/output.ts'
import { QuerySchema as WireUnionBigintDefault } from '../wire-union-bigint-default/output.ts'
import { RefSiblingsSchema as RefSiblings } from '../ref-siblings/output.ts'
import { UntypedSchema as Untyped } from '../untyped-keywords/output.ts'
import { Schema as SimpleSchema } from '../simple/output.ts'
import { OrderSchema as SplitNestedOrder } from '../split-nested/output.ts'
import { UserSchema as SplitRefsUser } from '../split-refs/output.ts'
import { UserSchema as TitleUser } from '../title/output.ts'
import { QuerySchema as WireQuery } from '../wire-query/output.ts'
import { QuerySchema as WireEnumShadowed } from '../wire-enum-shadowed/output.ts'
import { QuerySchema as WireAllOfDefault } from '../wire-allof-default/output.ts'
import { QuerySchema as WireEnumInt64 } from '../wire-enum-int64/output.ts'
import { QuerySchema as WireConstUnion } from '../wire-const-union/output.ts'
import { ProfileSchema as KeywordsBesideCombinator } from '../keywords-beside-combinator/output.ts'
import { QuerySchema as WireConstUnionMixed } from '../wire-const-union-mixed/output.ts'
import { QuerySchema as WireDefaultReader } from '../wire-default-reader/output.ts'
import { QuerySchema as WireChecks } from '../wire-checks/output.ts'
import { QuerySchema as WireUnionKeywords } from '../wire-union-keywords/output.ts'
import { QuerySchema as WireConstUnionRefEnum } from '../wire-const-union-ref-enum/output.ts'
import { RequestSchema as ObjectDefaultKeys } from '../object-default-keys/output.ts'
import { Schema as UnevaluatedBranchesSchema } from '../unevaluated-branches/output.ts'
import { Schema as PropertyNamesEnumSchema } from '../property-names-enum/output.ts'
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
import { StepsSchema as MultipleOfFraction } from '../multiple-of-fraction/output.ts'
import { ObjectSchema as ShadowedObject } from '../shadowed-globals/output.ts'
import { SurveySchema as RequiredMessage } from '../required-message/output.ts'
import { PairSchema as EnumArrayMembers } from '../enum-array-members/output.ts'
import { StepsSchema as EnumMultipleOf } from '../enum-multiple-of/output.ts'
import { PicksSchema as ConstBesideEnum } from '../const-beside-enum/output.ts'

// valibot 1.3.x internals exposed in issue objects.
const NAME_REGEX = /^[a-zA-Z]+$/
const EMAIL_REGEX = /^[\w+-]+(?:\.[\w+-]+)*@[\da-zA-Z]+(?:[.-][\da-zA-Z]+)*\.[a-zA-Z]{2,}$/u
// `format: uuid` is checked with the regex Zod uses, so the five targets agree on versions.
const UUID_REGEX =
  /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/
const IS_INTEGER = Number.isInteger
// valibot 1.3 multipleOf check stores the divisor as the requirement.
const MULTIPLE_OF_REQUIREMENT = 1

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
    expect(v.safeParse(RootRefInDefinition, value).success).toBe(expected)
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
      const result = v.safeParse(schema, value)
      expect(result.success ? result.output : null).toStrictEqual(expected)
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
    expect(v.safeParse(RootNameCollisionCyclic, value).success).toBe(expected)
  })
})

describe('enum-int64-mixed-body: a JSON value is read into a mixed 64-bit enum (#418)', () => {
  const read = (value: unknown) => {
    const result = v.safeParse(EnumInt64MixedBody, value)
    return result.success ? result.output : null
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

describe('required-message: a missing required key reports its x-required-message (#175)', () => {
  const messages = (value: unknown) => {
    const result = v.safeParse(RequiredMessage, value)
    return result.success ? [] : result.issues.map((issue) => issue.message)
  }

  it.each<[unknown, readonly string[]]>([
    [{ summary: 's', body: 'b', note: 'n' }, ['Enter a title']],
    [{ title: 't', body: 'b', note: 'n' }, ['Enter a title']],
    [{ title: 't', summary: 's', note: 'n' }, ['Enter a body']],
    [
      { title: 't', summary: 's', body: 'b' },
      ['Invalid key: Expected "note" but received undefined'],
    ],
    [
      {},
      [
        'Enter a title',
        'Enter a title',
        'Enter a body',
        'Invalid key: Expected "note" but received undefined',
      ],
    ],
    [1, ['Invalid type: Expected Object but received 1']],
    [{ title: 't', summary: 's', body: 'b', note: 'n' }, []],
  ])('reports %j', (value, expected) => {
    expect(messages(value)).toStrictEqual(expected)
  })

  it.each<[string, () => void, () => void]>([
    ['for v.object', () => v.setSpecificMessage(v.object, 'Set'), () => v.deleteSpecificMessage(v.object)],
    ['for every schema', () => v.setSchemaMessage('Set'), () => v.deleteSchemaMessage()],
    ['for every issue', () => v.setGlobalMessage('Set'), () => v.deleteGlobalMessage()],
  ])('keeps a message set %s on the issues of the other keys', (_, set, remove) => {
    set()
    try {
      expect(messages({})).toStrictEqual(['Enter a title', 'Enter a title', 'Enter a body', 'Set'])
    } finally {
      remove()
    }
  })
})

describe('message-fallbacks: an empty message is none, and a keyword with none reports the node\'s (#358)', () => {
  const message = (value: unknown) => {
    const result = v.safeParse(MessageFallbacks, value)
    return result.success ? 'ok' : result.issues[0]?.message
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
    expect(message({ code: 'a' })).toBe('Invalid code points: Expected >=2 but received 1')
  })

  it('takes a value that meets them', () => {
    expect(message({ tags: ['a', 'b'], name: 'ab', code: 'ab' })).toBe('ok')
  })
})

describe('untyped-keyword-messages', () => {
  const message = (value: unknown) => {
    const result = v.safeParse(UntypedKeywordMessages, value)
    return result.success ? 'ok' : result.issues.map((issue) => issue.message).join('; ')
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

describe('additional-beside-issues: a key refused beside a combinator is reported at its path (#333)', () => {
  const first = (value: unknown) => {
    const result = v.safeParse(AdditionalBesideIssues, value)
    const issue = result.success ? undefined : result.issues[0]
    return issue === undefined ? 'ok' : [issue.path?.map((item) => item.key), issue.message]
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
    [{ untyped: { k: 'x', extra: 1 } }, [['untyped', 'extra'], 'Invalid key: Expected never but received "extra"']],
  ])('reads %j', (value, expected) => {
    expect(first(value)).toStrictEqual(expected)
  })

  it('keeps the keys it checked', () => {
    expect(v.parse(AdditionalBesideIssues, { held: { k: 'x', extra: 5 } })).toStrictEqual({
      held: { k: 'x', extra: 5 },
    })
  })
})

describe('inherited-name-keys', () => {
  const read = (value: unknown) => {
    const result = v.safeParse(InheritedNameKeys, value)
    return result.success ? result.output : 'refused'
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

describe('discriminator-proto: a discriminator Valibot objects do not read (#250, #304)', () => {
  const read = (value: unknown) => {
    const result = v.safeParse(DiscriminatorProto, value)
    return result.success ? result.output : 'refused'
  }

  it('loads, and tells the members apart by their shapes', () => {
    expect(read(JSON.parse('{"__proto__":"A","x":"a"}'))).toStrictEqual({ x: 'a' })
    expect(read(JSON.parse('{"__proto__":"B","y":1}'))).toStrictEqual({ y: 1 })
    expect(read({ x: 1 })).toBe('refused')
    expect(globalThis.Object.getPrototypeOf(read(JSON.parse('{"__proto__":"A","x":"a"}')))).toBe(
      globalThis.Object.prototype,
    )
  })
})

describe('error-messages: User', () => {
  it('safeParse valid input -> success', () => {
    const result = v.safeParse(ErrorUser, { name: 'taro', age: 30, tags: ['x', 'y'] })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.output).toStrictEqual({ name: 'taro', age: 30, tags: ['x', 'y'] })
    }
  })

  it('safeParse short name -> Name too short', () => {
    const input = { name: 'a', age: 10, tags: ['x'] }
    const result = v.safeParse(ErrorUser, input)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.issues).toStrictEqual([
        {
          kind: 'validation',
          type: 'min_code_points',
          input: 'a',
          expected: '>=3',
          received: '1',
          message: 'Name too short',
          requirement: 3,
          path: [{ type: 'object', origin: 'value', input, key: 'name', value: 'a' }],
          issues: undefined,
          lang: undefined,
          abortEarly: undefined,
          abortPipeEarly: undefined,
        },
      ])
    }
  })

  it('safeParse non-alphabetic name -> regex message', () => {
    const input = { name: 'a1b', age: 10, tags: ['x'] }
    const result = v.safeParse(ErrorUser, input)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.issues).toStrictEqual([
        {
          kind: 'validation',
          type: 'regex',
          input: 'a1b',
          expected: '/^[a-zA-Z]+$/',
          received: '"a1b"',
          message: 'Only alphabetic characters',
          requirement: NAME_REGEX,
          path: [{ type: 'object', origin: 'value', input, key: 'name', value: 'a1b' }],
          issues: undefined,
          lang: undefined,
          abortEarly: undefined,
          abortPipeEarly: undefined,
        },
      ])
    }
  })

  it('safeParse negative age -> Age must be positive', () => {
    const input = { name: 'taro', age: -1, tags: ['x'] }
    const result = v.safeParse(ErrorUser, input)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.issues).toStrictEqual([
        {
          kind: 'validation',
          type: 'min_value',
          input: -1,
          expected: '>=0',
          received: '-1',
          message: 'Age must be positive',
          requirement: 0,
          path: [{ type: 'object', origin: 'value', input, key: 'age', value: -1 }],
          issues: undefined,
          lang: undefined,
          abortEarly: undefined,
          abortPipeEarly: undefined,
        },
      ])
    }
  })

  it('safeParse fractional age -> Age must be integer', () => {
    const input = { name: 'taro', age: 1.5, tags: ['x'] }
    const result = v.safeParse(ErrorUser, input)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.issues).toStrictEqual([
        {
          kind: 'validation',
          type: 'integer',
          input: 1.5,
          expected: null,
          received: '1.5',
          message: 'Invalid age',
          requirement: IS_INTEGER,
          path: [{ type: 'object', origin: 'value', input, key: 'age', value: 1.5 }],
          issues: undefined,
          lang: undefined,
          abortEarly: undefined,
          abortPipeEarly: undefined,
        },
        {
          kind: 'validation',
          type: 'multiple_of',
          input: 1.5,
          expected: '%1',
          received: '1.5',
          message: 'Age must be integer',
          requirement: MULTIPLE_OF_REQUIREMENT,
          path: [{ type: 'object', origin: 'value', input, key: 'age', value: 1.5 }],
          issues: undefined,
          lang: undefined,
          abortEarly: undefined,
          abortPipeEarly: undefined,
        },
      ])
    }
  })
})

describe('allof: Combined', () => {
  it('safeParse valid intersect -> success', () => {
    const result = v.safeParse(Combined, { name: 'taro', age: 30 })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.output).toStrictEqual({ name: 'taro', age: 30 })
    }
  })

  it('safeParse missing name -> Invalid key', () => {
    const input = { age: 10 }
    const result = v.safeParse(Combined, input)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.issues).toStrictEqual([
        {
          kind: 'schema',
          type: 'object',
          expected: '"name"',
          received: 'undefined',
          message: 'Invalid key: Expected "name" but received undefined',
          path: [{ type: 'object', origin: 'key', input, key: 'name', value: undefined }],
          input: undefined,
          issues: undefined,
          lang: undefined,
          requirement: undefined,
          abortEarly: undefined,
          abortPipeEarly: undefined,
        },
      ])
    }
  })
})

describe('allof-keyword: Bounded', () => {
  it('keeps a minimum folded onto the integer', () => {
    expect(v.safeParse(Bounded, 5).success).toBe(true)
    expect(v.safeParse(Bounded, 3).success).toBe(false)
    expect(v.safeParse(Bounded, 5.5).success).toBe(false)
  })
})

describe('pattern, bigint not, defaults and header arrays', () => {
  it('treats a braced hex escape as a unicode range', () => {
    expect(v.safeParse(Metadata, 'あ').success).toBe(true)
  })

  it('rejects the bigint 0 excluded by not.enum', () => {
    expect(v.safeParse(Amount, 0).success).toBe(false)
    expect(v.parse(Amount, 1)).toBe(1n)
  })

  it('drops undeclared keys from an object default', () => {
    expect(v.parse(Filters, undefined)).toStrictEqual({ fetch_connection_secrets: false })
  })

  it('splits a header array on commas before reading integers', () => {
    expect(v.parse(Headers, { 'x-ids': '1,2,3' })).toStrictEqual({ 'x-ids': [1, 2, 3] })
    expect(v.safeParse(Headers, { 'x-ids': '007' }).success).toBe(false)
  })
})

describe('allof-message: Merged', () => {
  it('safeParse valid -> success', () => {
    const result = v.safeParse(Merged, { name: 'taro', age: 30 })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.output).toStrictEqual({ name: 'taro', age: 30 })
    }
  })

  it('safeParse invalid -> merged validation failed', () => {
    const input = { name: 'ab', age: -1 }
    const result = v.safeParse(Merged, input)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.issues).toStrictEqual([
        {
          kind: 'validation',
          type: 'raw_check',
          input,
          expected: null,
          received: 'Object',
          message: 'merged validation failed',
          path: [{ type: 'object', origin: 'value', input, key: 'name', value: 'ab' }],
          requirement: undefined,
          issues: undefined,
          lang: undefined,
          abortEarly: undefined,
          abortPipeEarly: undefined,
        },
        {
          kind: 'validation',
          type: 'raw_check',
          input,
          expected: null,
          received: 'Object',
          message: 'merged validation failed',
          path: [{ type: 'object', origin: 'value', input, key: 'age', value: -1 }],
          requirement: undefined,
          issues: undefined,
          lang: undefined,
          abortEarly: undefined,
          abortPipeEarly: undefined,
        },
      ])
    }
  })
})

describe('anyof: StringOrNumber', () => {
  it('safeParse string -> success', () => {
    const result = v.safeParse(StringOrNumber, 'taro')
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.output).toBe('taro')
    }
  })

  it('safeParse number -> success', () => {
    const result = v.safeParse(StringOrNumber, 42)
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.output).toBe(42)
    }
  })

  it('safeParse boolean -> Must be string or number', () => {
    const result = v.safeParse(StringOrNumber, true)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.issues).toStrictEqual([
        {
          kind: 'schema',
          type: 'union',
          input: true,
          expected: '(string | number)',
          received: 'true',
          message: 'Must be string or number',
          issues: [
            {
              kind: 'schema',
              type: 'string',
              input: true,
              expected: 'string',
              received: 'true',
              message: 'Invalid type: Expected string but received true',
              path: undefined,
              requirement: undefined,
              issues: undefined,
              lang: undefined,
              abortEarly: undefined,
              abortPipeEarly: undefined,
            },
            {
              kind: 'schema',
              type: 'number',
              input: true,
              expected: 'number',
              received: 'true',
              message: 'Invalid type: Expected number but received true',
              path: undefined,
              requirement: undefined,
              issues: undefined,
              lang: undefined,
              abortEarly: undefined,
              abortPipeEarly: undefined,
            },
          ],
          path: undefined,
          requirement: undefined,
          lang: undefined,
          abortEarly: undefined,
          abortPipeEarly: undefined,
        },
      ])
    }
  })
})

describe('definition-names: a name that is no identifier reads its own definition', () => {
  it.each([{}, { code: 2 }, { home: { street: 'A' } }, { work: 'A' }, { tree: { children: [{ children: [] }] } }])('accepts %j', (rest) => {
    const value = { name: 'Ada', ...rest }
    expect(v.safeParse(DefinitionNames, value).success).toBe(true)
  })

  // `Address-2` is an object and `Address2` a string.
  it.each([{ name: '' }, { code: '2' }, { home: 'A' }, { work: { street: 'A' } }, { tree: { children: [1] } }])('rejects %j', (rest) => {
    const value = { name: 'Ada', ...rest }
    expect(v.safeParse(DefinitionNames, value).success).toBe(false)
  })
})

describe('root-read-by-definition: a definition may refer to the one that is the root', () => {
  it.each([{ name: 'a' }, { name: 'a', color: 'red' }])('accepts %j', (value) => {
    expect(v.safeParse(RootReadByDefinition, value).success).toBe(true)
  })

  it.each([{}, { name: 'a', color: 'green' }, [{ name: 'a' }]])('rejects %j', (value) => {
    expect(v.safeParse(RootReadByDefinition, value).success).toBe(false)
  })
})

describe('definition-named-schema: a definition may have the name of the import', () => {
  it.each([{}, { label: 'a' }, { schema: { name: 'a', of: { name: 'b' } } }])('accepts %j', (value) => {
    expect(v.safeParse(DefinitionNamedSchema, value).success).toBe(true)
  })

  it.each([{ label: { name: 'a' } }, { schema: 'a' }, { schema: { name: 'a', of: {} } }])('rejects %j', (value) => {
    expect(v.safeParse(DefinitionNamedSchema, value).success).toBe(false)
  })
})

describe('ref-escaped-names: ~1 and ~0 of a $ref are / and ~', () => {
  it.each([{}, { pet: 'Rex' }, { code: 1 }, { flag: true }, { tree: { next: { next: {} } } }])('accepts %j', (value) => {
    expect(v.safeParse(EscapedRefNames, value).success).toBe(true)
  })

  it.each([{ pet: 1 }, { code: 'a' }, { flag: 'a' }, { tree: { next: 1 } }])('rejects %j', (value) => {
    expect(v.safeParse(EscapedRefNames, value).success).toBe(false)
  })
})

describe('string-literals: a string is matched as it is, whatever it holds (#827)', () => {
  // Both quotes, a line break and a backslash at the end.
  const text = `it's "a"\n\\`

  it.each([{ one: text }, { mixed: text }, { mixed: 1 }, { listed: [text] }, { constant: text }, { lines: 'a\nb' }, { lines: 'c' }, { line: 'a\nb' }, { branded: text }, { tagged: { [text]: 'a' } }, { tagged: { [text]: 'b' } }])('accepts %j', (value) => {
    expect(v.safeParse(StringLiterals, value).success).toBe(true)
  })

  it.each([{ one: `it's "a"\n` }, { mixed: 2 }, { listed: ['a'] }, { constant: 'a' }, { lines: 'a' }, { line: 'a\\nb' }, { branded: 1 }, { tagged: { [text]: 'c' } }, { tagged: {} }])('rejects %j', (value) => {
    expect(v.safeParse(StringLiterals, value).success).toBe(false)
  })
})

describe('composite-values: an object or an array is compared by content (#741, #742)', () => {
  it.each([{}, { point: { x: 1, y: 2 } }, { point: { y: 2, x: 1 } }, { pair: [1, 2] }, { either: { a: 1 } }, { either: 'off' }, { other: { a: 2 } }, { others: [2] }])('accepts %j', (value) => {
    expect(v.safeParse(CompositeValues, value).success).toBe(true)
  })

  it.each([{ point: { x: 1 } }, { point: 'x' }, { point: { x: 1, y: 2, z: 3 } }, { pair: [1] }, { pair: [2, 1] }, { either: { a: 2 } }, { either: 'on' }, { other: { a: 1 } }, { others: [1] }, { others: 'x' }])('rejects %j', (value) => {
    expect(v.safeParse(CompositeValues, value).success).toBe(false)
  })
})

describe('oneof: Shape', () => {
  it('safeParse circle -> success', () => {
    const result = v.safeParse(Shape, { kind: 'circle', radius: 3 })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.output).toStrictEqual({ kind: 'circle', radius: 3 })
    }
  })

  it('safeParse rectangle -> success', () => {
    const result = v.safeParse(Shape, { kind: 'rectangle', width: 2, height: 4 })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.output).toStrictEqual({ kind: 'rectangle', width: 2, height: 4 })
    }
  })

  it('safeParse unknown kind -> Must be a valid shape', () => {
    const input = { kind: 'triangle' }
    const result = v.safeParse(Shape, input)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.issues).toStrictEqual([
        {
          kind: 'schema',
          type: 'variant',
          input: 'triangle',
          expected: '("circle" | "rectangle")',
          received: '"triangle"',
          message: 'Must be a valid shape',
          path: [{ type: 'object', origin: 'value', input, key: 'kind', value: 'triangle' }],
          requirement: undefined,
          issues: undefined,
          lang: undefined,
          abortEarly: undefined,
          abortPipeEarly: undefined,
        },
      ])
    }
  })
})

describe('additional-properties: Config', () => {
  it('safeParse valid record -> success', () => {
    const result = v.safeParse(AdditionalConfig, { host: 'localhost', port: '8080' })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.output).toStrictEqual({ host: 'localhost', port: '8080' })
    }
  })

  it('safeParse number value -> Invalid type', () => {
    const input = { a: 1 }
    const result = v.safeParse(AdditionalConfig, input)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.issues).toStrictEqual([
        {
          kind: 'schema',
          type: 'string',
          input: 1,
          expected: 'string',
          received: '1',
          message: 'Invalid type: Expected string but received 1',
          path: [{ type: 'object', origin: 'value', input, key: 'a', value: 1 }],
          requirement: undefined,
          issues: undefined,
          lang: undefined,
          abortEarly: undefined,
          abortPipeEarly: undefined,
        },
      ])
    }
  })
})

describe('nested: Order', () => {
  it('safeParse valid order -> success', () => {
    const input = {
      id: 1,
      customer: { name: 'taro', email: 'a@b.com' },
      items: [{ name: 'item', price: 10, quantity: 2 }],
      status: 'pending' as const,
    }
    const result = v.safeParse(Order, input)
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.output).toStrictEqual(input)
    }
  })

  it('safeParse invalid order -> multiple issues', () => {
    const customer = { name: '', email: 'x' }
    const input = { id: 1.5, customer, items: [], status: 'unknown' }
    const result = v.safeParse(Order, input)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.issues).toStrictEqual([
        {
          kind: 'validation',
          type: 'integer',
          input: 1.5,
          expected: null,
          received: '1.5',
          message: 'Invalid integer: Received 1.5',
          requirement: IS_INTEGER,
          path: [{ type: 'object', origin: 'value', input, key: 'id', value: 1.5 }],
          issues: undefined,
          lang: undefined,
          abortEarly: undefined,
          abortPipeEarly: undefined,
        },
        {
          kind: 'validation',
          type: 'min_code_points',
          input: '',
          expected: '>=1',
          received: '0',
          message: 'Invalid code points: Expected >=1 but received 0',
          requirement: 1,
          path: [
            { type: 'object', origin: 'value', input, key: 'customer', value: customer },
            { type: 'object', origin: 'value', input: customer, key: 'name', value: '' },
          ],
          issues: undefined,
          lang: undefined,
          abortEarly: undefined,
          abortPipeEarly: undefined,
        },
        {
          kind: 'validation',
          type: 'email',
          input: 'x',
          expected: null,
          received: '"x"',
          message: 'Invalid email: Received "x"',
          requirement: EMAIL_REGEX,
          path: [
            { type: 'object', origin: 'value', input, key: 'customer', value: customer },
            { type: 'object', origin: 'value', input: customer, key: 'email', value: 'x' },
          ],
          issues: undefined,
          lang: undefined,
          abortEarly: undefined,
          abortPipeEarly: undefined,
        },
        {
          kind: 'schema',
          type: 'picklist',
          input: 'unknown',
          expected: '("pending" | "confirmed" | "shipped" | "delivered")',
          received: '"unknown"',
          message:
            'Invalid type: Expected ("pending" | "confirmed" | "shipped" | "delivered") but received "unknown"',
          path: [{ type: 'object', origin: 'value', input, key: 'status', value: 'unknown' }],
          requirement: undefined,
          issues: undefined,
          lang: undefined,
          abortEarly: undefined,
          abortPipeEarly: undefined,
        },
      ])
    }
  })
})

describe('brand: BrandedTypes', () => {
  it('safeParse valid branded data -> success', () => {
    const input = {
      userId: '12345678-1234-4234-8234-123456789abc',
      email: 'a@b.com',
      price: 10,
      quantity: 2,
      tags: ['t1'],
      name: 'taro',
    }
    const result = v.safeParse(BrandedTypes, input)
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.output).toStrictEqual(input)
    }
  })

  it('safeParse invalid branded data -> multiple issues', () => {
    const input = {
      userId: 'not-uuid',
      email: 'x',
      price: -1,
      quantity: 1.5,
      tags: [],
      name: '',
    }
    const result = v.safeParse(BrandedTypes, input)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.issues).toStrictEqual([
        {
          kind: 'validation',
          type: 'regex',
          input: 'not-uuid',
          expected: String(UUID_REGEX),
          received: '"not-uuid"',
          message: `Invalid format: Expected ${String(UUID_REGEX)} but received "not-uuid"`,
          requirement: UUID_REGEX,
          path: [{ type: 'object', origin: 'value', input, key: 'userId', value: 'not-uuid' }],
          issues: undefined,
          lang: undefined,
          abortEarly: undefined,
          abortPipeEarly: undefined,
        },
        {
          kind: 'validation',
          type: 'email',
          input: 'x',
          expected: null,
          received: '"x"',
          message: 'Invalid email: Received "x"',
          requirement: EMAIL_REGEX,
          path: [{ type: 'object', origin: 'value', input, key: 'email', value: 'x' }],
          issues: undefined,
          lang: undefined,
          abortEarly: undefined,
          abortPipeEarly: undefined,
        },
        {
          kind: 'validation',
          type: 'min_value',
          input: -1,
          expected: '>=0',
          received: '-1',
          message: 'Invalid value: Expected >=0 but received -1',
          requirement: 0,
          path: [{ type: 'object', origin: 'value', input, key: 'price', value: -1 }],
          issues: undefined,
          lang: undefined,
          abortEarly: undefined,
          abortPipeEarly: undefined,
        },
        {
          kind: 'validation',
          type: 'integer',
          input: 1.5,
          expected: null,
          received: '1.5',
          message: 'Invalid integer: Received 1.5',
          requirement: IS_INTEGER,
          path: [{ type: 'object', origin: 'value', input, key: 'quantity', value: 1.5 }],
          issues: undefined,
          lang: undefined,
          abortEarly: undefined,
          abortPipeEarly: undefined,
        },
        {
          kind: 'validation',
          type: 'min_length',
          input: [],
          expected: '>=1',
          received: '0',
          message: 'Invalid length: Expected >=1 but received 0',
          requirement: 1,
          path: [{ type: 'object', origin: 'value', input, key: 'tags', value: [] }],
          issues: undefined,
          lang: undefined,
          abortEarly: undefined,
          abortPipeEarly: undefined,
        },
      ])
    }
  })
})

describe('$defs: User', () => {
  it('safeParse valid -> success', () => {
    const result = v.safeParse(DefsUser, {
      name: 'taro',
      address: { street: 'main', city: 'tokyo' },
    })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.output).toStrictEqual({
        name: 'taro',
        address: { street: 'main', city: 'tokyo' },
      })
    }
  })

  it('safeParse without optional address -> success', () => {
    const result = v.safeParse(DefsUser, { name: 'taro' })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.output).toStrictEqual({ name: 'taro' })
    }
  })

  it('safeParse number name -> Invalid type', () => {
    const input = { name: 1 }
    const result = v.safeParse(DefsUser, input)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.issues).toStrictEqual([
        {
          kind: 'schema',
          type: 'string',
          input: 1,
          expected: 'string',
          received: '1',
          message: 'Invalid type: Expected string but received 1',
          path: [{ type: 'object', origin: 'value', input, key: 'name', value: 1 }],
          requirement: undefined,
          issues: undefined,
          lang: undefined,
          abortEarly: undefined,
          abortPipeEarly: undefined,
        },
      ])
    }
  })
})

describe('circular: A', () => {
  it('safeParse empty -> success', () => {
    const result = v.safeParse(CircularA, {})
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.output).toStrictEqual({})
    }
  })

  it('safeParse nested -> success', () => {
    const input = { b: { a: { b: { a: {} } } } }
    const result = v.safeParse(CircularA, input)
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.output).toStrictEqual(input)
    }
  })

  it('safeParse string at b -> Invalid type', () => {
    const inner = { b: 'x' }
    const mid = { a: inner }
    const input = { b: mid }
    const result = v.safeParse(CircularA, input)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.issues).toStrictEqual([
        {
          kind: 'schema',
          type: 'object',
          input: 'x',
          expected: 'Object',
          received: '"x"',
          message: 'Invalid type: Expected Object but received "x"',
          path: [
            { type: 'object', origin: 'value', input, key: 'b', value: mid },
            { type: 'object', origin: 'value', input: mid, key: 'a', value: inner },
            { type: 'object', origin: 'value', input: inner, key: 'b', value: 'x' },
          ],
          requirement: undefined,
          issues: undefined,
          lang: undefined,
          abortEarly: undefined,
          abortPipeEarly: undefined,
        },
      ])
    }
  })
})

describe('definitions: A', () => {
  it('safeParse valid -> success', () => {
    const result = v.safeParse(DefinitionsA, { b: { c: 'taro' } })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.output).toStrictEqual({ b: { c: 'taro' } })
    }
  })

  it('safeParse number c -> Invalid type', () => {
    const b = { c: 1 }
    const input = { b }
    const result = v.safeParse(DefinitionsA, input)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.issues).toStrictEqual([
        {
          kind: 'schema',
          type: 'string',
          input: 1,
          expected: 'string',
          received: '1',
          message: 'Invalid type: Expected string but received 1',
          path: [
            { type: 'object', origin: 'value', input, key: 'b', value: b },
            { type: 'object', origin: 'value', input: b, key: 'c', value: 1 },
          ],
          requirement: undefined,
          issues: undefined,
          lang: undefined,
          abortEarly: undefined,
          abortPipeEarly: undefined,
        },
      ])
    }
  })
})

describe('meta: User', () => {
  it('safeParse valid -> success', () => {
    const result = v.safeParse(MetaUser, { id: 1, email: 'a@b.com' })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.output).toStrictEqual({ id: 1, email: 'a@b.com' })
    }
  })

  it('safeParse non-integer id and bad email -> two issues', () => {
    const input = { id: 1.5, email: 'bad' }
    const result = v.safeParse(MetaUser, input)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.issues).toStrictEqual([
        {
          kind: 'validation',
          type: 'integer',
          input: 1.5,
          expected: null,
          received: '1.5',
          message: 'Invalid integer: Received 1.5',
          requirement: IS_INTEGER,
          path: [{ type: 'object', origin: 'value', input, key: 'id', value: 1.5 }],
          issues: undefined,
          lang: undefined,
          abortEarly: undefined,
          abortPipeEarly: undefined,
        },
        {
          kind: 'validation',
          type: 'email',
          input: 'bad',
          expected: null,
          received: '"bad"',
          message: 'Invalid email: Received "bad"',
          requirement: EMAIL_REGEX,
          path: [{ type: 'object', origin: 'value', input, key: 'email', value: 'bad' }],
          issues: undefined,
          lang: undefined,
          abortEarly: undefined,
          abortPipeEarly: undefined,
        },
      ])
    }
  })
})

describe('not: NotString', () => {
  it('safeParse number -> success', () => {
    const result = v.safeParse(NotString, 1)
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.output).toBe(1)
    }
  })

  it('safeParse string -> Must not be a string', () => {
    const result = v.safeParse(NotString, 'a string')
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.issues).toStrictEqual([
        {
          kind: 'schema',
          type: 'custom',
          input: 'a string',
          expected: 'unknown',
          received: '"a string"',
          message: 'Must not be a string',
          path: undefined,
          requirement: undefined,
          issues: undefined,
          lang: undefined,
          abortEarly: undefined,
          abortPipeEarly: undefined,
        },
      ])
    }
  })
})

describe('readonly: Config', () => {
  it('safeParse valid -> success', () => {
    const result = v.safeParse(ReadonlyConfig, { name: 'taro', tags: ['x'], count: 1 })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.output).toStrictEqual({ name: 'taro', tags: ['x'], count: 1 })
    }
  })

  it('safeParse invalid -> two issues', () => {
    const input = { name: 1, tags: 'x' }
    const result = v.safeParse(ReadonlyConfig, input)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.issues).toStrictEqual([
        {
          kind: 'schema',
          type: 'string',
          input: 1,
          expected: 'string',
          received: '1',
          message: 'Invalid type: Expected string but received 1',
          path: [{ type: 'object', origin: 'value', input, key: 'name', value: 1 }],
          requirement: undefined,
          issues: undefined,
          lang: undefined,
          abortEarly: undefined,
          abortPipeEarly: undefined,
        },
        {
          kind: 'schema',
          type: 'array',
          input: 'x',
          expected: 'Array',
          received: '"x"',
          message: 'Invalid type: Expected Array but received "x"',
          path: [{ type: 'object', origin: 'value', input, key: 'tags', value: 'x' }],
          requirement: undefined,
          issues: undefined,
          lang: undefined,
          abortEarly: undefined,
          abortPipeEarly: undefined,
        },
      ])
    }
  })
})

describe('self-reference: Schema', () => {
  it('safeParse empty -> success', () => {
    const result = v.safeParse(SelfSchema, {})
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.output).toStrictEqual({})
    }
  })

  it('safeParse nested children -> success', () => {
    const input = { children: [{ children: [{}] }] }
    const result = v.safeParse(SelfSchema, input)
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.output).toStrictEqual(input)
    }
  })

  it('safeParse string children -> Invalid type', () => {
    const inner = { children: 'x' }
    const arr = [inner]
    const input = { children: arr }
    const result = v.safeParse(SelfSchema, input)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.issues).toStrictEqual([
        {
          kind: 'schema',
          type: 'array',
          input: 'x',
          expected: 'Array',
          received: '"x"',
          message: 'Invalid type: Expected Array but received "x"',
          path: [
            { type: 'object', origin: 'value', input, key: 'children', value: arr },
            { type: 'array', origin: 'value', input: arr, key: 0, value: inner },
            { type: 'object', origin: 'value', input: inner, key: 'children', value: 'x' },
          ],
          requirement: undefined,
          issues: undefined,
          lang: undefined,
          abortEarly: undefined,
          abortPipeEarly: undefined,
        },
      ])
    }
  })
})

describe('enum-beside-keywords: a listed value meets the keywords beside it (#733)', () => {
  it.each([{}, { pick: { id: 1 } }, { code: 'abc' }, { level: 1 }, { level: 5 }, { plain: {} }, { plain: { id: 1 } }])('accepts %j', (value) => {
    expect(v.safeParse(EnumBesideKeywords, value).success).toBe(true)
  })

  it.each([{ pick: {} }, { pick: { id: 2 } }, { code: 'a' }, { level: 9 }, { none: 'a' }, { none: 'abc' }])('rejects %j', (value) => {
    expect(v.safeParse(EnumBesideKeywords, value).success).toBe(false)
  })
})

describe('simple: Schema', () => {
  it('safeParse with age -> success', () => {
    const result = v.safeParse(SimpleSchema, { name: 'taro', age: 30 })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.output).toStrictEqual({ name: 'taro', age: 30 })
    }
  })

  it('safeParse without optional age -> success', () => {
    const result = v.safeParse(SimpleSchema, { name: 'taro' })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.output).toStrictEqual({ name: 'taro' })
    }
  })

  it('safeParse missing name + wrong age -> two issues', () => {
    const input = { age: 'x' }
    const result = v.safeParse(SimpleSchema, input)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.issues).toStrictEqual([
        {
          kind: 'schema',
          type: 'object',
          expected: '"name"',
          received: 'undefined',
          message: 'Invalid key: Expected "name" but received undefined',
          path: [{ type: 'object', origin: 'key', input, key: 'name', value: undefined }],
          input: undefined,
          issues: undefined,
          lang: undefined,
          requirement: undefined,
          abortEarly: undefined,
          abortPipeEarly: undefined,
        },
        {
          kind: 'schema',
          type: 'number',
          input: 'x',
          expected: 'number',
          received: '"x"',
          message: 'Invalid type: Expected number but received "x"',
          path: [{ type: 'object', origin: 'value', input, key: 'age', value: 'x' }],
          requirement: undefined,
          issues: undefined,
          lang: undefined,
          abortEarly: undefined,
          abortPipeEarly: undefined,
        },
      ])
    }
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
    expect(v.safeParse(ObjectErrorMessage, value).issues?.map((issue) => issue.message)).toStrictEqual([message])
  })

  it.each([{ plain: { a: 1 } }, { record: { a: 1 } }])('%j keeps the message of the key', (value) => {
    expect(v.safeParse(ObjectErrorMessage, value).issues?.map((issue) => issue.message)).not.toContain('bad')
  })

  it.each([{}, { plain: { a: 'x' } }, { least: { a: 'x' } }, { closed: { a: 'x' } }, { nullable: null }])('accepts %j', (value) => {
    expect(v.safeParse(ObjectErrorMessage, value).success).toBe(true)
  })

  it.each([{ plain: 'x' }, { least: {} }, { most: { a: 1, b: 2 } }])('rejects %j', (value) => {
    expect(v.safeParse(ObjectErrorMessage, value).success).toBe(false)
  })
})

describe('const-member: a const holds beside a $ref and in an allOf (#739)', () => {
  it.each([{}, { either: { mode: 'draft' } }, { either: { mode: 'publish', title: 'R' } }, { mode: 'draft' }, { id: 5 }, { none: null }])('accepts %j', (value) => {
    expect(v.safeParse(ConstMember, value).success).toBe(true)
  })

  it.each([{ either: { mode: 'publish' } }, { either: { mode: 'publish', title: 42 } }, { mode: 'publish' }, { id: 6 }, { none: 'a' }])('rejects %j', (value) => {
    expect(v.safeParse(ConstMember, value).success).toBe(false)
  })
})

describe('title: User', () => {
  it('safeParse valid -> success', () => {
    const result = v.safeParse(TitleUser, { name: 'taro', email: 'a@b.com' })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.output).toStrictEqual({ name: 'taro', email: 'a@b.com' })
    }
  })

  it('safeParse bad email -> Invalid email', () => {
    const input = { name: 'x', email: 'bad' }
    const result = v.safeParse(TitleUser, input)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.issues).toStrictEqual([
        {
          kind: 'validation',
          type: 'email',
          input: 'bad',
          expected: null,
          received: '"bad"',
          message: 'Invalid email: Received "bad"',
          requirement: EMAIL_REGEX,
          path: [{ type: 'object', origin: 'value', input, key: 'email', value: 'bad' }],
          issues: undefined,
          lang: undefined,
          abortEarly: undefined,
          abortPipeEarly: undefined,
        },
      ])
    }
  })
})

describe('split-nested: Order', () => {
  it('safeParse valid -> success', () => {
    const input = {
      id: 1,
      customer: {
        name: 'taro',
        email: 'a@b.com',
        address: { street: 'main', city: 'tokyo' },
      },
      status: 'shipped' as const,
    }
    const result = v.safeParse(SplitNestedOrder, input)
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.output).toStrictEqual(input)
    }
  })

  it('safeParse invalid -> three issues', () => {
    const customer = { name: '', email: 'x' }
    const input = { id: 1.5, customer, status: 'unknown' }
    const result = v.safeParse(SplitNestedOrder, input)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.issues).toStrictEqual([
        {
          kind: 'validation',
          type: 'integer',
          input: 1.5,
          expected: null,
          received: '1.5',
          message: 'Invalid integer: Received 1.5',
          requirement: IS_INTEGER,
          path: [{ type: 'object', origin: 'value', input, key: 'id', value: 1.5 }],
          issues: undefined,
          lang: undefined,
          abortEarly: undefined,
          abortPipeEarly: undefined,
        },
        {
          kind: 'validation',
          type: 'email',
          input: 'x',
          expected: null,
          received: '"x"',
          message: 'Invalid email: Received "x"',
          requirement: EMAIL_REGEX,
          path: [
            { type: 'object', origin: 'value', input, key: 'customer', value: customer },
            { type: 'object', origin: 'value', input: customer, key: 'email', value: 'x' },
          ],
          issues: undefined,
          lang: undefined,
          abortEarly: undefined,
          abortPipeEarly: undefined,
        },
        {
          kind: 'schema',
          type: 'picklist',
          input: 'unknown',
          expected: '("pending" | "shipped" | "delivered")',
          received: '"unknown"',
          message:
            'Invalid type: Expected ("pending" | "shipped" | "delivered") but received "unknown"',
          path: [{ type: 'object', origin: 'value', input, key: 'status', value: 'unknown' }],
          requirement: undefined,
          issues: undefined,
          lang: undefined,
          abortEarly: undefined,
          abortPipeEarly: undefined,
        },
      ])
    }
  })
})

describe('not-undeclared-key: a not sees a key the object does not declare (#767)', () => {
  it.each([{}, { file: { path: 'a' } }, { file: { path: 'a', size: 1 } }, { range: { from: 1, to: 2 } }, { owner: { id: 1 } }])('accepts %j', (value) => {
    expect(v.safeParse(NotUndeclaredKey, value).success).toBe(true)
  })

  it.each([{ file: { url: 'b' } }, { range: { from: 1, to: 2, step: 1 } }, { owner: { id: 0 } }, { owner: { id: 1, name: 'a' } }, { legacy: true }])('rejects %j', (value) => {
    expect(v.safeParse(NotUndeclaredKey, value).success).toBe(false)
  })
})

describe('split-refs: User', () => {
  it('safeParse valid -> success', () => {
    const input = {
      name: 'taro',
      address: { street: 'main', city: 'tokyo', zip: '100-0001' },
    }
    const result = v.safeParse(SplitRefsUser, input)
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.output).toStrictEqual(input)
    }
  })

  it('safeParse missing name + bad address -> two issues', () => {
    const input = { address: 'x' }
    const result = v.safeParse(SplitRefsUser, input)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.issues).toStrictEqual([
        {
          kind: 'schema',
          type: 'object',
          expected: '"name"',
          received: 'undefined',
          message: 'Invalid key: Expected "name" but received undefined',
          path: [{ type: 'object', origin: 'key', input, key: 'name', value: undefined }],
          input: undefined,
          issues: undefined,
          lang: undefined,
          requirement: undefined,
          abortEarly: undefined,
          abortPipeEarly: undefined,
        },
        {
          kind: 'schema',
          type: 'object',
          input: 'x',
          expected: 'Object',
          received: '"x"',
          message: 'Invalid type: Expected Object but received "x"',
          path: [{ type: 'object', origin: 'value', input, key: 'address', value: 'x' }],
          requirement: undefined,
          issues: undefined,
          lang: undefined,
          abortEarly: undefined,
          abortPipeEarly: undefined,
        },
      ])
    }
  })
})

describe('valibot fixtures: discriminated-union runtime', () => {
  it('valid: cat', () => {
    expect(v.safeParse(DiscriminatedPet, { kind: 'cat', indoor: true }).success).toBe(true)
  })

  it('valid: dog', () => {
    expect(v.safeParse(DiscriminatedPet, { kind: 'dog', breed: 'shiba' }).success).toBe(true)
  })

  it('invalid: unknown discriminator returns x-oneOf-message', () => {
    const input = { kind: 'fish' }
    const result = v.safeParse(DiscriminatedPet, input)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.issues).toStrictEqual([
        {
          kind: 'schema',
          type: 'variant',
          input: 'fish',
          expected: '("cat" | "dog")',
          received: '"fish"',
          message: 'Must be a known pet kind',
          path: [
            {
              type: 'object',
              origin: 'value',
              input,
              key: 'kind',
              value: 'fish',
            },
          ],
          requirement: undefined,
          issues: undefined,
          lang: undefined,
          abortEarly: undefined,
          abortPipeEarly: undefined,
        },
      ])
    }
  })
})

describe('valibot fixtures: length-message runtime', () => {
  it('valid: exactly 6 chars passes', () => {
    expect(v.safeParse(LengthMessageCode, { code: 'abcdef' }).success).toBe(true)
  })

  it('invalid: empty code returns x-length-message', () => {
    const input = { code: '' }
    const result = v.safeParse(LengthMessageCode, input)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.issues).toStrictEqual([
        {
          kind: 'validation',
          type: 'code_points',
          input: '',
          expected: '6',
          received: '0',
          message: 'Code must be exactly 6 characters',
          requirement: 6,
          path: [
            {
              type: 'object',
              origin: 'value',
              input,
              key: 'code',
              value: '',
            },
          ],
          issues: undefined,
          lang: undefined,
          abortEarly: undefined,
          abortPipeEarly: undefined,
        },
      ])
    }
  })
})

describe('date-time', () => {
  it.each([
    '1985-04-12T23:20:50.52Z',
    '1996-12-19T16:39:57-08:00',
    '2026-09-12T00:00:00Z',
  ])('accepts RFC 3339 date-time %s', (createdAt) => {
    expect(v.safeParse(DateTimeSchema, { createdAt, startsAt: '23:20:50' }).success).toBe(true)
  })

  it('rejects a date-time without seconds', () => {
    expect(
      v.safeParse(DateTimeSchema, { createdAt: '2026-09-12T00:00', startsAt: '23:20:50' }).success,
    ).toBe(false)
  })

  it('accepts hh:mm:ss as time', () => {
    expect(
      v.safeParse(DateTimeSchema, { createdAt: '2026-09-12T00:00:00Z', startsAt: '23:20:50' })
        .success,
    ).toBe(true)
  })

  // RFC 3339 `full-time` carries an offset, and a time may stop at the minutes.
  it.each(['23:20', '23:20:50Z', '23:20:50+09:00'])('accepts the RFC 3339 time %s', (startsAt) => {
    expect(
      v.safeParse(DateTimeSchema, { createdAt: '2026-09-12T00:00:00Z', startsAt }).success,
    ).toBe(true)
  })

  it.each(['25:00:00', '23:60', '23:20:50x'])('rejects the time %s', (startsAt) => {
    expect(
      v.safeParse(DateTimeSchema, { createdAt: '2026-09-12T00:00:00Z', startsAt }).success,
    ).toBe(false)
  })

  it('rejects a date-time whose day is not in its month', () => {
    expect(
      v.safeParse(DateTimeSchema, { createdAt: '2026-02-30T00:00:00Z', startsAt: '23:20:50' })
        .success,
    ).toBe(false)
  })
})

describe('if-then-else', () => {
  it('accepts non-JP country without postalCode', () => {
    const r = v.safeParse(IfThenElseAddress, { country: 'US' })
    expect(r.success).toBe(true)
  })

  it('accepts JP country with matching postalCode', () => {
    const r = v.safeParse(IfThenElseAddress, { country: 'JP', postalCode: '100-0001' })
    expect(r.success).toBe(true)
  })

  it('rejects JP country missing postalCode', () => {
    const r = v.safeParse(IfThenElseAddress, { country: 'JP' })
    expect(r.success).toBe(false)
  })
})

describe('valibot fixtures: wire-query runtime', () => {
  it('coerces every parameter from its text', () => {
    expect(
      v.parse(WireQuery, {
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
    expect(v.parse(WireQuery, {})).toStrictEqual({ page: 1 })
  })

  it('reads the boolean spellings z.stringbool() reads', () => {
    expect(v.parse(WireQuery, { page: '1', flag: 'yes' })).toStrictEqual({ page: 1, flag: true })
    expect(v.parse(WireQuery, { page: '1', active: 'YES' })).toStrictEqual({ page: 1, active: true })
  })

  it('reads the JavaScript number grammar and refuses what is not finite', () => {
    expect(v.parse(WireQuery, { page: '1', offset: '1e3' })).toStrictEqual({ page: 1, offset: 1000 })
    expect(v.safeParse(WireQuery, { page: '1', offset: '1e309' }).success).toBe(false)
    expect(v.safeParse(WireQuery, { page: '1', skip: '1.5' }).success).toBe(false)
    expect(v.safeParse(WireQuery, { page: '007' }).success).toBe(false)
    expect(v.safeParse(WireQuery, { page: '1', skip: '1.0' }).success).toBe(false)
    expect(v.safeParse(WireQuery, { page: '1', skip: '1e3' }).success).toBe(false)
    expect(v.safeParse(WireQuery, { page: '1', offset: '0x10' }).success).toBe(false)
    expect(v.safeParse(WireQuery, { page: '1', offset: '' }).success).toBe(false)
  })

  it('annotates each number read from text with the type and bounds the spec gives it', () => {
    // The metadata the generator emits, read back with `v.getMetadata`. A converter of the
    // input side copies it where it reaches the pipe, ahead of the first transform.
    const { entries } = WireQuery.pipe[3]
    expect(v.getMetadata(entries.page)).toStrictEqual({ default: 1 })
    expect(v.getMetadata(entries.page.pipe[0].wrapped)).toStrictEqual({
      type: 'integer',
      minimum: 1,
    })
    expect(v.getMetadata(entries.ids.wrapped.pipe[3].item)).toStrictEqual({ type: 'integer' })
    expect(v.getMetadata(entries.sort.wrapped)).toStrictEqual({ type: 'integer', enum: [1, -1] })
    expect(v.getMetadata(entries.offset.wrapped)).toStrictEqual({ type: 'number', minimum: 0 })
    expect(v.getMetadata(entries.email.wrapped)).toStrictEqual({})
  })

  it('documents every pipe that reads text through a transform with the spec schema (#77)', () => {
    const { entries } = WireQuery.pipe[3]
    // `page` has a default, so it is documented with it and is not required.
    const document = v.getMetadata(WireQuery)
    expect(document).toMatchObject({
      type: 'object',
      properties: {
        page: { type: 'integer', minimum: 1, default: 1 },
        ids: { type: 'array', items: { type: 'integer' } },
      },
    })
    expect(document).not.toHaveProperty('required')
    expect(v.getMetadata(entries.ids.wrapped)).toStrictEqual({
      type: 'array',
      items: { type: 'integer' },
    })
    expect(v.getMetadata(entries.active.wrapped)).toStrictEqual({ type: 'boolean', enum: [true] })
    expect(v.getMetadata(entries.limit.wrapped)).toStrictEqual({ type: ['integer', 'null'] })
    expect(v.getMetadata(entries.cursor.wrapped)).toStrictEqual({
      type: 'integer',
      format: 'uint64',
    })
  })

  it('keeps the union message naming the string a wire member expects (#77)', () => {
    const result = v.safeParse(WireQuery, { flag: 'abc' })
    expect(result.issues?.map((issue) => issue.message)).toStrictEqual([
      'Invalid type: Expected string but received "abc"',
    ])
  })

  it('reports a bad array element at its index', () => {
    const result = v.safeParse(WireQuery, { ids: ['1', 'x'] })
    expect(result.issues?.map((issue) => issue.path?.map((item) => item.key))).toStrictEqual([
      ['ids', 1],
    ])
  })

  it.each([
    [{ sort: '2' }, 'sort'],
    [{ active: 'false' }, 'active'],
    [{ offset: '-1' }, 'offset'],
    [{ skip: '0' }, 'skip'],
    [{ skip: 'abc' }, 'skip'],
    [{ cursor: '-1' }, 'cursor'],
  ])('rejects %o at %s', (input, key) => {
    const result = v.safeParse(WireQuery, input)
    expect(result.issues?.map((issue) => issue.path?.map((item) => item.key))).toStrictEqual([
      [key],
    ])
  })
})

describe('list-beside-object-keywords: the keywords of every type hold (#737)', () => {
  it.each([{}, { payload: [{ id: 42 }] }, { payload: { id: 1 } }, { payload: null }, { payload: 'ok' }, { tag: 'ab' }, { tag: 5 }, { tag: { a: 1 } }, { tag: true }, { rule: [1] }, { rule: { a: 1, b: 1 } }, { rule: { c: 1 } }])('accepts %j', (value) => {
    expect(v.safeParse(ListBesideObjectKeywords, value).success).toBe(true)
  })

  it.each([{ payload: [{}] }, { payload: [{ id: '42' }] }, { payload: [null] }, { payload: {} }, { tag: 'a' }, { tag: 6 }, { tag: {} }, { rule: [] }, { rule: { a: 1 } }])('rejects %j', (value) => {
    expect(v.safeParse(ListBesideObjectKeywords, value).success).toBe(false)
  })
})

describe('required-undeclared-key: a key only a check asks for stays in the object (#816)', () => {
  it('gives the key back, with and without the int64', () => {
    const input = { first: { code: 'a' }, last: { code: 'a', seq: 1 }, named: { code: 'a', seq: 1 }, either: { name: 'a' } }
    expect(v.parse(RequiredUndeclaredKey, input)).toStrictEqual({ first: { code: 'a' }, last: { code: 'a', seq: 1n }, named: { code: 'a', seq: 1n }, either: { name: 'a' } })
  })

  it.each([{ first: { code: 'a' } }, { first: { code: 'a', seq: 1 } }, { last: { code: 'a' } }, { named: { code: 'a' } }, { either: { name: 'a' } }])('accepts %j', (value) => {
    expect(v.safeParse(RequiredUndeclaredKey, value).success).toBe(true)
  })

  it.each([{ first: {} }, { first: { seq: 1 } }, { last: {} }, { named: { seq: 1 } }, { either: {} }])('rejects %j', (value) => {
    expect(v.safeParse(RequiredUndeclaredKey, value).success).toBe(false)
  })
})

describe('tuple-items-message: an element after the prefix reports its message (#754)', () => {
  it.each([{ closed: ['a', 1] }, { rest: ['a', 'b'] }, { rest: ['a', 1, 'b'] }, { unevaluated: ['a', 1] }, { node: ['a', 1] }, { most: ['a', 1] }])('%j reports the message', (value) => {
    expect(v.safeParse(TupleItemsMessage, value).issues?.map((issue) => issue.message)).toStrictEqual(['extra'])
  })

  it.each([{}, { closed: ['a'] }, { closed: [] }, { rest: ['a', 1, 2] }, { unevaluated: ['a'] }])('accepts %j', (value) => {
    expect(v.safeParse(TupleItemsMessage, value).success).toBe(true)
  })

  it.each([{ closed: 'x' }, { closed: [1] }, { rest: [1] }])('rejects %j', (value) => {
    expect(v.safeParse(TupleItemsMessage, value).success).toBe(false)
  })
})

describe('valibot fixtures: parameter serialization runtime', () => {
  it('splits a non-exploded form array', () => {
    expect(v.parse(ParamFormNoExplodeIds, '1,2,3')).toStrictEqual([1, 2, 3])
    expect(v.safeParse(ParamFormNoExplodeIds, '').success).toBe(false)
  })

  it('gathers a deepObject parameter', () => {
    expect(
      v.parse(ParamDeepObjectFilter, { 'deep[age]': '5', 'deep[name]': 'bob' }),
    ).toStrictEqual({ age: 5, name: 'bob' })
  })

  it('parses a JSON content parameter without coercing it', () => {
    expect(v.parse(ParamJsonContentPayload, '{"id":1,"tags":["a"]}')).toStrictEqual({
      id: 1,
      tags: ['a'],
    })
    expect(v.safeParse(ParamJsonContentPayload, '{"id":"1"}').success).toBe(false)
  })
})

describe('valibot fixtures: string-formats runtime', () => {
  it('reads int64 / uint64 from a JSON number or a string of digits', () => {
    expect(
      v.parse(StringFormats, { id: 9007199254740991, size: '18446744073709551615', kind: '2' }),
    ).toStrictEqual({ id: 9007199254740991n, size: 18446744073709551615n, kind: 2n })
  })

  it.each([
    ['at', '2025-01-01T00:00:00+09:00'],
    ['time', '12:34:56+09:00'],
    ['guid', '00000000-0000-0000-0000-000000000000'],
    ['site', 'https://example.com'],
    ['card', '4111111111111111'],
  ])('accepts %s %j', (key, value) => {
    expect(v.safeParse(StringFormats, { [key]: value }).success).toBe(true)
  })

  it.each([
    ['id', 1.5],
    ['id', '1.5'],
    ['kind', 3],
    ['time', '25:00'],
    ['guid', 'a1b2c3d4e5f69a7b0c9d0e1f2a3b4c5d'],
    ['site', 'ftp://example.com'],
    ['card', '4111111111111112'],
  ])('rejects %s %j', (key, value) => {
    expect(v.safeParse(StringFormats, { [key]: value }).success).toBe(false)
  })

  it('trims before the format check', () => {
    expect(v.parse(StringFormats, { slug: ' a ', email: ' a@b.co ' })).toStrictEqual({
      slug: 'a',
      email: 'a@b.co',
    })
  })
})

describe('valibot fixtures: string length counts code points', () => {
  it('counts an astral character once', () => {
    expect(v.safeParse(LengthMessageCode, { code: '🔥🔥🔥🔥🔥🔥' }).success).toBe(true)
    expect(v.safeParse(LengthMessageCode, { code: '🔥🔥🔥' }).success).toBe(false)
  })
})

describe('valibot fixtures: wire-number runtime', () => {
  it.each<[string, string, number]>([
    ['ratio', '1.5', 1.5],
    ['ratio', '9007199254740993', 9007199254740992],
    ['score', '1e3', 1000],
    ['id', '-9007199254740991', -9007199254740991],
    ['count', '9007199254740991', 9007199254740991],
  ])('decodes %s=%s to %d', (key, text, expected) => {
    expect(v.parse(WireNumberQuery, { [key]: text })).toStrictEqual({ [key]: expected })
  })

  it.each<[string, string]>([
    ['ratio', '1e999'],
    ['ratio', '-1e999'],
    ['score', '1e999'],
    ['id', '9007199254740992'],
    ['id', '-9007199254740993'],
    ['count', '9007199254740993'],
  ])('rejects %s=%s, which overflows or loses precision', (key, text) => {
    expect(v.safeParse(WireNumberQuery, { [key]: text }).success).toBe(false)
  })
})

describe('valibot fixtures: property-names-enum runtime', () => {
  it.each([{}, { none: {} }, { mixed: { a: 'x' } }, { record: {} }, { bare: {} }, { pattern: { ab: 1 } }, { open: { a: 1, ab: 'x' } }, { both: { a: 1 } }, { closed: {} }, { single: { a: 1 } }, { letters: { é: 1, 名前: 2 } }, { short: { ab: 1, 名前: 2, '😀😀': 3 } }])('accepts %j', (value) => {
    expect(v.safeParse(PropertyNamesEnumSchema, value).success).toBe(true)
  })

  it.each([{ none: { a: 'x' } }, { mixed: { b: 'x' } }, { record: { a: 'x' } }, { bare: { a: 1 } }, { pattern: { b: 1 } }, { open: { a: 1, b: 2 } }, { both: { b: 1 } }, { both: { B: 1 } }, { closed: { x: 1 } }, { single: { b: 1 } }, { letters: { 'p{L}': 1 } }, { letters: { a1: 1 } }, { short: { abc: 1 } }, { short: { '': 1 } }])('rejects %j, whose key propertyNames does not allow', (value) => {
    expect(v.safeParse(PropertyNamesEnumSchema, value).success).toBe(false)
  })
})

describe('pattern-unicode-flag: a pattern the u flag refuses is read as it is meant (#744)', () => {
  it.each([{}, { word: 'PAY' }, { phone: '123-4567' }, { snake: 'a_b' }, { mail: 'a@b' }, { brace: '{a}' }, { square: 'a]' }, { headers: { 'X-a': 1 } }, { fields: { x_a: 'a' } }, { fields: { b: 1 } }])('accepts %j', (value) => {
    expect(v.safeParse(PatternUnicodeFlag, value).success).toBe(true)
  })

  it.each([{ word: 'x' }, { phone: '1234567' }, { snake: 'ab' }, { mail: 'ab' }, { brace: 'a' }, { square: 'a' }, { headers: { a: 1 } }, { fields: { x_a: 1 } }])('rejects %j', (value) => {
    expect(v.safeParse(PatternUnicodeFlag, value).success).toBe(false)
  })
})

describe('valibot fixtures: unevaluated-branches runtime', () => {
  it.each([{}, { a: 1, b: 2 }, { kind: 'x', x: 1 }, { kind: 'x', flag: true }, { kind: 'z', y: 1 }])('accepts %j, whose keys a property or a branch declares', (value) => {
    expect(v.safeParse(UnevaluatedBranchesSchema, value).success).toBe(true)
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
    expect(v.safeParse(UnevaluatedBranchesSchema, value).success).toBe(false)
  })
})

describe('not-any-value: a not of any value refuses every value (#736)', () => {
  it.each([{}, { empty: [{ id: 1 }] }, { always: [{ id: 1 }] }, { kept: null }, { kept: 1 }])('accepts %j', (value) => {
    expect(v.safeParse(NotAnyValue, value).success).toBe(true)
  })

  it.each([{ empty: [{}] }, { empty: [null] }, { always: [{}] }, { always: [{ id: 'a' }] }, { gone: 1 }, { gone: null }, { both: 'a' }])('rejects %j', (value) => {
    expect(v.safeParse(NotAnyValue, value).success).toBe(false)
  })
})

describe('wire-all-of-conditions: a not and an if in an allOf check the value read (#762)', () => {
  it.each([{}, { page: '1' }, { size: '15' }, { from: '4' }, { from: '10' }, { id: '3' }, { level: '15' }, { level: 'true' }, { tags: ['1', '2'] }])('accepts %j', (value) => {
    expect(v.safeParse(WireAllOfConditions, value).success).toBe(true)
  })

  it.each([{ page: '3' }, { size: '3' }, { size: '11' }, { from: '1' }, { from: '5' }, { from: '11' }, { id: '2' }, { level: '11' }, { tags: ['1', '3'] }])('rejects %j', (value) => {
    expect(v.safeParse(WireAllOfConditions, value).success).toBe(false)
  })
})

describe('wire-all-of-root: an if in the allOf of the parameters checks the values read (#762)', () => {
  it.each([{}, { page: '1' }, { page: '2', sort: 'name' }])('accepts %j', (value) => {
    expect(v.safeParse(WireAllOfRoot, value).success).toBe(true)
  })

  it.each([{ page: '2' }, { page: 'a', sort: 'name' }, { page: '1', cursor: 'x' }])('rejects %j', (value) => {
    expect(v.safeParse(WireAllOfRoot, value).success).toBe(false)
  })
})

describe('int64-ref-checks: a check reads an int64 behind a $ref (#761)', () => {
  it.each([{}, { ids: [1, 3] }, { others: [1, 2] }, { owner: { id: 1 } }, { owner: { id: 3, name: 'a' } }])('accepts %j', (value) => {
    expect(v.safeParse(Int64RefChecks, value).success).toBe(true)
  })

  it.each([{ ids: [1, 2] }, { others: [1, 3] }, { owner: { id: 3 } }])('rejects %j', (value) => {
    expect(v.safeParse(Int64RefChecks, value).success).toBe(false)
  })
})

describe('int64-inner-checks: a not, an if and a contains read the bigint (#761)', () => {
  it.each([{}, { id: 3 }, { id: '3' }, { size: 1 }, { size: 10 }, { parent: 4 }, { parent: null }, { items: [1, 3] }, { owner: { id: 1 } }, { owner: { id: 3, name: 'a' } }])('accepts %j', (value) => {
    expect(v.safeParse(Int64InnerChecks, value).success).toBe(true)
  })

  it.each([{ id: 1 }, { id: '2' }, { size: 15 }, { parent: 3 }, { items: [1, 2] }, { owner: { id: 3 } }])('rejects %j', (value) => {
    expect(v.safeParse(Int64InnerChecks, value).success).toBe(false)
  })
})

describe('valibot fixtures: unevaluated-shadowed runtime (#93)', () => {
  it.each([{ typed: { a: 'x', b: 's' } }, { open: { a: 'x', b: 1 } }])('accepts %j, whose extra keys additionalProperties evaluates', (value) => {
    expect(v.safeParse(UnevaluatedShadowed, value).success).toBe(true)
  })

  it.each([{ typed: { b: 1 } }])('rejects %j, which additionalProperties refuses', (value) => {
    expect(v.safeParse(UnevaluatedShadowed, value).success).toBe(false)
  })
})

describe('valibot fixtures: dependent-own-keys runtime (#94)', () => {
  it.each([
    { dep: {} },
    { dep: { "it's": 1, 'back\\slash': 2 } },
    { dep: { toString: 1, x: 2 } },
    { req: { toString: 1 } },
  ])('accepts %j, whose own keys the dependencies hold', (value) => {
    expect(v.safeParse(DependentOwnKeys, value).success).toBe(true)
  })

  it.each([{ dep: { "it's": 1 } }, { dep: { toString: 1 } }, { req: {} }])('rejects %j, whose own key needs another', (value) => {
    expect(v.safeParse(DependentOwnKeys, value).success).toBe(false)
  })
})

describe('object-key-keywords (#131)', () => {
  const passes = (value) => v.safeParse(KeyChecks, value).success
  it.each([{"counted": {"a": 1, "b": 2}}, {"loose": {"x": 1}}, {"dep": {"a": 1, "b": 2}}, {"dep": {"b": 2}}, {"open": {"x": 1}}, {"strings": {"a": "x"}}, {"letters": {"abc": "x"}}])('accepts %j', (value) => {
    expect(passes(value)).toBe(true)
  })

  it.each([{"counted": {"a": 1}}, {"loose": {"x": 1, "y": 2}}, {"dep": {"a": 1}}, {"open": "text"}, {"open": 5}, {"strings": {}}, {"strings": {"a": 1}}, {"letters": {"abc": 1}}, {"letters": {"1": "x"}}])('rejects %j', (value) => {
    expect(passes(value)).toBe(false)
  })
})

describe('additional-beside-allof (#138)', () => {
  const passes = (value) => v.safeParse(Closed, value).success
  it.each([{"box": {}}, {"box": {"a": "x", "b": "y"}}, {"either": "x"}, {"either": {"a": 1}}, {}])('accepts %j', (value) => {
    expect(passes(value)).toBe(true)
  })

  it.each([{"box": {"c": 1}}, {"box": {"a": "x", "c": 1}}, {"either": {"c": 1}}, {"filled": {"c": 1}}])('rejects %j', (value) => {
    expect(passes(value)).toBe(false)
  })
})

describe('allof-keyword-messages (#145)', () => {
  const messages = (n: unknown) => v.safeParse(Messaged, { n }).issues?.map((i) => i.message)
  it.each([[10, ['high']], [1, ['low']], [7, undefined], ['x', undefined]])('%j reports %j', (n, expected) => {
    expect(messages(n)).toStrictEqual(expected)
  })
})

describe('allof-keyword-messages shared message (#145)', () => {
  it('reports a message two keywords share once', () => {
    expect(v.safeParse(Messaged, { s: 'b' }).issues?.map((i) => i.message)).toStrictEqual(['bad'])
  })
})

describe('proto-key (#161)', () => {
  it('leaves __proto__ out, so the input cannot set the prototype of the output', () => {
    const result = v.safeParse(Proto, JSON.parse('{"__proto__":{"a":"x","isAdmin":true}}'))
    expect(result.success).toBe(true)
    expect(Object.getPrototypeOf(result.output)).toBe(Object.prototype)
    expect(Reflect.get(Object(result.output), 'isAdmin')).toBeUndefined()
  })
})

describe('open-object-keys (#170)', () => {
const openObjectAccepts = [{ merged: { a: 'x', b: 'y' } }, { open: { a: 'x', extra: 1 } }, { counted: { a: 1, b: 2 } }, { cond: { a: 'x', b: 'y' } }, { cond: { a: 'y' } }]
const openObjectRejects = [{ merged: { a: 'x' } }, { counted: { a: 1 } }, { cond: { a: 'x' } }]

  it.each(openObjectAccepts)('accepts %j', (value) => {
    expect(v.safeParse(OpenObjectKeys, value).success).toBe(true)
  })
  it.each(openObjectRejects)('rejects %j', (value) => {
    expect(v.safeParse(OpenObjectKeys, value).success).toBe(false)
  })
  it('keeps the undeclared keys of an open object', () => {
    expect(v.parse(OpenObjectKeys, { open: { a: 'x', extra: 1 } })).toStrictEqual({ open: { a: 'x', extra: 1 } })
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
    expect(v.safeParse(SiblingObjectKeys, value).success).toBe(true)
  })

  it.each([
    { bare: { a: 1 } },
    { required: {} },
    { required: { a: 5 } },
    { either: { a: 'x' } },
    { numberOrObject: { a: 1 } },
    { stringOrObject: { a: 1 } },
  ])('rejects %j', (value) => {
    expect(v.safeParse(SiblingObjectKeys, value).success).toBe(false)
  })
})

describe('sibling-object-transform: a transforming combinator merges with the sibling key (#261)', () => {
  it('checks the sibling key and decodes the int64', () => {
    expect(v.parse(SiblingTransformed, { a: 'x', id: 5 })).toStrictEqual({ a: 'x', id: 5n })
    expect(v.safeParse(SiblingTransformed, { id: 5 }).success).toBe(false)
  })
})

describe('pattern-code-points: a pattern reads an emoji as one character (#743)', () => {
  it.each([{}, { one: '😀' }, { one: 'a' }, { few: '😀😀😀' }, { other: '𠮷' }, { solid: '𠮷' }, { names: { '𠮷': 1 } }, { fields: { '𠮷': 'x' } }, { fields: { '𠮷𠮷': 1 } }])('accepts %j', (value) => {
    expect(v.safeParse(PatternCodePoints, value).success).toBe(true)
  })

  it.each([{ one: '😀😀' }, { few: '😀😀😀😀' }, { other: 'a' }, { solid: ' ' }, { names: { '𠮷𠮷': 1 } }, { fields: { '𠮷': 1 } }])('rejects %j', (value) => {
    expect(v.safeParse(PatternCodePoints, value).success).toBe(false)
  })
})

describe('int64-array-default (#265)', () => {
  it('fills the default as bigints', () => {
    expect(v.parse(Int64ArrayDefault, {})).toStrictEqual({ ids: [4n, 5n], nullable: [7n], rows: [{ id: 1n }] })
  })
})

describe('int64-beside-combinator: an int64 beside a combinator stays in the result', () => {
  it('gives the keys of both sides, the id as a bigint', () => {
    const sent = { id: 1, limit: 2 }
    const read = { id: 1n, limit: 2 }
    const input = { all: sent, any: sent, one: sent, member: sent }
    expect(v.parse(Int64BesideCombinator, input)).toStrictEqual({ all: read, any: read, one: read, member: read, filled: read })
  })

  it.each([{ all: { id: 1, limit: 2 } }, { any: { id: 1, cursor: 'a' } }, { one: { id: 1, limit: 2 } }, { member: { id: 1, limit: 2 } }])('accepts %j', (value) => {
    expect(v.safeParse(Int64BesideCombinator, value).success).toBe(true)
  })

  it.each([{ all: { id: 1 } }, { all: { limit: 2 } }, { any: { id: 1 } }, { one: { limit: 2 } }, { member: { id: 'x', limit: 2 } }])('rejects %j', (value) => {
    expect(v.safeParse(Int64BesideCombinator, value).success).toBe(false)
  })
})

describe('multiple-of-fraction (#294)', () => {
  it.each([[{ price: 0.3, half: 1.5, tenth: 3, count: 4 }], [{ price: 19.99, half: -0.5, tenth: 0, count: 0 }]])(
    'valid: %j',
    (value) => {
      expect(v.parse(MultipleOfFraction, value)).toStrictEqual(value)
    },
  )

  it.each([[{ price: 0.005, half: 1, tenth: 1, count: 2 }], [{ price: 1, half: 0.25, tenth: 1, count: 2 }], [{ price: 1, half: 1, tenth: 1, count: 3 }]])(
    'invalid: %j',
    (value) => {
      expect(v.safeParse(MultipleOfFraction, value).success).toBe(false)
    },
  )

  it('reports the step message', () => {
    const result = v.safeParse(MultipleOfFraction, { price: 1, half: 0.25, tenth: 1, count: 2 })
    expect(result.issues?.[0]?.message).toBe('half steps')
  })
})

describe('shadowed-globals (#337)', () => {
  it('reads Object through globalThis when a schema is named Object', () => {
    expect(v.parse(ShadowedObject, { a: 'x', b: 1 })).toStrictEqual({ a: 'x', b: 1 })
    expect(v.safeParse(ShadowedObject, {}).success).toBe(false)
    expect(v.safeParse(ShadowedObject, { a: 'x' }).success).toBe(false)
  })
})

describe('combinator-beside (#321)', () => {
  const passes = (value: unknown) => v.safeParse(Beside, value).success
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

  const messages = (value: unknown) => v.safeParse(Beside, value).issues?.map((i) => i.message)
  it.each([
    [{ either: true }, ['a string or a number']],
    [{ any: 1 }, ['a string or a boolean']],
  ])('%j reports x-error-message beside the combinator', (value, expected) => {
    expect(messages(value)).toStrictEqual(expected)
  })
})

describe('allof-shadowed-key (#378)', () => {
  const passes = (value: unknown) => v.safeParse(Shadowed, value).success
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
  const passes = (value: unknown) => v.safeParse(Unevaluated, value).success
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

describe('object-type-beside-union: the type holds beside a combinator (#738)', () => {
  it.each([{}, { key: { id: 1 } }, { key: { slug: 'h' } }, { key: { id: 1, slug: 'h' } }, { maybe: null }, { maybe: { id: 1 } }, { both: { id: 1, slug: 'h' } }])('accepts %j', (value) => {
    expect(v.safeParse(ObjectTypeBesideUnion, value).success).toBe(true)
  })

  it.each([{ key: null }, { key: 'x' }, { key: true }, { key: 42 }, { key: [] }, { key: {} }, { maybe: 'x' }, { maybe: [] }, { maybe: {} }, { both: 'x' }, { both: { id: 1 } }])('rejects %j', (value) => {
    expect(v.safeParse(ObjectTypeBesideUnion, value).success).toBe(false)
  })
})

describe('unevaluated-union-keys (#388)', () => {
  const passes = (value: unknown) => v.safeParse(UnionKeys, value).success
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
  const passes = (value: unknown) => v.safeParse(InnerDefault, value).success
  it.each([{}, { p: {} }, { p: { b: 'x' } }])('accepts %j', (value) => {
    expect(passes(value)).toBe(true)
  })

  it('rejects a mistyped key', () => {
    expect(passes({ p: { b: 1 } })).toBe(false)
  })
})

describe('type-list: a list of types with an array or an object takes each of them (#760)', () => {
  it.each([{}, { tags: 'ab' }, { tags: ['a'] }, { owner: { name: 'a' } }, { owner: 'a' }, { owner: null }, { limit: 1 }, { limit: '' }, { node: [1] }, { node: { id: 1 } }])('accepts %j', (value) => {
    expect(v.safeParse(TypeList, value).success).toBe(true)
  })

  it.each([{ tags: 'a' }, { tags: [1] }, { tags: 1 }, { owner: {} }, { owner: 1 }, { limit: 0 }, { limit: true }, { node: ['a'] }, { node: {} }, { node: 'a' }])('rejects %j', (value) => {
    expect(v.safeParse(TypeList, value).success).toBe(false)
  })
})

describe('prefix-items-contains: a contains checks a tuple too (#768)', () => {
  it.each([{}, { open: [3] }, { open: [1, 3] }, { rest: [5, 1, 6] }, { closed: [0, 1] }, { ids: [1, 3] }])('accepts %j', (value) => {
    expect(v.safeParse(PrefixItemsContains, value).success).toBe(true)
  })

  it.each([{ open: [] }, { open: [1, 2] }, { rest: [5, 1] }, { closed: [1, 2] }, { closed: [0, 0] }, { ids: [1, 2] }])('rejects %j', (value) => {
    expect(v.safeParse(PrefixItemsContains, value).success).toBe(false)
  })
})

describe('wire-query: an enum of strings and numbers reads each text as its member (#217)', () => {
  it.each([['1', 1], ['2', 2], ['none', 'none'], ['3', '3']])('reads %j as %j', (text, value) => {
    expect(v.parse(WireQuery, { level: text }).level).toBe(value)
  })
  it('refuses a text no member spells', () => {
    expect(v.safeParse(WireQuery, { level: '4' }).success).toBe(false)
  })
})

describe('int64-required-member: a member that only checks an object merges with its int64 (#800)', () => {
  it.each([{ first: { id: 1 } }, { first: { id: 0 } }, { last: { id: -2 } }, { named: { id: 1 } }, { count: { id: 1, name: 'a' } }, { either: { id: 1 } }, { either: { name: 'a' } }, { nested: { id: 1, name: 'a' } }])('accepts %j', (value) => {
    expect(v.safeParse(Int64RequiredMember, value).success).toBe(true)
  })

  it.each([{ first: {} }, { first: { id: null } }, { last: { id: 'bad' } }, { last: {} }, { named: {} }, { count: { id: 1 } }, { either: {} }, { nested: { id: 1 } }])('rejects %j', (value) => {
    expect(v.safeParse(Int64RequiredMember, value).success).toBe(false)
  })
})

describe('wire-enum-shadowed: a member a string member spells (#292)', () => {
  it('fills a missing parameter with the default member, not its text', () => {
    expect(v.parse(WireEnumShadowed, {})).toStrictEqual({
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
    expect(
      v.parse(WireEnumShadowed, { level: text, ref: text, wrapped: text, union: text }),
    ).toStrictEqual({ level: value, flag: true, ref: value, wrapped: value, union: value })
  })
  it('reads the text "true" as the string member', () => {
    expect(v.parse(WireEnumShadowed, { flag: 'true' }).flag).toBe('true')
  })
  it('refuses a text no member spells', () => {
    expect(v.safeParse(WireEnumShadowed, { level: '3' }).success).toBe(false)
  })
})

describe('wire-allof-default: a default in an allOf member of its own (#406)', () => {
  it('fills a missing parameter with the default', () => {
    expect(v.parse(WireAllOfDefault, {})).toStrictEqual({ page: 1, level: 1 })
  })
  it('reads the text', () => {
    expect(v.parse(WireAllOfDefault, { page: '2', level: '2' })).toStrictEqual({
      page: 2,
      level: 2,
    })
  })
})

describe('wire-enum-int64: a 64-bit enum of strings and numbers (#407)', () => {
  it('reads each number text as the bigint its member is', () => {
    expect(v.parse(WireEnumInt64, { rank: '-1', count: '0' })).toStrictEqual({
      rank: -1n,
      count: 0n,
    })
  })
  it('reads the other texts as their members', () => {
    expect(v.parse(WireEnumInt64, { rank: 'none', count: 'true' })).toStrictEqual({
      rank: 'none',
      count: true,
    })
  })
  it('fills a missing parameter with the default', () => {
    expect(v.parse(WireEnumInt64, {})).toStrictEqual({ rank: 2n })
  })
  it('refuses a text no member spells', () => {
    expect(v.safeParse(WireEnumInt64, { rank: '3' }).success).toBe(false)
  })
})

describe('wire-const-union: a union of consts reads each text as its first member (#409)', () => {
  it('fills a missing parameter with the default member, not its text', () => {
    expect(v.parse(WireConstUnion, {})).toStrictEqual({ level: 1, flag: true })
  })
  it('reads each text as the first member that takes it', () => {
    expect(v.parse(WireConstUnion, { level: '1', flag: 'true', mode: '1' })).toStrictEqual({
      level: '1',
      flag: 'true',
      mode: 1,
    })
    expect(v.parse(WireConstUnion, { level: '2', flag: 'yes' })).toStrictEqual({
      level: 2,
      flag: true,
    })
  })
  it('refuses a text no member reads', () => {
    expect(v.safeParse(WireConstUnion, { level: '3' }).success).toBe(false)
  })
})

describe('wire-default-reader: a default beside a $ref, an allOf or an array (#415)', () => {
  it('fills a missing parameter with the default its reader takes', () => {
    expect(v.parse(WireDefaultReader, {})).toStrictEqual({
      count: 1,
      limit: 10,
      page: 1,
      ids: [1, 2],
    })
  })
  it('reads the text where the reader reads text, and the value where it takes it', () => {
    expect(
      v.parse(WireDefaultReader, { count: 2, limit: 20, page: '2', ids: ['3'] }),
    ).toStrictEqual({ count: 2, limit: 20, page: 2, ids: [3] })
  })
})

describe('wire-const-union-ref-enum: a $ref or one-value enum member reads as its const (#421)', () => {
  it('fills a missing parameter with the default member, not its text', () => {
    expect(v.parse(WireConstUnionRefEnum, {})).toStrictEqual({
      level: 1,
      rank: 1,
      mode: 1,
      flag: true,
    })
  })
  it('reads each text as the first member that takes it', () => {
    expect(
      v.parse(WireConstUnionRefEnum, { level: '1', rank: '1', mode: '1', flag: 'true' }),
    ).toStrictEqual({ level: '1', rank: '1', mode: '1', flag: 'true' })
    expect(v.parse(WireConstUnionRefEnum, { rank: '2', flag: 'yes' })).toStrictEqual({
      level: 1,
      rank: 2,
      mode: 1,
      flag: true,
    })
  })
  it('refuses a text no member reads', () => {
    expect(v.safeParse(WireConstUnionRefEnum, { level: '2' }).success).toBe(false)
  })
})

describe('allof-member-default: a default in an allOf member of its own (#412)', () => {
  it('fills a missing property with the default read against the node', () => {
    expect(v.parse(AllOfMemberDefault, {})).toStrictEqual({ retries: 3, label: 'none' })
  })
  it('leaves a property whose default the node refuses optional', () => {
    expect(v.parse(AllOfMemberDefault, { mode: 'strict' })).toStrictEqual({
      retries: 3,
      mode: 'strict',
      label: 'none',
    })
    expect(v.safeParse(AllOfMemberDefault, { mode: 'fast' }).success).toBe(false)
  })
})

describe('wire-const-union-mixed: a union of consts and other members reads in member order (#423)', () => {
  it('fills a missing parameter with the default member, not its text', () => {
    expect(v.parse(WireConstUnionMixed, {})).toStrictEqual({ level: 1, rank: 1, count: 1 })
  })
  it('reads each text as the first member that takes it', () => {
    expect(
      v.parse(WireConstUnionMixed, { level: '1', rank: '1', count: '1', flag: '1' }),
    ).toStrictEqual({ level: '1', rank: '1', count: '1', flag: true })
    expect(
      v.parse(WireConstUnionMixed, { level: 'yes', rank: '2', count: '2', flag: 'no' }),
    ).toStrictEqual({ level: true, rank: 2, count: 2, flag: false })
    expect(v.parse(WireConstUnionMixed, { count: 'none' }).count).toBe('none')
  })
  it('refuses a text no member reads', () => {
    expect(v.safeParse(WireConstUnionMixed, { level: '2' }).success).toBe(false)
    expect(v.safeParse(WireConstUnionMixed, { flag: '2' }).success).toBe(false)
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
    expect(v.safeParse(PatternEngines, { [key]: value }).success).toBe(accepted)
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
    expect(v.safeParse(RefSiblings, { [key]: value }).success).toBe(accepted)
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
    expect(v.safeParse(Untyped, { [key]: value }).success).toBe(accepted)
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
    expect(v.safeParse(Tuples, { [key]: value }).success).toBe(accepted)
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
    expect(v.safeParse(Lists, { [key]: value }).success).toBe(accepted)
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
    expect(v.safeParse(AllOfSiblings, { [key]: value }).success).toBe(accepted)
  })

  it('accepts an object that leaves every property out', () => {
    expect(v.safeParse(AllOfSiblings, {}).success).toBe(true)
  })
})

describe('keywords-beside-combinator: every keyword beside a combinator holds (#740)', () => {
  it.each([{}, { nickname: 'abc' }, { code: 'abc' }, { code: null }, { count: 3 }, { list: ['a', 'b'] }, { list: null }, { unit: 'a' }, { kind: 'a' }, { owner: 1 }, { owner: [1, 2] }])('accepts %j', (value) => {
    expect(v.safeParse(KeywordsBesideCombinator, value).success).toBe(true)
  })

  it.each([{ nickname: 'abcd' }, { code: 'x' }, { count: 9 }, { list: ['a'] }, { list: [1, 2] }, { unit: 'x' }, { kind: 'x' }, { owner: [1] }])('rejects %j', (value) => {
    expect(v.safeParse(KeywordsBesideCombinator, value).success).toBe(false)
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
    expect(v.safeParse(UnionBesideType, { [key]: value }).success).toBe(accepted)
  })

  it.each(['ab', 42])('code: %j reports the message the node gives', (code) => {
    const result = v.safeParse(UnionBesideType, { code })
    expect(result.success ? [] : result.issues.map((issue) => issue.message)).toStrictEqual([
      'a code',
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
    expect(v.safeParse(Conditional, { [key]: value }).success).toBe(accepted)
  })
})

describe('object-default-keys: an object default keeps the keys of every part (#763)', () => {
  it('gives the whole default, and none where a required key is missing', () => {
    const paging = { page: 1, limit: 10 }
    expect(v.parse(ObjectDefaultKeys, {})).toStrictEqual({ paging, all: paging, members: paging })
  })

  it.each([{}, { paging: { page: 1, cursor: 'a' } }, { all: { page: 1, limit: 2 } }, { members: { page: 1, limit: 2 } }])('accepts %j', (value) => {
    expect(v.safeParse(ObjectDefaultKeys, value).success).toBe(true)
  })

  it.each([{ paging: { page: 1 } }, { paging: { limit: 1 } }, { all: { page: 1 } }, { members: { limit: 1 } }])('rejects %j', (value) => {
    expect(v.safeParse(ObjectDefaultKeys, value).success).toBe(false)
  })
})

describe('bigint-number-type: an integer-or-number default is a number (#401)', () => {
  it('fills in a number where the schema reads a number, and a bigint where it reads one', () => {
    expect(v.parse(BigintNumberCounter, {})).toStrictEqual({ mixed: 5, text: 7, big: 5n })
  })
})

describe('allof-int64-integer: a plain integer member beside a 64-bit one reads the same bigint (#402)', () => {
  const read = ((input: unknown) => { const r = v.safeParse(Amounts, input); return r.success ? r.output : null })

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
    expect(v.parse(DigitDefaults, {})).toStrictEqual({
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
    expect(v.safeParse(Batch, input).success).toBe(accepted)
  })

  it('fills a missing property with the node\'s own default', () => {
    expect(v.parse(Batch, {})).toStrictEqual({ ids: [1] })
  })
})

describe('wire-null-text-reader: the text null ahead of a $ref or an array (#436)', () => {
  it('reads the text null as null where what the node holds reads text', () => {
    expect(v.parse(WireNullTextReader, { count: 'null', ids: 'null' })).toStrictEqual({
      count: null,
      ids: null,
    })
  })
  it('still reads the text of a value', () => {
    expect(v.parse(WireNullTextReader, { count: '2', ids: ['3'] })).toStrictEqual({
      count: 2,
      ids: [3],
    })
  })
})

describe('wire-array-default-elements: an array default, element by element (#422, #431)', () => {
  it('fills a missing parameter with the default, each element as its reader takes it', () => {
    expect(v.parse(WireArrayDefaultElements, {})).toStrictEqual({
      pair: [1, 2],
      mixed: [1, true],
      members: [1],
      listed: [1, 2],
      ids: [1, 2],
    })
  })
  it('still reads the wire text', () => {
    expect(
      v.parse(WireArrayDefaultElements, { mixed: ['true'], members: ['1'], listed: ['1', '2'], ids: ['3'] }),
    ).toMatchObject({ mixed: [true], members: ['1'], listed: ['1', 2], ids: [3] })
  })
})

describe('wire-object-default-fields: an object default, field by field (#413)', () => {
  it('fills a missing parameter with the default, each field as its reader takes it', () => {
    expect(v.parse(WireObjectDefaultFields, {})).toStrictEqual({
      filter: { a: 1, on: true, tags: [1, 2] },
      member: { a: 1 },
      raw: { a: 1, b: 2 },
    })
  })
  it('still reads the wire text', () => {
    expect(v.parse(WireObjectDefaultFields, { filter: { a: '3' } })).toMatchObject({
      filter: { a: 3 },
    })
  })
})

describe('wire-union-type-default: a default for a member an earlier one takes the text of (#435, #439)', () => {
  it('fills a missing parameter with the default, not what its text reads as', () => {
    expect(v.parse(WireUnionTypeDefault, {})).toStrictEqual({
      level: 1,
      size: 5,
      flag: false,
      page: 5,
      plain: 5,
    })
  })
  it('still reads the wire text in member order', () => {
    expect(
      v.parse(WireUnionTypeDefault, { level: '1', size: '5', flag: 'false', page: '5', plain: '5' }),
    ).toStrictEqual({ level: true, size: '5', flag: 'false', page: '5', plain: 5 })
  })
})

describe('wire-union-bigint-default: a default for a 64-bit union member (#424)', () => {
  const read = (value: unknown) => v.parse(WireUnionBigintDefault, value)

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


describe('an optional property is left out, not set to undefined', () => {
  it('takes the object without the key', () => {
    expect(v.safeParse(SelfSchema, { name: 'root' }).success).toBe(true)
  })

  it('refuses the key set to undefined', () => {
    expect(v.safeParse(SelfSchema, { name: 'root', children: undefined }).success).toBe(false)
  })
})

describe('string-length-code-points: minLength / maxLength count characters, not UTF-16 units (#296, #588)', () => {
  it.each([{ max: '😀' }, { min: '😀a' }, { nonEmpty: '😀' }, { empty: '' }, { exact: '😀😀' }, { messages: '😀😀😀' }, { member: '😀' }])('accepts %j', (value) => {
    expect(v.safeParse(CodePointLengths, value).success).toBe(true)
  })

  it.each([{ max: 'ab' }, { max: '😀😀' }, { min: '😀' }, { nonEmpty: '' }, { empty: 'a' }, { exact: '😀' }, { exact: 'abc' }, { messages: '😀' }, { messages: 'abcd' }, { member: 'ab' }])('rejects %j', (value) => {
    expect(v.safeParse(CodePointLengths, value).success).toBe(false)
  })
})

describe('not-keywords: a not is refused only by a value its whole schema takes (#591)', () => {
  it.each([{ short: 'ab' }, { short: 5 }, { name: 'x' }, { small: -1 }, { small: 'x' }])('accepts %j', (value) => {
    expect(v.safeParse(NotKeywords, value).success).toBe(true)
  })

  it.each([{ short: 'a' }, { short: '' }, { name: 'root' }, { small: 0 }, { small: 3 }])('rejects %j', (value) => {
    expect(v.safeParse(NotKeywords, value).success).toBe(false)
  })
})

describe('conditional-scalar: if / then / else hold on a string, a number and an array (#592)', () => {
  it.each([{ code: 'x' }, { code: 'ab' }, { level: 10 }, { level: 2 }, { tags: [1] }, { tags: [1, 2] }])('accepts %j', (value) => {
    expect(v.safeParse(ScalarConditionals, value).success).toBe(true)
  })

  it.each([{ code: 'a' }, { code: '' }, { level: 11 }, { level: 4 }, { tags: [] }])('rejects %j', (value) => {
    expect(v.safeParse(ScalarConditionals, value).success).toBe(false)
  })
})

describe('conditional-untyped: if / then / else hold for a value of any type (#723)', () => {
  it.each([{}, { amount: '12' }, { amount: 0 }, { size: 'xl' }, { size: 1 }, { note: 'ab' }, { note: 1 }, { note: null }, { contact: 'a' }, { contact: { phone: '110' } }])('accepts %j', (value) => {
    expect(v.safeParse(UntypedConditionals, value).success).toBe(true)
  })

  it.each([{ amount: 'a' }, { amount: '' }, { amount: -1 }, { amount: true }, { size: 20 }, { size: 'm' }, { note: 'a' }, { contact: {} }, { contact: { phone: '1' } }, { contact: 1 }])('rejects %j', (value) => {
    expect(v.safeParse(UntypedConditionals, value).success).toBe(false)
  })

  const message = (value: unknown) => {
    const result = v.safeParse(UntypedConditionals, value)
    return result.success ? 'ok' : result.issues.map((issue) => issue.message).join('; ')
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
    expect(v.safeParse(Exclusions, value).success).toBe(true)
  })

  it.each([{ code: 'root' }, { code: true }, { name: 'xy' }, { name: 'a' }, { pet: { meow: 'm', moo: 1 } }, { pet: {} }, { id: 0 }, { id: false }, { id: 'a' }])('rejects %j', (value) => {
    expect(v.safeParse(Exclusions, value).success).toBe(false)
  })

  const message = (value: unknown) => {
    const result = v.safeParse(Exclusions, value)
    return result.success ? 'ok' : result.issues.map((issue) => issue.message).join('; ')
  }

  it.each<[unknown, string]>([
    [{ pet: { meow: 'm', moo: 1 } }, 'a cow is no pet'],
  ])('%j reports %j', (value, expected) => {
    expect(message(value)).toBe(expected)
  })
})

describe('wire-checks: a keyword that holds a schema checks the value read from the text (#724)', () => {
  it.each([{}, {page: '3'}, {size: '9'}, {size: '15'}, {tags: ['x', 'y']}, {ids: ['1', '7']}, {limit: '1'}, {limit: 'true'}, {from: '1', to: '7'}, {to: '1'}])('accepts %j', (value) => {
    expect(v.safeParse(WireChecks, value).success).toBe(true)
  })

  it.each([{page: '1'}, {page: 'x'}, {size: '11'}, {tags: ['x']}, {ids: ['1', '2']}, {limit: '0'}, {from: '1', to: '1'}])('rejects %j', (value) => {
    expect(v.safeParse(WireChecks, value).success).toBe(false)
  })
})

describe('not-only-ref: a not that is only a $ref refuses what the definition takes (#725)', () => {
  it.each([{}, { name: 'abc' }, { level: 'abc' }, { size: 3 }, { size: 'a' }, { owner: { nick: 'abc' } }, { owner: { nick: null } }])('accepts %j', (value) => {
    expect(v.safeParse(NotOnlyRef, value).success).toBe(true)
  })

  it.each([{ name: 'ab' }, { level: 'a' }, { size: 2 }, { owner: { nick: 'ab' } }])('rejects %j', (value) => {
    expect(v.safeParse(NotOnlyRef, value).success).toBe(false)
  })
})

describe('false-schema: a property or definition whose schema is false takes no value (#649)', () => {
  it.each([{ name: 'A' }])('accepts %j', (value) => {
    expect(v.safeParse(FalseSchema, value).success).toBe(true)
  })

  it.each([{ name: 'A', legacyId: 42 }, { name: 'A', legacyId: null }, { name: 'A', coupon: 'SAVE' }, {}, { name: 'A', extra: 1 }])('rejects %j', (value) => {
    expect(v.safeParse(FalseSchema, value).success).toBe(false)
  })
})

describe('not-beside-keywords: the keywords beside a not hold without a type (#653)', () => {
  it.each([{ contact: { name: 'A' } }, { method: { name: 'A' } }, { method: { name: 'A', email: 'e' } }, { code: 'abc' }, { code: 1 }])('accepts %j', (value) => {
    expect(v.safeParse(Contacts, value).success).toBe(true)
  })

  it.each([{ contact: {} }, { contact: { name: 1 } }, { contact: null }, { method: { email: 'e' } }, { method: { name: 'A', email: 'e', phone: 'p' } }, { code: 'a' }, { code: 'ab' }])('rejects %j', (value) => {
    expect(v.safeParse(Contacts, value).success).toBe(false)
  })
})

describe('ref-in-not: a not that holds a $ref is checked, beside null, an enum and a brand too (#721)', () => {
  it.each([{}, { owner: { team: 'ops' } }, { owner: 'core' }, { reviewer: null }, { reviewer: {} }, { title: "it's open" }, { title: 'closed' }, { labels: [] }, { labels: ['abc', 'a'] }])('accepts %j', (value) => {
    expect(v.safeParse(RefInNot, value).success).toBe(true)
  })

  it.each([{ owner: { team: 'core' } }, { reviewer: { team: 'docs' } }, { title: 'ab' }, { title: 'open' }, { labels: ['a', 'ab'] }])('rejects %j', (value) => {
    expect(v.safeParse(RefInNot, value).success).toBe(false)
  })
})

describe('ref-in-conditional: an if that is a $ref is checked, beside null and an enum too (#721)', () => {
  it.each([{}, { code: null }, { code: 'x' }, { code: 'abc' }, { size: "child's" }, { size: 'xs' }, { size: 'large' }])('accepts %j', (value) => {
    expect(v.safeParse(RefInConditional, value).success).toBe(true)
  })

  it.each([{ code: '' }, { code: 'a' }, { code: 'ab' }, { size: 's' }, { size: 'xl' }])('rejects %j', (value) => {
    expect(v.safeParse(RefInConditional, value).success).toBe(false)
  })
})

describe('oneof-beside-anyof: a oneOf and an anyOf on one object both apply (#643)', () => {
  it.each([{ email: 'a', first: 'A' }, { phone: 'b', last: 'L' }, { email: 'a', first: 'A', last: 'L' }])('accepts %j', (value) => {
    expect(v.safeParse(Contact, value).success).toBe(true)
  })

  // Only Zod's `z.xor` holds a value to one member of the oneOf, so a value with both keys is
  // not among the rejected rows here.

  it.each([{ email: 'a' }, { phone: 'b' }, { first: 'A' }, {}, { email: 1, first: 'A' }])('rejects %j', (value) => {
    expect(v.safeParse(Contact, value).success).toBe(false)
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
    expect(v.safeParse(UniqueBatch, value).success).toBe(true)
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
    expect(v.safeParse(UniqueBatch, value).success).toBe(false)
  })

  it('compares the elements as they were sent, before a default fills them', () => {
    const value = { defaults: [{}, { qty: 1 }] }
    expect(v.parse(UniqueBatch, value)).toStrictEqual({ defaults: [{ qty: 1 }, { qty: 1 }] })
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
    expect(v.safeParse(UnevaluatedOrder, value).success).toBe(true)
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
    expect(v.safeParse(UnevaluatedOrder, value).success).toBe(false)
  })
})

describe('wire-union-keywords: a keyword beside a union checks the value the union reads from the text (#845)', () => {
  it.each([{}, { count: '3' }, { count: '5' }, { rank: '2' }, { rank: 'true' }, { code: '123456' }, { code: 'abc' }, { level: '3' }, { level: 'high' }])('accepts %j', (value) => {
    expect(v.safeParse(WireUnionKeywords, value).success).toBe(true)
  })

  it.each([{ count: '9' }, { count: '0' }, { rank: '6' }, { code: 'abcd' }, { level: '9' }])('rejects %j', (value) => {
    expect(v.safeParse(WireUnionKeywords, value).success).toBe(false)
  })
})

describe('enum-array-members: an array enum member matches the whole array (#863)', () => {
  it.each([[[1]], [[1, 2]]])('keeps %j', (value) => {
    expect(v.parse(EnumArrayMembers, value)).toStrictEqual(value)
  })

  it.each([[[1, 3]], [[1, 2, 3]], [[2]], [[]]])('rejects %j', (value) => {
    expect(v.safeParse(EnumArrayMembers, value).success).toBe(false)
  })
})

describe('enum-multiple-of: an enum or a const keeps only the values multipleOf takes (#864)', () => {
  it.each([{}, { even: 2 }, { even: 4 }, { tenths: 0.3 }])('accepts %j', (value) => {
    expect(v.safeParse(EnumMultipleOf, value).success).toBe(true)
  })

  it.each([{ even: 1 }, { even: 3 }, { tenths: 0.35 }, { none: 3 }])('rejects %j', (value) => {
    expect(v.safeParse(EnumMultipleOf, value).success).toBe(false)
  })
})

describe('const-beside-enum: a const holds only where the enum beside it lists it (#865)', () => {
  it.each([{}, { listed: 2 }, { reordered: { a: 1, b: 2 } }])('accepts %j', (value) => {
    expect(v.safeParse(ConstBesideEnum, value).success).toBe(true)
  })

  it.each([{ listed: 3 }, { unlisted: 1 }, { unlisted: 2 }, { reordered: { a: 1 } }])('rejects %j', (value) => {
    expect(v.safeParse(ConstBesideEnum, value).success).toBe(false)
  })
})

describe('param-json-content-text: text that is not JSON is an issue, never the value checked (#872)', () => {
  it('reads the JSON text of a string', () => {
    expect(v.parse(ParamJsonContentText, '"abc"')).toBe('abc')
  })

  it.each(['abc', '', '{', '123'])('rejects %j', (value) => {
    expect(v.safeParse(ParamJsonContentText, value).success).toBe(false)
  })
})

describe('param-json-content-defs: a definition reads the JSON value, not text (#876)', () => {
  it.each<[string, unknown]>([
    ['{"name":"abc"}', { name: 'abc' }],
    ['{"name":"123"}', { name: '123' }],
    ['{"count":5}', { count: 5 }],
  ])('reads %s', (text, expected) => {
    expect(v.parse(ParamJsonContentDefs, text)).toStrictEqual(expected)
  })

  it.each(['{"count":"5"}', '{"name":1}', 'abc'])('rejects %j', (value) => {
    expect(v.safeParse(ParamJsonContentDefs, value).success).toBe(false)
  })
})

describe('param-json-content-empty: an empty value stands for an absent one (#873)', () => {
  it('reads the JSON text', () => {
    expect(v.parse(ParamJsonContentEmpty, '[1,2]')).toStrictEqual([1, 2])
  })

  it.each(['', 'abc', '["1"]'])('rejects %j', (value) => {
    expect(v.safeParse(ParamJsonContentEmpty, value).success).toBe(false)
  })
})

describe('param-json-content-property: a property read as JSON takes its value or its text (#873)', () => {
  it.each<[unknown, unknown]>([
    [{ filter: '{"q":"a"}' }, { filter: { q: 'a' } }],
    [{ filter: { q: 'a' } }, { filter: { q: 'a' } }],
  ])('reads %j', (value, expected) => {
    expect(v.parse(ParamJsonContentProperty, value)).toStrictEqual(expected)
  })

  it.each([{ filter: 'abc' }, { filter: '{"q":1}' }])('rejects %j', (value) => {
    expect(v.safeParse(ParamJsonContentProperty, value).success).toBe(false)
  })
})

describe('param-json-content-self: a schema read as JSON that refers to itself (#873 review)', () => {
  it('reads the JSON text', () => {
    expect(v.parse(ParamJsonContentSelf, '{"label":"a","next":{"label":"b"}}')).toStrictEqual({ label: 'a', next: { label: 'b' } })
  })

  it.each(['abc', '{"next":{"label":1}}'])('rejects %j', (value) => {
    expect(v.safeParse(ParamJsonContentSelf, value).success).toBe(false)
  })
})

describe('param-json-content-cycle: a property read as JSON whose definition refers back to the root (#873 review)', () => {
  it('reads the JSON text', () => {
    expect(v.parse(ParamJsonContentCycle, { filter: '{"x":"a","back":{"q":"b"}}' })).toStrictEqual({ filter: { x: 'a', back: { q: 'b' } } })
  })

  it.each([{ filter: 'abc' }, { filter: '{"x":1}' }])('rejects %j', (value) => {
    expect(v.safeParse(ParamJsonContentCycle, value).success).toBe(false)
  })
})
