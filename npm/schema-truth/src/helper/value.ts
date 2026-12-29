import { isPlainObject } from '../guard/index.js'
import { quotedOwnKey } from '../utils/index.js'
import { bigintValueLiteral } from './bigint.js'

/** Whether `JSON.stringify` writes nothing for `value` (and `null` for it in an array). */
function isUnwritable(value: unknown) {
  return value === undefined || typeof value === 'function' || typeof value === 'symbol'
}

/** Whether `value` is an object `JSON.stringify` reads through its `toJSON`. */
function hasToJSON(value: unknown): value is { readonly toJSON: () => unknown } {
  return (
    typeof value === 'object' &&
    value !== null &&
    'toJSON' in value &&
    typeof value.toJSON === 'function'
  )
}

/**
 * A JSON value as a JavaScript expression: what `JSON.stringify` writes, but an object's
 * `__proto__` key is computed, so the value keeps it as an own property.
 */
export function jsonLiteral(value: unknown): string {
  // As `JSON.stringify` reads them: a `Date` (a YAML timestamp) through its `toJSON`, and an
  // array item it cannot write as `null`.
  if (hasToJSON(value)) return jsonLiteral(value.toJSON())
  if (Array.isArray(value)) {
    return `[${value.map((item: unknown) => (isUnwritable(item) ? 'null' : jsonLiteral(item))).join(',')}]`
  }
  if (typeof value !== 'object' || value === null) return JSON.stringify(value)
  const members = Object.entries(value).flatMap(([key, item]) =>
    isUnwritable(item) ? [] : [`${quotedOwnKey(key)}:${jsonLiteral(item)}`],
  )
  return `{${members.join(',')}}`
}

/**
 * A JSON value as the TypeScript literal that reproduces it.
 *
 * `jsonLiteral` (`JSON.stringify`, with a `__proto__` key kept as an own property) answers
 * for strings, arrays and objects; booleans and numbers
 * go through template interpolation so `-0`, `1e21` and friends keep the spelling the
 * source had rather than picking up quotes.
 */
export function jsLiteral(value: unknown) {
  if (typeof value === 'boolean') return `${value}`
  if (typeof value === 'number') return `${value}`
  return jsonLiteral(value)
}

/**
 * An `enum` member as the literal a schema matches it by: a number of an int64 / uint64 enum as
 * a bigint literal, anything else as JSON writes it, which escapes what would end a string.
 */
export function enumLiteral(value: unknown, isBigint: boolean) {
  if (typeof value === 'number') return isBigint ? bigintValueLiteral(value) : String(value)
  // oxlint-disable-next-line typescript/no-unnecessary-condition -- JSON.stringify returns undefined for undefined, a function or a symbol; lib.d.ts types it as string
  return JSON.stringify(value) ?? 'null'
}

/**
 * A JS expression that is true when `subject` is deep-equal to the JSON `value`, as JSON
 * Schema's `const` and `enum` compare: an object regardless of its key order, an array
 * item by item. Written out for the value, so the generated code needs no helper; an
 * object's members are read with `Reflect.get`, which takes an `object` as it narrows.
 */
export function deepEqualExpression(value: unknown, subject: string): string {
  if (Array.isArray(value)) {
    return [
      `globalThis.Array.isArray(${subject})`,
      `${subject}.length===${value.length}`,
      ...value.map((item, i) => deepEqualExpression(item, `${subject}[${i}]`)),
    ].join('&&')
  }
  if (typeof value === 'object' && value !== null) {
    const entries = Object.entries(value)
    return [
      `typeof ${subject}==='object'`,
      `${subject}!==null`,
      `!globalThis.Array.isArray(${subject})`,
      `globalThis.Object.keys(${subject}).length===${entries.length}`,
      ...entries.flatMap(([key, member]) => {
        const k = JSON.stringify(key)
        return [
          `globalThis.Object.hasOwn(${subject},${k})`,
          deepEqualExpression(member, `globalThis.Reflect.get(${subject},${k})`),
        ]
      }),
    ].join('&&')
  }
  return `${subject}===${value === null ? 'null' : jsLiteral(value)}`
}

/**
 * Whether two JSON values are equal as JSON Schema's `const` and `enum` compare them: an
 * object regardless of its key order, an array item by item (#865). A value with `toJSON`
 * (a YAML timestamp read as a `Date`) is compared as the JSON it writes, as `jsonLiteral`
 * emits it.
 */
export function isJsonEqual(left: unknown, right: unknown): boolean {
  if (hasToJSON(left)) return isJsonEqual(left.toJSON(), right)
  if (hasToJSON(right)) return isJsonEqual(left, right.toJSON())
  if (Array.isArray(left) || Array.isArray(right)) {
    return (
      Array.isArray(left) &&
      Array.isArray(right) &&
      left.length === right.length &&
      left.every((item, i) => isJsonEqual(item, right[i]))
    )
  }
  if (isPlainObject(left) && isPlainObject(right)) {
    const keys = Object.keys(left)
    return (
      keys.length === Object.keys(right).length &&
      keys.every((key) => Object.hasOwn(right, key) && isJsonEqual(left[key], right[key]))
    )
  }
  return left === right
}
