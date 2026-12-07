import { describe, expect, it } from 'vite-plus/test'

import { STRINGBOOL_PATTERN } from '../constants/index.js'
import { mixedWireRead, mixedWireTexts, stringboolPatternText } from './wire.js'

describe('stringboolPatternText', () => {
  it('folds a source made only of literal words, digits and plain groups', () => {
    // The fold rewrites every lowercase letter, so an escape (`\s`) or a class (`[a-z]`)
    // in STRINGBOOL_PATTERN would break it; this guard fails before that can ship.
    expect(STRINGBOOL_PATTERN.source).toMatch(/^\^\(\?:[a-z0-9|]+\)\$$/)
    expect(STRINGBOOL_PATTERN.flags).toBe('i')
  })

  it.each([
    'true',
    'TRUE',
    'tRuE',
    '1',
    'Yes',
    'on',
    'Y',
    'ENABLED',
    'false',
    'False',
    '0',
    'nO',
    'OFF',
    'n',
    'Disabled',
    '',
    'maybe',
    'true1',
    ' true',
    'yes\n',
  ])('matches %j exactly when the case-insensitive pattern does', (text) => {
    expect(new RegExp(stringboolPatternText()).test(text)).toBe(STRINGBOOL_PATTERN.test(text))
  })
})

describe('mixedWireTexts (#217)', () => {
  it.each<[readonly unknown[], ReturnType<typeof mixedWireTexts>]>([
    [
      ['none', 1, 2, 'latest'],
      [
        ['1', 1],
        ['2', 2],
      ],
    ],
    [['a', true], [['true', true]]],
    // A text a string member spells is that string.
    [['1', 1, 2], [['2', 2]]],
    [[1, 2], undefined],
    [['a', 'b'], undefined],
    [
      [0, 1, true],
      [
        ['0', 0],
        ['1', 1],
        ['true', true],
      ],
    ],
    [['a', { b: 1 }], undefined],
    [['a', Number.NaN], undefined],
  ])('%j → %j', (values, expected) => {
    expect(mixedWireTexts(values)).toStrictEqual(expected)
  })
})

describe('mixedWireRead (#217)', () => {
  it('reads each text as its member, else the value itself', () => {
    expect(
      mixedWireRead(
        [
          ['1', 1],
          ['true', true],
        ],
        'v',
      ),
    ).toBe('v==="1"?1:v==="true"?true:v')
  })
})
