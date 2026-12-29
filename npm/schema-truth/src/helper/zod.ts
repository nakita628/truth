import { INTEGER_WIRE_PATTERN, NUMBER_WIRE_PATTERN } from '../constants/index.js'
import type { JSONSchema } from '../parser/index.js'
import { isTypelessMember } from './all-of.js'
import type { KeywordCheck } from './all-of.js'
import { regexSource } from './format.js'
import { issueMessageExpression } from './message.js'
import { regexLiteral } from './regex.js'

/**
 * Zod v4 issue codes, in the order `zod/v4/core/errors.d.ts` declares them. The
 * `x-allOf-message` wrapper matches each in turn and replaces its message.
 */
const ZOD_ISSUE_CODES = [
  'invalid_type',
  'too_big',
  'too_small',
  'invalid_format',
  'not_multiple_of',
  'unrecognized_keys',
  'invalid_union',
  'invalid_key',
  'invalid_element',
  'invalid_value',
  'custom',
] as const

/**
 * Re-push `issue` into `ctx` with `message`. Each issue code is narrowed first: the union of
 * parsed issues does not type-check as a raw issue, while each member does.
 */
export function forwardIssue(message: string) {
  return ZOD_ISSUE_CODES.map(
    (code, i) =>
      `${i === 0 ? '' : 'else '}if(issue.code==='${code}'){ctx.issues.push({...issue,input:issue.input,message:${message}})}`,
  ).join('')
}

/**
 * A message for the issues under the value (with a path); the root's own issues keep theirs.
 * `rest` is the message for the elements of a tuple from an index on (#754).
 */
export function nestedIssueMessageWrap(
  inner: string,
  msg: string | undefined,
  rest?: { readonly from: number; readonly message: string },
) {
  const nested =
    msg === undefined
      ? 'issue.message'
      : `issue.path.length>0?${issueMessageExpression(msg)}:issue.message`
  const msgExpr =
    rest === undefined
      ? nested
      : `globalThis.Number(issue.path[0])>=${rest.from}?${issueMessageExpression(rest.message)}:${nested}`
  return `(()=>{const Schema=${inner};return z.unknown().check((ctx)=>{const result=Schema.safeParse(ctx.value);if(!result.success){for(const issue of result.error.issues){${forwardIssue(msgExpr)}}}}).pipe(Schema)})()`
}

/**
 * What reads a 64-bit integer into a bigint ahead of the check. On the string wire the text
 * is coerced; in a JSON body the value is a safe-integer number, or the string of digits
 * that is the only lossless way to carry a larger one, and nothing else.
 */
export function zodInt64Input(isWire: boolean, baseErrorArg = '') {
  if (isWire) return `z.coerce.bigint(${baseErrorArg})`
  const errorPart = baseErrorArg ? `,${baseErrorArg}` : ''
  return String.raw`z.union([z.bigint(),z.number().int(),z.string().regex(/^-?\d+$/)]${errorPart}).transform((val)=>globalThis.BigInt(val))`
}

/**
 * Wire text that matches the integer or JSON number grammar, read with `Number` ahead of
 * `inner`; any other value reaches `inner` as it is and fails its type check.
 * `z.coerce.number()` uses `Number` on its own, which accepts `""`, `" "` and `"0x10"`.
 * A `z.preprocess` and not a `z.string()` pipe, because `z.toJSONSchema` documents a pipe
 * by its input and a preprocess by `inner`: the parameter stays the spec's number.
 */
export function zodWireNumber(kind: 'integer' | 'number', inner: string) {
  const pattern = regexSource(kind === 'integer' ? INTEGER_WIRE_PATTERN : NUMBER_WIRE_PATTERN)
  return `z.preprocess((val)=>typeof val==='string'&&${pattern}.test(val)?globalThis.Number(val):val,${inner})`
}

/** Two chained checks as one, or `undefined` when neither is there. */
export function joinChecks(first: string | undefined, second: string | undefined) {
  if (first === undefined) return second
  return second === undefined ? first : `${first}${second}`
}

/**
 * A check that reports Zod's own issue in place of the `custom` one of a `.refine()`, so the
 * failure reads as Zod words it, in the locale that is set (#753). `fields` is the issue but for
 * its input, and `predicate` tests `val`. As after a `.refine()`, the checks that follow still run.
 */
export function zodIssueCheck(predicate: string, fields: string) {
  return `.check((ctx)=>{const val=ctx.value;if(!(${predicate})){ctx.issues.push({${fields},input:val,continue:true})}})`
}

/** The check of one keyword of a keyword-only member, with the issue Zod reports for it (#753). */
export function zodKeywordCheck({ predicate, keyword, value }: KeywordCheck) {
  const issues = {
    minimum: `code:'too_small',origin:typeof val,minimum:${value},inclusive:true`,
    exclusiveMinimum: `code:'too_small',origin:typeof val,minimum:${value},inclusive:false`,
    maximum: `code:'too_big',origin:typeof val,maximum:${value},inclusive:true`,
    exclusiveMaximum: `code:'too_big',origin:typeof val,maximum:${value},inclusive:false`,
    multipleOf: `code:'not_multiple_of',origin:typeof val,divisor:${value}`,
    minLength: `code:'too_small',origin:'string',minimum:${value},inclusive:true`,
    maxLength: `code:'too_big',origin:'string',maximum:${value},inclusive:true`,
    pattern: `code:'invalid_format',origin:'string',format:'regex',pattern:${JSON.stringify(regexLiteral(String(value)))}`,
  } as const
  return zodIssueCheck(predicate, issues[keyword])
}

/** A check that reports the issues of `inner` for a value `guard` does not let through (#753). */
export function zodForwardCheck(guard: string, inner: string) {
  return `.check((ctx)=>{const val=ctx.value;if(${guard})return;const result=${inner}.safeParse(val);if(!result.success){for(const issue of result.error.issues){ctx.issues.push({...issue,input:ctx.value,continue:true})}}})`
}

/**
 * `code`, the member `member` of an intersection, typed as `z.ZodType<unknown>` where the member
 * says nothing of the value's type (`isTypelessMember`). TypeScript reads `T & any` as `any`, so
 * the intersection gave its type up for any keyword checked beside a combinator or a `$ref`;
 * `T & unknown` is `T` (#847). The check stays on `z.any()`, where the issues it forwards from an
 * inner schema type-check: each issue declares the type of its `input`, which `unknown` is not.
 */
export function zodIntersectionMember(code: string, member: JSONSchema | undefined) {
  return member !== undefined && isTypelessMember(member) ? `${code} as z.ZodType<unknown>` : code
}
