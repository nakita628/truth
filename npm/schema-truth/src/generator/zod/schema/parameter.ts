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
  if (!isJsonParameter(options)) {
    return parameterReaders(schema, options, 'val', `(val,ctx)=>${read}`).reduceRight(
      (acc, step) => `z.preprocess(${step},${acc})`,
      inner,
    )
  }
  // A parameter read as JSON takes the value of its schema: the argument of the outermost
  // reader is typed as the input of `inner`, which an arrow called on it names. A
  // `z.preprocess` takes `unknown` otherwise, and a contract client could not type the
  // parameter (#873).
  const isEmptyValue = options?.allowEmptyValue === true
  const input = `z.input<typeof s>${isEmptyValue ? "|''" : ''}`
  const jsonReader = `(val${isEmptyValue ? '' : `:${input}`},ctx)=>${read}`
  const readers = parameterReaders(
    schema,
    options,
    'val',
    jsonReader,
    isEmptyValue ? input : undefined,
  )
  const body = readers.reduceRight((acc, step) => `z.preprocess(${step},${acc})`, 's')
  return `((s)=>${body})(${inner})`
}
