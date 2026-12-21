import { isArrowExpression } from '../guard/index.js'
import { effectMessage } from '../utils/index.js'

/**
 * A message as the expression an emitted check evaluates for each issue: an arrow source
 * is applied to the issue, a sentence becomes a string literal.
 *
 * @example
 * ```ts
 * issueMessageExpression('Invalid')                  // '"Invalid"'
 * issueMessageExpression('(issue) => issue.path[0]') // '((issue) => issue.path[0])(issue)'
 * ```
 */
export function issueMessageExpression(message: string) {
  return isArrowExpression(message) ? `(${message})(issue)` : JSON.stringify(message)
}

/**
 * Format an error message argument using the Zod v4 unified `error` parameter.
 *
 * @example
 * ```ts
 * zodError('Name must be 3-20 characters') // '{error:"Name must be 3-20 characters"}'
 * zodError('(val) => `Expected ${val}`')   // '{error:(val) => `Expected ${val}`}'
 * ```
 */
export function zodError(message: string) {
  return isArrowExpression(message) ? `{error:${message}}` : `{error:${JSON.stringify(message)}}`
}

/** `zodError(message)` as a trailing argument, or nothing when there is no message. */
export function zodErrorPart(message: string | undefined) {
  return message ? `,${zodError(message)}` : ''
}

/**
 * Build the base `{error:...}` argument for a Zod v4 schema constructor when
 * `x-error-message` (type / generic) and/or `x-required-message`
 * (`issue.input === undefined`) are present.
 */
export function zodBaseError(typeMessage: string | undefined, requiredMessage: string | undefined) {
  if (typeMessage === undefined && requiredMessage === undefined) return ''
  if (requiredMessage === undefined && typeMessage !== undefined) return zodError(typeMessage)
  if (requiredMessage !== undefined && typeMessage === undefined) {
    return `{error:(issue)=>issue.input===undefined?${JSON.stringify(requiredMessage)}:undefined}`
  }
  return `{error:(issue)=>issue.input===undefined?${JSON.stringify(requiredMessage)}:${JSON.stringify(typeMessage)}}`
}

/**
 * Format an error message argument for Valibot.
 *
 * @example
 * ```ts
 * valibotError('Must be valid')          // '"Must be valid"'
 * valibotError('(issue) => issue.input') // '(issue) => issue.input'
 * ```
 */
export function valibotError(message: string) {
  return isArrowExpression(message) ? message : JSON.stringify(message)
}

/** `valibotError(message)` as a trailing argument, or nothing when there is no message. */
export function valibotErrorPart(message: string | undefined) {
  return message ? `,${valibotError(message)}` : ''
}

/**
 * Format an error message annotation for Effect Schema.
 *
 * Effect Schema v4 types the `message` annotation as a plain `string` (v3 took
 * a `() => string` thunk), so an arrow-expression message has no place to go
 * and is emitted as its source text — see {@link effectMessage}.
 *
 * @example
 * ```ts
 * effectError('Required') // '{message:"Required"}'
 * ```
 */
export function effectError(message: string) {
  return `{message:${effectMessage(message)}}`
}

/** `effectError(message)` as a trailing argument, or nothing when there is no message. */
export function effectErrorPart(message: string | undefined) {
  return message ? `,${effectError(message)}` : ''
}
