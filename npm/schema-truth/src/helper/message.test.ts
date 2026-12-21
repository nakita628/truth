import { describe, expect, it } from 'vite-plus/test'

import { effectError, valibotError, zodError } from './message.js'

describe('zodError', () => {
  it('should wrap string message in Zod v4 error format', () => {
    expect(zodError('Name is required')).toBe('{error:"Name is required"}')
  })

  it('should handle message with special characters', () => {
    expect(zodError('Must be 3-20 characters')).toBe('{error:"Must be 3-20 characters"}')
  })

  it('should handle arrow function expression as-is', () => {
    expect(zodError('(val) => `Expected ${val}`')).toBe('{error:(val) => `Expected ${val}`}')
  })

  it('should handle arrow function with spaces', () => {
    expect(zodError('  (val) => val.toString()')).toBe('{error:  (val) => val.toString()}')
  })

  it('should escape quotes in string messages', () => {
    expect(zodError('Must be "valid"')).toBe('{error:"Must be \\"valid\\""}')
  })
})

describe('valibotError', () => {
  it('should wrap plain string in JSON.stringify', () => {
    expect(valibotError('Must be valid')).toBe('"Must be valid"')
  })

  it('should pass through arrow function expression', () => {
    expect(valibotError('(issue) => issue.message')).toBe('(issue) => issue.message')
  })

  it('should detect arrow function with spaces', () => {
    expect(valibotError('  (val) => val.toString()')).toBe('  (val) => val.toString()')
  })
})

describe('effectError', () => {
  it('should wrap a plain string in a message annotation', () => {
    expect(effectError('Required field')).toBe('{message:"Required field"}')
  })

  it('should emit a string literal, since v4 types `message` as a string', () => {
    expect(effectError('(issue) => `Error: ${issue}`')).toBe(
      '{message:"(issue) => `Error: ${issue}`"}',
    )
  })

  it('should escape quotes and newlines', () => {
    expect(effectError('say "hi"\nnow')).toBe('{message:"say \\"hi\\"\\nnow"}')
  })
})
