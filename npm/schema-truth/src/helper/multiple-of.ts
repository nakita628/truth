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
  return `((q) => Math.abs(q - Math.round(q)) < 4 * Number.EPSILON * Math.max(Math.abs(q), 1))(${param} / ${multipleOf})`
}
