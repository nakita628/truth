/**
 * Whether `multipleOf` is a fractional step: a finite number that is not an integer. Its
 * multiples are not exact in floating point (`0.3 % 0.1` is not `0`), so a plain remainder
 * test rejects them (#294).
 */
export function isFractionalStep(multipleOf: unknown): multipleOf is number {
  return (
    typeof multipleOf === 'number' && Number.isFinite(multipleOf) && !Number.isInteger(multipleOf)
  )
}

/**
 * The test that the number `param` is a multiple of the fractional step `multipleOf`: the
 * quotient is held to a relative tolerance of 4 ULP, as Zod's `multipleOf` reads it, so
 * `0.3` is a multiple of `0.1` (#294).
 */
export function fractionalMultipleOfTest(param: string, multipleOf: number) {
  return `((q) => globalThis.Math.abs(q - globalThis.Math.round(q)) < 4 * globalThis.Number.EPSILON * globalThis.Math.max(globalThis.Math.abs(q), 1))(${param} / ${multipleOf})`
}

/**
 * Whether the remainder against `multipleOf` is exact for its decimal multiples: a step
 * whose reciprocal is an integer power of two (`0.5`, `0.25`), which binary holds exactly,
 * so `1.5 % 0.5` is `0`. Such a step keeps the target's own `multipleOf` (#294).
 */
export function isBinaryExactStep(multipleOf: number) {
  const reciprocal = 1 / multipleOf
  return Number.isInteger(reciprocal) && Number.isInteger(Math.log2(Math.abs(reciprocal)))
}

/**
 * Whether the number `value` is a multiple of `multipleOf`, as the emitted check reads it:
 * an exact remainder for an integer step, and the relative tolerance of
 * `fractionalMultipleOfTest` for a fractional one. A `multipleOf` that is not a positive
 * finite number (`0`, a string) holds every value (#864).
 */
export function isMultipleOf(value: number, multipleOf: unknown) {
  if (typeof multipleOf !== 'number' || !Number.isFinite(multipleOf) || multipleOf === 0) {
    return true
  }
  const step = Math.abs(multipleOf)
  if (Number.isInteger(step)) return value % step === 0
  const quotient = value / step
  return (
    Math.abs(quotient - Math.round(quotient)) < 4 * Number.EPSILON * Math.max(Math.abs(quotient), 1)
  )
}
