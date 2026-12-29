import { describe, expect, it } from 'vite-plus/test'

import { jsonTextBody } from './parameter.js'

describe('jsonTextBody (#872)', () => {
  it('runs the invalid statement for text that is not JSON', () => {
    expect(jsonTextBody('val', 'return z.NEVER')).toBe(
      "{if(typeof val!=='string')return val;try{return globalThis.JSON.parse(val)}catch{return z.NEVER}}",
    )
  })

  it('wraps each value the reader returns', () => {
    expect(jsonTextBody('input', 'return f', (value) => `ok(${value})`)).toBe(
      "{if(typeof input!=='string')return ok(input);try{return ok(globalThis.JSON.parse(input))}catch{return f}}",
    )
  })
})
