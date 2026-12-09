import { isDefaultOnlyMember } from '../guard/index.js'
import type { JSONSchema } from '../parser/index.js'
import { coerceDefault, definitionOf, jsonLiteral } from '../utils/index.js'
import type { SchemaDefinitions } from './schema.js'
import { jsLiteral } from './value.js'

/** Keywords that say nothing about which values a node takes. */
const ANNOTATION_KEYS = new Set([
  '$comment',
  '$defs',
  '$id',
  '$schema',
  'default',
  'definitions',
  'deprecated',
  'description',
  'example',
  'examples',
  'externalDocs',
  'nullable',
  'readOnly',
  'title',
  'writeOnly',
  'xml',
])

/** A message extension (`x-error-message`, `x-minimum-message`, ...). */
const MESSAGE_KEY_PATTERN = /^x-.+-message$/u

/** A number as the wire spells it and every wire reader takes it: digits, no exponent. */
const PLAIN_NUMBER_PATTERN = /^-?(?:0|[1-9]\d*)(?:\.\d+)?$/u

function isAnnotationKey(key: string) {
  return ANNOTATION_KEYS.has(key) || MESSAGE_KEY_PATTERN.test(key)
}

const INT32_MIN = -2_147_483_648
const INT32_MAX = 2_147_483_647

type Walk = {
  readonly definitions: SchemaDefinitions | undefined
  /** On the string wire the default is text, so every node has to read it as one kind. */
  readonly isWire: boolean
  readonly reading: ReadonlySet<string>
}

function isRecord(value: unknown): value is { readonly [key: string]: unknown } {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isSchemaNode(value: unknown): value is JSONSchema {
  return isRecord(value)
}

/** Deep equality of two JSON values, an object whatever its key order. */
function isJsonEqual(a: unknown, b: unknown): boolean {
  if (Array.isArray(a)) {
    return (
      Array.isArray(b) && a.length === b.length && a.every((item, i) => isJsonEqual(item, b[i]))
    )
  }
  if (isRecord(a)) {
    if (!isRecord(b)) return false
    const keys = Object.keys(a)
    return (
      keys.length === Object.keys(b).length &&
      keys.every((key) => Object.hasOwn(b, key) && isJsonEqual(a[key], b[key]))
    )
  }
  return a === b
}

/** A string's length as JSON Schema counts it: in code points. */
function codePointCount(text: string) {
  return text.match(/[\s\S]/gu)?.length ?? 0
}

function isOfType(type: string, value: unknown) {
  if (type === 'null') return value === null
  if (type === 'string') return typeof value === 'string'
  if (type === 'boolean') return typeof value === 'boolean'
  if (type === 'number') return typeof value === 'number' && Number.isFinite(value)
  if (type === 'integer') return typeof value === 'number' && Number.isSafeInteger(value)
  if (type === 'array') return Array.isArray(value)
  if (type === 'object') return isRecord(value)
  return false
}

function isOfFormat(format: unknown, value: unknown) {
  if (typeof value !== 'number') return false
  if (format === 'int32') {
    return Number.isInteger(value) && value >= INT32_MIN && value <= INT32_MAX
  }
  if (format === 'int64') return Number.isSafeInteger(value)
  return format === 'float' || format === 'double'
}

/** One keyword of `node` read against `value`: `false` for a keyword it cannot work out. */
function isKeywordMet(node: JSONSchema, key: string, value: unknown, walk: Walk): boolean {
  const held: unknown = Reflect.get(node, key)
  if (isAnnotationKey(key)) return true
  if (key === 'type') {
    const types = (Array.isArray(held) ? held : [held]).filter(
      (type): type is string => typeof type === 'string',
    )
    if (walk.isWire && types.length !== 1) return false
    return (node.nullable === true && value === null) || types.some((type) => isOfType(type, value))
  }
  if (key === 'enum') {
    if (!Array.isArray(held)) return false
    if (walk.isWire && held.some((member) => typeof member !== typeof value)) return false
    return held.some((member) => isJsonEqual(member, value))
  }
  if (key === 'const') return isJsonEqual(held, value)
  if (key === 'format') return isOfFormat(held, value)
  if (key === '$ref') {
    if (typeof held !== 'string' || walk.reading.has(held)) return false
    const target = definitionOf(held, walk.definitions)
    return (
      target !== undefined &&
      takes(target, value, { ...walk, reading: new Set([...walk.reading, held]) })
    )
  }
  if (key === 'allOf') {
    return (
      Array.isArray(held) &&
      held.every((member) => isSchemaNode(member) && takes(member, value, walk))
    )
  }
  if (typeof value === 'number') {
    if (key === 'minimum') {
      return (
        typeof held === 'number' && (node.exclusiveMinimum === true ? value > held : value >= held)
      )
    }
    if (key === 'maximum') {
      return (
        typeof held === 'number' && (node.exclusiveMaximum === true ? value < held : value <= held)
      )
    }
    if (key === 'exclusiveMinimum') return typeof held === 'boolean' || value > Number(held)
    if (key === 'exclusiveMaximum') return typeof held === 'boolean' || value < Number(held)
    if (key === 'multipleOf') {
      return typeof held === 'number' && held > 0 && Number.isInteger(value / held)
    }
  }
  if (typeof value === 'string') {
    if (key === 'minLength') return typeof held === 'number' && codePointCount(value) >= held
    if (key === 'maxLength') return typeof held === 'number' && codePointCount(value) <= held
  }
  if (Array.isArray(value)) {
    if (key === 'minItems') return typeof held === 'number' && value.length >= held
    if (key === 'maxItems') return typeof held === 'number' && value.length <= held
    if (key === 'items') {
      return held === true || (isSchemaNode(held) && value.every((item) => takes(held, item, walk)))
    }
  }
  if (isRecord(value)) {
    if (key === 'required') {
      return Array.isArray(held) && held.every((name) => Object.hasOwn(value, String(name)))
    }
    if (key === 'properties') {
      return (
        isRecord(held) &&
        Object.entries(value).every(([name, member]) => {
          const property = Object.hasOwn(held, name) ? held[name] : undefined
          return property === undefined || (isSchemaNode(property) && takes(property, member, walk))
        })
      )
    }
    if (key === 'additionalProperties') {
      const declared = new Set(Object.keys(node.properties ?? {}))
      const extras = Object.entries(value).filter(([name]) => !declared.has(name))
      if (typeof held === 'boolean') return held || extras.length === 0
      return isSchemaNode(held) && extras.every(([, member]) => takes(held, member, walk))
    }
  }
  return false
}

/** Whether `value` is known to be a value of `node`: every keyword is one read here. */
function takes(node: JSONSchema, value: unknown, walk: Walk): boolean {
  const keys = Object.keys(node)
  // A node of annotations alone (an `allOf` member that only carries the default) takes
  // anything. Another typeless node may too, but how its emitted type reads a value is not
  // known.
  if (keys.every(isAnnotationKey)) return true
  if (node.type === undefined && node.$ref === undefined && node.allOf === undefined) return false
  return keys.every((key) => isKeywordMet(node, key, value, walk))
}

/** A default as the text the string wire carries it in, when it has one. */
function wireText(value: unknown) {
  if (typeof value === 'string') return value
  if (typeof value === 'boolean') return String(value)
  if (typeof value === 'number' && PLAIN_NUMBER_PATTERN.test(String(value))) return String(value)
  return undefined
}

/**
 * The `default` of a property as ArkType writes one (`[def, "=", value]`), or `undefined`
 * when the property has none ArkType can take (#414).
 *
 * ArkType checks a default against the type where the type is defined, and throws there when
 * the type refuses it: the module would not load. JSON Schema's `default` is an annotation
 * with no such guarantee, so one is written only when it is known to be a value of the node:
 * every keyword of the node, and of what it references, is one read here (`type`, `enum`,
 * `const`, the bounds of a number, a string's length, an array's items and length, an
 * object's properties, `$ref`, `allOf`). A node with any other keyword (`pattern`, a string
 * `format`, a union, an extension that reads or transforms) keeps no default, as before.
 *
 * A default is the type's input. On the string wire that is text, so a scalar is written as
 * its text, and only for a node of one kind: a text read two ways has no one spelling.
 */
export function arktypeDefault(
  schema: JSONSchema,
  definitions: SchemaDefinitions | undefined,
  isWire: boolean,
) {
  const written = schema.allOf?.find(isDefaultOnlyMember)?.default ?? schema.default
  if (written === undefined) return undefined
  const result = coerceDefault(schema, written, definitions)
  if (!result.keep || result.digits !== undefined) return undefined
  const value: unknown = result.value
  if (!takes(schema, value, { definitions, isWire, reading: new Set() })) return undefined
  if (isWire) {
    const text = wireText(value)
    return text === undefined ? undefined : JSON.stringify(text)
  }
  // ArkType takes an object or array default from a function, which makes one per value.
  return typeof value === 'object' && value !== null
    ? `() => (${jsonLiteral(value)})`
    : jsLiteral(value)
}
