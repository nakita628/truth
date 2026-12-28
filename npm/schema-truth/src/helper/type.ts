import { DEFAULT_ROOT_NAME, DEFINITION_REF_PREFIXES } from '../constants/index.js'
import {
  isFalseSchema,
  isInt64,
  isNullable,
  isNullTypeMember,
  isPlainObject,
  isRootRef,
  isShapelessMember,
} from '../guard/index.js'
import type { JSONSchema } from '../parser/index.js'
import { normalizeTypes, safeDecode } from '../utils/index.js'
import { isPlainIntegerMember } from './all-of.js'
import { bigintValueLiteral } from './bigint.js'
import { schemaConstNamer } from './document.js'
import { makeSafeKey } from './identifier.js'
import { decodePointerToken } from './pointer.js'
import { arrayElementOf } from './schema.js'
import { tupleShape } from './tuple.js'
import { jsLiteral } from './value.js'

/** What differs between the generators in the TypeScript type they declare beside a schema. */
export type TypeFlavour = {
  /** The type of the root schema, inferred from its declaration: `z.infer<typeof X>`. */
  readonly inferRoot: (rootName: string) => string
  /** Whether arrays and properties are spelled `readonly`, as Effect's decoded types are. */
  readonly readonly: boolean
  /** Whether the output has no `__proto__` property, as Valibot's objects leave it out (#304). */
  readonly omitsProto?: boolean
  /** The type a definition is read as, given the `const` it is declared as (`NameSchema`). */
  readonly refType: (constName: string) => string
  /** The `const` each definition is declared as, where a document's plan gives them. */
  readonly constNames?: ReadonlyMap<string, string> | undefined
}

/**
 * The TypeScript type of a schema, as the declaration that accompanies a recursive
 * schema (`type Category = ...`) spells it. A `$ref` is read through `refType`, the root
 * refers to itself through `inferRoot`, and anything the type cannot say is `unknown`.
 */
export function typeDeclaration(
  schema: JSONSchema | undefined,
  flavour: TypeFlavour,
  rootName: string = DEFAULT_ROOT_NAME,
) {
  if (schema === undefined) return ''
  // The boolean schema `false` takes no value, as the schema emitted for it refuses every one.
  if (isFalseSchema(schema)) return 'never'
  const base = nonNullType(schema, flavour, rootName)
  // `nullable` (OpenAPI 3.0), a `null` among the types or a `{ type: 'null' }` allOf member
  // widens what the schema emits with `.nullable()`, so the declaration has to say so too.
  const nullable = isNullable(schema) || schema.allOf?.some(isNullTypeMember) === true
  if (!nullable || base === 'null' || base === 'unknown') return base
  // Nothing but the `null` the wrapper adds: `null | never` is `null`.
  if (base === 'never') return 'null'
  return `(${base} | null)`
}

function nonNullType(schema: JSONSchema, flavour: TypeFlavour, rootName: string) {
  const type = (s: JSONSchema | undefined): string => typeDeclaration(s, flavour, rootName)

  if (schema.$ref) {
    if (isRootRef(schema.$ref)) return flavour.inferRoot(rootName)
    const toName = schemaConstNamer(false, flavour.constNames)
    for (const prefix of DEFINITION_REF_PREFIXES) {
      if (schema.$ref.startsWith(prefix)) {
        return flavour.refType(toName(decodePointerToken(schema.$ref.slice(prefix.length))))
      }
    }
    if (schema.$ref.startsWith('#')) {
      const refName = safeDecode(schema.$ref.slice(1))
      if (refName === '') return flavour.inferRoot(rootName)
      if (!refName.includes('/')) return flavour.refType(toName(refName))
    }
    return 'unknown'
  }

  if (schema.oneOf || schema.anyOf) {
    const members = (schema.oneOf ?? schema.anyOf ?? []).map(type)
    // `never` adds nothing to a union, and a linter reports it there
    // (`typescript/no-redundant-type-constituents`).
    const taken = members.filter((member) => member !== 'never')
    if (taken.length === 0) return members.length === 0 ? 'unknown' : 'never'
    return `(${taken.join(' | ')})`
  }

  if (schema.allOf) {
    const written = schema.allOf.filter((s) => !isShapelessMember(s))
    // A plain `integer` member beside a 64-bit one, or beside a `$ref` that may name one,
    // is read as its keywords (#402), so the value's type is the other member's.
    const hostAt = written.findIndex(
      (member) => member.$ref !== undefined || (member.type === 'integer' && isInt64(member)),
    )
    const members = written
      .filter((member, index) => hostAt === -1 || index === hostAt || !isPlainIntegerMember(member))
      .map(type)
    // `unknown` adds nothing to an intersection, and a linter reports it there
    // (`typescript/no-redundant-type-constituents`, #593).
    const known = members.filter((member) => member !== 'unknown')
    // A member that takes no value leaves the intersection none either.
    if (known.includes('never')) return 'never'
    const [member, ...others] = known
    if (member === undefined) return 'unknown'
    if (others.length === 0) return member
    return `(${known.join(' & ')})`
  }

  if (schema.not) return 'unknown'

  // A JSON value spelled as a literal is also its own TypeScript literal type; an int64's
  // number is a bigint.
  const literal = (value: unknown) =>
    typeof value === 'number' && isInt64(schema) ? bigintValueLiteral(value) : jsLiteral(value)

  if (schema.const !== undefined) return literal(schema.const)

  if (schema.enum) {
    if (schema.enum.length === 1) return literal(schema.enum[0])
    return `(${schema.enum.map(literal).join(' | ')})`
  }

  const readonly = flavour.readonly ? 'readonly ' : ''
  const object = () => {
    if (!schema.properties) {
      // `additionalProperties: false` without `properties` admits only `{}`, which the
      // declaration has always left as an open record.
      const additional = schema.additionalProperties
      return isPlainObject(additional)
        ? `{ [key: string]: ${type(additional)} }`
        : '{ [key: string]: unknown }'
    }
    const required = new Set(schema.required)
    const read = Object.entries(schema.properties).filter(
      ([key]) => !(flavour.omitsProto === true && key === '__proto__'),
    )
    const properties = read.map(([key, propSchema]) => {
      const safeKey = makeSafeKey(key)
      const marker = required.has(key) ? '' : '?'
      return `${readonly}${safeKey}${marker}: ${type(propSchema)}`
    })
    return `{${properties.join('; ')}}`
  }

  if (schema.properties) return object()

  const types = normalizeTypes(schema.type)
  const integerType = isInt64(schema) || schema.format === 'bigint' ? 'bigint' : 'number'
  const primitives = [
    // A `binary` string is a file, as Zod, Valibot and Effect validate it, read through
    // `globalThis` as a schema named `File` declares a type that would shadow it (#356).
    types.includes('string')
      ? schema.format?.toLowerCase() === 'binary'
        ? 'globalThis.File'
        : 'string'
      : undefined,
    types.includes('number') ? 'number' : types.includes('integer') ? integerType : undefined,
    types.includes('boolean') ? 'boolean' : undefined,
  ].filter((p) => p !== undefined)
  if (primitives.length > 1 && !types.includes('array') && !types.includes('object')) {
    return `(${primitives.join(' | ')})`
  }
  const [primitive] = primitives
  if (primitive !== undefined) return primitive
  if (types.includes('array')) {
    if (schema.prefixItems !== undefined && schema.prefixItems.length > 0) {
      const shape = tupleShape(schema)
      // `| undefined`: Zod's optional element takes it, under `exactOptionalPropertyTypes` too.
      const positions = shape.prefix.map((s, i) =>
        i < shape.required ? type(s) : `(${type(s)} | undefined)?`,
      )
      const rest =
        shape.rest === 'closed'
          ? []
          : [shape.rest === 'open' ? '...unknown[]' : `...(${type(shape.rest)})[]`]
      return `${readonly}[${[...positions, ...rest].join(', ')}]`
    }
    // An array that takes no element is `never[]`, as its library types it (#640).
    const element = arrayElementOf(schema).schema
    if (element === false) return `${readonly}never[]`
    return element ? `${readonly}${type(element)}[]` : `${readonly}unknown[]`
  }
  if (types.includes('object')) return object()
  // `globalThis.Date`: a schema named `Date` declares a type that would shadow it (#353).
  if (types.includes('date')) return 'globalThis.Date'
  if (types.length === 1 && types[0] === 'null') return 'null'

  return 'unknown'
}
