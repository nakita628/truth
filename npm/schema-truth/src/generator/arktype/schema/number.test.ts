import { describe, expect, it } from 'vite-plus/test'

import { fractionalMultipleOfTest } from '../../../helper/index.js'
import type { JSONSchema } from '../../../parser/index.js'
import { number } from './number.js'

describe('arktype number', () => {
  it.concurrent.each<[JSONSchema, string]>([
    [{ type: 'number' }, '"number"'],
    [{ type: 'number', minimum: 0 }, '"number >= 0"'],
    [{ type: 'number', maximum: 100 }, '"number <= 100"'],
    [{ type: 'number', minimum: 0, maximum: 100 }, '"number >= 0 & number <= 100"'],
    [{ type: 'number', exclusiveMinimum: 0 }, '"number > 0"'],
    [{ type: 'number', exclusiveMaximum: 100 }, '"number < 100"'],
    [
      { type: 'number', multipleOf: 0.5 },
      'type("number").narrow((data, ctx) => ((q) => globalThis.Math.abs(q - globalThis.Math.round(q)) < 4 * globalThis.Number.EPSILON * globalThis.Math.max(globalThis.Math.abs(q), 1))(data / 0.5) || ctx.reject({ code: "divisor", rule: 0.5 }))',
    ],
  ])('number(%o) → %s', (input, expected) => {
    expect(number(input)).toBe(expected)
  })

  describe('x-error-message', () => {
    it.concurrent.each<[JSONSchema, string]>([
      [
        { type: 'number', 'x-error-message': 'Must be a number' },
        'type("number").describe("Must be a number")',
      ],
      [
        {
          type: 'number',
          minimum: 0,
          maximum: 100,
          'x-error-message': 'Must be 0-100',
        },
        'type("number >= 0 & number <= 100").describe("Must be 0-100")',
      ],
      [
        {
          type: 'number',
          multipleOf: 5,
          'x-error-message': 'Multiple of 5',
        },
        'type("number % 5").describe("Multiple of 5")',
      ],
      [
        {
          type: 'number',
          exclusiveMinimum: 0,
          'x-error-message': 'Must be positive',
        },
        'type("number > 0").describe("Must be positive")',
      ],
    ])('number(%o) → %s', (input, expected) => {
      expect(number(input)).toBe(expected)
    })
  })
})

describe('arktype number per-keyword message', () => {
  it.concurrent.each<[JSONSchema, string]>([
    [
      { type: 'number', minimum: 0, 'x-minimum-message': 'min!' },
      'type("number").narrow((data, ctx) => data >= 0 || ctx.mustBe("min!"))',
    ],
    [
      { type: 'number', maximum: 100, 'x-maximum-message': 'max!' },
      'type("number").narrow((data, ctx) => data <= 100 || ctx.mustBe("max!"))',
    ],
    [
      { type: 'number', exclusiveMinimum: 5, 'x-exclusiveMinimum-message': 'gt!' },
      'type("number").narrow((data, ctx) => data > 5 || ctx.mustBe("gt!"))',
    ],
    [
      { type: 'number', exclusiveMaximum: 5, 'x-exclusiveMaximum-message': 'lt!' },
      'type("number").narrow((data, ctx) => data < 5 || ctx.mustBe("lt!"))',
    ],
    [
      {
        type: 'number',
        minimum: 0,
        exclusiveMinimum: true,
        'x-exclusiveMinimum-message': 'gt0!',
      },
      'type("number").narrow((data, ctx) => data > 0 || ctx.mustBe("gt0!"))',
    ],
    [
      {
        type: 'number',
        maximum: 9,
        exclusiveMaximum: true,
        'x-exclusiveMaximum-message': 'lt9!',
      },
      'type("number").narrow((data, ctx) => data < 9 || ctx.mustBe("lt9!"))',
    ],
    [
      { type: 'number', multipleOf: 2, 'x-multipleOf-message': 'even!' },
      'type("number").narrow((data, ctx) => data % 2 === 0 || ctx.mustBe("even!"))',
    ],
    [
      { type: 'number', minimum: 0, maximum: 9, 'x-minimum-message': 'only-min' },
      'type("number").narrow((data, ctx) => data >= 0 || ctx.mustBe("only-min")).narrow((data, ctx) => data <= 9 || ctx.reject({ code: "max", rule: 9 }))',
    ],
    [
      { type: 'number', minimum: 0, 'x-minimum-message': 'min!', 'x-error-message': 'E' },
      'type("number").narrow((data, ctx) => data >= 0 || ctx.mustBe("min!")).describe("E")',
    ],
    [
      {
        type: 'number',
        minimum: 0,
        maximum: 9,
        'x-maximum-message': 'only-max',
        'x-error-message': 'E',
      },
      'type("number").narrow((data, ctx) => data >= 0 || ctx.mustBe("E")).narrow((data, ctx) => data <= 9 || ctx.mustBe("only-max")).describe("E")',
    ],
  ])('number(%o) → %s', (input, expected) => {
    expect(number(input)).toBe(expected)
  })
})

describe('arktype number keeps the stricter of an inclusive and a numeric exclusive bound', () => {
  it.concurrent.each<[JSONSchema, string]>([
    [{ type: 'number', minimum: 1, exclusiveMinimum: 5 }, '"number > 5"'],
    [{ type: 'number', minimum: 5, exclusiveMinimum: 1 }, '"number >= 5"'],
    [{ type: 'number', maximum: 10, exclusiveMaximum: 8 }, '"number < 8"'],
    [{ type: 'number', maximum: 8, exclusiveMaximum: 10 }, '"number <= 8"'],
  ])('number(%o) → %s', (input, expected) => {
    expect(number(input)).toBe(expected)
  })
})

describe('arktype number with a fractional multipleOf (#294)', () => {
  it('holds the step with a float-tolerant narrow, not the integer-only %', () => {
    const out = number({ type: 'number', multipleOf: 0.1 })
    expect(out).toBe(
      'type("number").narrow((data, ctx) => ((q) => globalThis.Math.abs(q - globalThis.Math.round(q)) < 4 * globalThis.Number.EPSILON * globalThis.Math.max(globalThis.Math.abs(q), 1))(data / 0.1) || ctx.reject({ code: "divisor", rule: 0.1 }))',
    )
  })

  it('uses the float-tolerant test under a keyword message too', () => {
    const out = number({ type: 'number', multipleOf: 0.1, 'x-multipleOf-message': 'm' })
    expect(out).toBe(
      `type("number").narrow((data, ctx) => ${fractionalMultipleOfTest('data', 0.1)} || ctx.mustBe("m"))`,
    )
  })

  it('reports the node message for a fractional step (#325 review)', () => {
    const out = number({ type: 'number', multipleOf: 0.1, 'x-error-message': 'Invalid step' })
    expect(out).toBe(
      'type("number").narrow((data, ctx) => ((q) => globalThis.Math.abs(q - globalThis.Math.round(q)) < 4 * globalThis.Number.EPSILON * globalThis.Math.max(globalThis.Math.abs(q), 1))(data / 0.1) || ctx.mustBe("Invalid step")).describe("Invalid step")',
    )
  })

  it('does not report the required message for a fractional step (#325 review)', () => {
    const out = number({ type: 'number', multipleOf: 0.1, 'x-required-message': 'required' })
    expect(out).toBe(
      'type("number").narrow((data, ctx) => ((q) => globalThis.Math.abs(q - globalThis.Math.round(q)) < 4 * globalThis.Number.EPSILON * globalThis.Math.max(globalThis.Math.abs(q), 1))(data / 0.1) || ctx.reject({ code: "divisor", rule: 0.1 })).describe("required")',
    )
  })

  it('keeps % for an integer step', () => {
    expect(number({ type: 'number', multipleOf: 2 })).toBe('"number % 2"')
  })
})

describe('default narrow messages read once with ctx.mustBe (#326)', () => {
  it('names only the requirement', () => {
    const out = number({ type: 'number', minimum: 1, multipleOf: 2, 'x-minimum-message': 'min' })
    expect(out).toBe(
      'type("number").narrow((data, ctx) => data >= 1 || ctx.mustBe("min")).narrow((data, ctx) => data % 2 === 0 || ctx.reject({ code: "divisor", rule: 2 }))',
    )
  })
})

describe('numeric narrow fallbacks (#341)', () => {
  it('treats an empty per-keyword message as none', () => {
    const out = number({
      type: 'number',
      minimum: 0,
      maximum: 9,
      'x-minimum-message': '',
      'x-maximum-message': 'max',
    })
    expect(out).toBe(
      'type("number").narrow((data, ctx) => data >= 0 || ctx.reject({ code: "min", rule: 0 })).narrow((data, ctx) => data <= 9 || ctx.mustBe("max"))',
    )
  })

  it('does not report the required message for a bound', () => {
    const out = number({
      type: 'number',
      minimum: 0,
      maximum: 9,
      'x-minimum-message': 'm',
      'x-required-message': 'age is required',
    })
    expect(out).toBe(
      'type("number").narrow((data, ctx) => data >= 0 || ctx.mustBe("m")).narrow((data, ctx) => data <= 9 || ctx.reject({ code: "max", rule: 9 })).describe("age is required")',
    )
  })
})
