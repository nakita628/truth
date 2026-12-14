import { hasFixedLength, isArktypeDefinition } from '../../guard/index.js'
import { formatPattern } from '../../helper/format.js'
import { regexConstructor, regexLiteral } from '../../helper/regex.js'
import type { JSONSchema } from '../../parser/index.js'
import { nonEmptyMessage } from './number.js'

/** The formats ArkType checks with a keyword of its own, keyed by the lower-cased format. */
const FORMAT_KEYWORD: { readonly [k: string]: string } = {
  email: 'string.email',
  uuid: 'string.uuid',
  uuidv4: 'string.uuid.v4',
  uuidv6: 'string.uuid.v6',
  uuidv7: 'string.uuid.v7',
  url: 'string.url',
  uri: 'string.url',
  ipv4: 'string.ip.v4',
  ipv6: 'string.ip.v6',
  ip: 'string.ip',
  base64: 'string.base64',
  base64url: 'string.base64.url',
  hex: 'string.hex',
  creditcard: 'string.creditCard',
}

/** The formats that normalise the value rather than check it: ArkType's morph keywords. */
const TRANSFORM_KEYWORD: { readonly [k: string]: string } = {
  trim: 'string.trim',
  tolowercase: 'string.lower',
  touppercase: 'string.upper',
}

/** An `http` / `https` URL, which `string.url` alone does not require. */
const HTTP_URL_PATTERN = String.raw`/^https?:\/\//`

/** The definition checking a string `format`: a keyword, a pattern, or `"string"` for none. */
function formatDefinition(schema: JSONSchema, format: string | undefined, inScope: boolean) {
  if (format === undefined) return '"string"'
  // In a scope, an alias named `File` takes over the keyword, so the instance check reads the
  // global constructor instead (#356).
  if (format === 'binary') return inScope ? '["instanceof",globalThis.File]' : '"File"'
  if (format === 'httpurl') return `type("string.url").and(${HTTP_URL_PATTERN})`
  if (format === 'uuid' && typeof schema['x-uuidVersion'] === 'string') {
    return `"string.uuid.${schema['x-uuidVersion']}"`
  }
  const keyword = FORMAT_KEYWORD[format]
  if (keyword !== undefined) return `"${keyword}"`
  const pattern = formatPattern(schema, format)
  return pattern === undefined ? '"string"' : `type(${pattern})`
}

/**
 * A narrow holding a string to a count of code points. The `string >= n` DSL counts UTF-16
 * units, so the count is taken here; a failure is the error ArkType's own bound raises
 * (`minLength` / `maxLength` / `exactLength`), with its message, unless the schema gives one.
 */
function lengthNarrow(
  code: 'minLength' | 'maxLength' | 'exactLength',
  length: number | undefined,
  message: string | undefined,
) {
  const count = 'globalThis.Array.from(data).length'
  const operator = code === 'minLength' ? '>=' : code === 'maxLength' ? '<=' : '==='
  const failure =
    message === undefined
      ? `ctx.reject({ code: ${JSON.stringify(code)}, rule: ${length}, actual: globalThis.String(${count}) })`
      : `ctx.mustBe(${JSON.stringify(message)})`
  return `.narrow((data, ctx) => ${count} ${operator} ${length} || ${failure})`
}

/** `expr` validated against `definition` after its morphs: `.to()` for a definition, `.pipe()` for a type. */
function validateWith(expr: string, definition: string) {
  return isArktypeDefinition(definition)
    ? `${expr}.to(${definition})`
    : `${expr}.pipe(${definition})`
}

/**
 * The ArkType definition of a string node. A transform — `x-trim`, `format: trim` and
 * their siblings — is a morph keyword the format and the checks follow, so the value is
 * normalised before it is checked. `minLength` / `maxLength` count code points, as JSON
 * Schema does, so a narrow counts them (see {@link lengthNarrow}) in place of the `string >= n` DSL. A `format: binary` string is a `File` and takes none of these.
 */
export function string(schema: JSONSchema, inScope = false) {
  const errorMessage = nonEmptyMessage(schema['x-error-message']) ?? schema['x-required-message']
  const describe = errorMessage ? `.describe(${JSON.stringify(errorMessage)})` : ''
  const formatName = schema.format?.toLowerCase()
  // A `binary` string is a file, not text. Its length bounds, `pattern`, transforms and
  // `x-startsWith` and its siblings are left out: they would spread, match or trim a `File`,
  // which neither type-checks nor runs (#200).
  if (formatName === 'binary') {
    const file = formatDefinition(schema, formatName, inScope)
    return errorMessage ? `type(${file})${describe}` : file
  }
  // An empty message is none, and a length bound falls back to `x-error-message` alone:
  // the required message is not why a length fails (#344).
  const minLengthMessage = nonEmptyMessage(schema['x-minLength-message'])
  const maxLengthMessage = nonEmptyMessage(schema['x-maxLength-message'])
  const lengthMessage = minLengthMessage ?? maxLengthMessage
  const boundMessage = nonEmptyMessage(schema['x-error-message'])
  const patternMessage = schema['x-pattern-message']

  const transformFormat = formatName === undefined ? undefined : TRANSFORM_KEYWORD[formatName]
  const transforms = [
    schema['x-trim'] === true || transformFormat === 'string.trim' ? 'string.trim' : undefined,
    schema['x-toLowerCase'] === true || transformFormat === 'string.lower'
      ? 'string.lower'
      : undefined,
    schema['x-toUpperCase'] === true || transformFormat === 'string.upper'
      ? 'string.upper'
      : undefined,
    typeof schema['x-normalize'] === 'string'
      ? `string.normalize.${schema['x-normalize']}`
      : undefined,
  ].filter((transform) => transform !== undefined)
  const format = formatDefinition(
    schema,
    transformFormat === undefined ? formatName : undefined,
    inScope,
  )
  const hasMorph = transforms.length > 0
  // After a morph the checks apply to its output, so a pattern is validated with `.to()`
  // rather than intersected into the input.
  const constrain = (expr: string, pattern: string) =>
    hasMorph ? `${expr}.to(${pattern})` : `${expr}.and(${pattern})`

  const narrows: string[] = []
  if (schema.pattern && patternMessage) {
    narrows.push(
      `.narrow((data, ctx) => ${regexConstructor(schema.pattern)}.test(data) || ctx.mustBe(${JSON.stringify(patternMessage)}))`,
    )
  }
  if (hasFixedLength(schema)) {
    narrows.push(lengthNarrow('exactLength', schema.minLength, lengthMessage ?? boundMessage))
  } else {
    if (schema.minLength !== undefined) {
      narrows.push(lengthNarrow('minLength', schema.minLength, minLengthMessage ?? boundMessage))
    }
    if (schema.maxLength !== undefined) {
      narrows.push(lengthNarrow('maxLength', schema.maxLength, maxLengthMessage ?? boundMessage))
    }
  }
  if (typeof schema['x-startsWith'] === 'string') {
    const prefix = schema['x-startsWith']
    narrows.push(
      `.narrow((data: string, ctx) => data.startsWith(${JSON.stringify(prefix)}) || ctx.mustBe(${JSON.stringify(`a string starting with ${JSON.stringify(prefix)}`)}))`,
    )
  }
  if (typeof schema['x-endsWith'] === 'string') {
    const suffix = schema['x-endsWith']
    narrows.push(
      `.narrow((data: string, ctx) => data.endsWith(${JSON.stringify(suffix)}) || ctx.mustBe(${JSON.stringify(`a string ending with ${JSON.stringify(suffix)}`)}))`,
    )
  }
  if (typeof schema['x-includes'] === 'string') {
    const sub = schema['x-includes']
    narrows.push(
      `.narrow((data: string, ctx) => data.includes(${JSON.stringify(sub)}) || ctx.mustBe(${JSON.stringify(`a string including ${JSON.stringify(sub)}`)}))`,
    )
  }

  // The morphs first, then the format they feed, then the pattern and the narrows.
  const morphed = transforms.reduce<string | undefined>(
    (acc, transform) => (acc === undefined ? `type("${transform}")` : `${acc}.to("${transform}")`),
    undefined,
  )
  const based =
    morphed === undefined ? format : format === '"string"' ? morphed : validateWith(morphed, format)
  const patterned =
    schema.pattern && !patternMessage
      ? constrain(
          isArktypeDefinition(based) ? `type(${based})` : based,
          regexLiteral(schema.pattern),
        )
      : based
  if (narrows.length === 0 && !errorMessage) return patterned
  const runtime = isArktypeDefinition(patterned) ? `type(${patterned})` : patterned
  return `${runtime}${narrows.join('')}${describe}`
}
