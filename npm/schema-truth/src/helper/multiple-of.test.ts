import { describe, expect, it } from 'vite-plus/test'

import {
  fractionalMultipleOfTest,
  isBinaryExactStep,
  isFractionalStep,
  isMultipleOf,
} from './multiple-of.js'

describe('isFractionalStep (#294)', () => {
  it.each([
    [0.1, true],
    [0.5, true],
    [-0.25, true],
    [2, false],
    [0, false],
    [Number.POSITIVE_INFINITY, false],
    ['0.1', false],
    [undefined, false],
  ])('%j → %j', (value, expected) => {
    expect(isFractionalStep(value)).toBe(expected)
  })
})

describe('fractionalMultipleOfTest (#294)', () => {
  it('holds the quotient to a relative tolerance', () => {
    expect(fractionalMultipleOfTest('x', 0.1)).toBe(
      '((q) => globalThis.Math.abs(q - globalThis.Math.round(q)) < 4 * globalThis.Number.EPSILON * globalThis.Math.max(globalThis.Math.abs(q), 1))(x / 0.1)',
    )
  })
})

describe('isBinaryExactStep (#325 review)', () => {
  it.each([
    [0.5, true],
    [0.25, true],
    [-0.125, true],
    [0.1, false],
    [0.75, false],
    [0.3, false],
  ])('%j → %j', (value, expected) => {
    expect(isBinaryExactStep(value)).toBe(expected)
  })
})

describe('isMultipleOf (#864)', () => {
  it.each<[number, unknown, boolean]>([
    [4, 2, true],
    [3, 2, false],
    [-4, 2, true],
    [3, -2, false],
    [0.3, 0.1, true],
    [0.35, 0.1, false],
    [1.5, 0.5, true],
    [3, 0, true],
    [3, '2', true],
    [3, Number.POSITIVE_INFINITY, true],
  ])('%j against %j → %j', (value, multipleOf, expected) => {
    expect(isMultipleOf(value, multipleOf)).toBe(expected)
  })
})
