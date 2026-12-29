import { isJsonParameter, jsonTextBody, parameterReaders } from '../../../helper/parameter.js'
import type { EmitOptions } from '../../../options/index.js'
import type { JSONSchema } from '../../../parser/index.js'

export {
  hasParameterSerialization,
  withoutParameterSerialization,
} from '../../../helper/parameter.js'

/**
 * Wraps the root expression of a parameter's schema in what reads the parameter's
 * serialization: `allowEmptyValue`, a JSON `content`, or its `style` / `explode`.
 *
 * @see https://spec.openapis.org/oas/v3.2.0.html#style-examples
 */
export function parameter(schema: JSONSchema, inner: string, options: EmitOptions | undefined) {
  const read = jsonTextBody(
    'val',
    "ctx.addIssue({code:'custom',message:'Invalid JSON',input:val});return z.NEVER",
  )
  // A parameter read as JSON takes the value of its schema: the argument of the outermost
  // reader is typed as the input of `inner`, which an arrow called on it names. A
  // `z.preprocess` takes `unknown` otherwise, and a contract client could not type the
  // parameter (#873). One that reads a `const` of the cycle being declared, a getter of the
  // root or the root itself, keeps the untyped readers: its input type would name the type of
  // the `const` TypeScript is still inferring, which it reads as circular (TS7022).
  const cyclic = options?.cyclicRefs
  const readsCycle =
    cyclic !== undefined && (inner.match(/[\w$]+/gu) ?? []).some((token) => cyclic.has(token))
  if (!isJsonParameter(options) || readsCycle) {
    return parameterReaders(schema, options, 'val', `(val,ctx)=>${read}`).reduceRight(
      (acc, step) => `z.preprocess(${step},${acc})`,
      inner,
    )
  }
  const input = 'z.input<typeof s>'
  const isEmptyValue = options?.allowEmptyValue === true
  const jsonReader = `(val${isEmptyValue ? '' : `:${input}`},ctx)=>${read}`
  const readers = parameterReaders(
    schema,
    options,
    'val',
    jsonReader,
    isEmptyValue ? { input } : undefined,
  )
  const body = readers.reduceRight((acc, step) => `z.preprocess(${step},${acc})`, 's')
  return `((s)=>${body})(${inner})`
}
