import { describe, expect, it } from 'vite-plus/test'

import { wrapReferences } from './identifiers.js'

const wrap = (name: string) => `z.lazy(() => ${name})`

describe('wrapReferences', () => {
  it('wraps identifiers that are in the set', () => {
    expect(
      wrapReferences('z.object({b:BSchema.exactOptional()})', new Set(['BSchema']), wrap),
    ).toBe('z.object({b:z.lazy(() => BSchema).exactOptional()})')
  })

  it('leaves identifiers that are not in the set', () => {
    expect(
      wrapReferences('z.object({tag:TagSchema.exactOptional()})', new Set(['BSchema']), wrap),
    ).toBe('z.object({tag:TagSchema.exactOptional()})')
  })

  it('does not wrap identifier-shaped text inside a string', () => {
    expect(wrapReferences("Type.Ref('NodeSchema')", new Set(['NodeSchema']), wrap)).toBe(
      "Type.Ref('NodeSchema')",
    )
  })

  it('returns the expression unchanged when the set is empty', () => {
    expect(wrapReferences('NodeSchema', new Set(), wrap)).toBe('NodeSchema')
  })

  // #646: a pattern, a comment, a property name and an object key are not references.
  it.each([
    [
      'a quote in a regular expression before a reference',
      "z.object({name:z.string().regex(/^[A-Za-z' -]+$/),child:NodeSchema})",
      "z.object({name:z.string().regex(/^[A-Za-z' -]+$/),child:z.lazy(() => NodeSchema)})",
    ],
    [
      'a name in a regular expression',
      'z.string().regex(/^NodeSchema-[0-9]+$/u)',
      'z.string().regex(/^NodeSchema-[0-9]+$/u)',
    ],
    [
      'a slash in a character class and an escaped slash',
      String.raw`{a:z.string().regex(/^[/'"]NodeSchema\/$/),b:NodeSchema}`,
      String.raw`{a:z.string().regex(/^[/'"]NodeSchema\/$/),b:z.lazy(() => NodeSchema)}`,
    ],
    [
      'a regular expression after a keyword and after an arrow',
      "(val)=>{return /NodeSchema'/.test(val)},(val)=>/NodeSchema'/u.test(val)&&NodeSchema",
      "(val)=>{return /NodeSchema'/.test(val)},(val)=>/NodeSchema'/u.test(val)&&z.lazy(() => NodeSchema)",
    ],
    [
      'a division after a name and after a closing parenthesis',
      'size/NodeSchema/2+(size)/NodeSchema/2',
      'size/z.lazy(() => NodeSchema)/2+(size)/z.lazy(() => NodeSchema)/2',
    ],
    [
      'a comment',
      "/* NodeSchema's */NodeSchema,// it's NodeSchema\nNodeSchema",
      "/* NodeSchema's */z.lazy(() => NodeSchema),// it's NodeSchema\nz.lazy(() => NodeSchema)",
    ],
    [
      'an object key',
      '{NodeSchema:NodeSchema,a:1, NodeSchema :NodeSchema}',
      '{NodeSchema:z.lazy(() => NodeSchema),a:1, NodeSchema :z.lazy(() => NodeSchema)}',
    ],
    [
      'a key whose name starts with a letter outside ASCII',
      '{ÄNodeSchema:NodeSchema,𝒜NodeSchema:NodeSchema}',
      '{ÄNodeSchema:z.lazy(() => NodeSchema),𝒜NodeSchema:z.lazy(() => NodeSchema)}',
    ],
    [
      'a property name after a dot',
      'types.NodeSchema,types?.NodeSchema',
      'types.NodeSchema,types?.NodeSchema',
    ],
  ])('leaves %s alone', (_, source, expected) => {
    expect(wrapReferences(source, new Set(['NodeSchema']), wrap)).toBe(expected)
  })

  it.each([
    [
      'a value in a conditional expression',
      '{a:x?NodeSchema:y}',
      '{a:x?z.lazy(() => NodeSchema):y}',
    ],
    ['a spread', 'f(...NodeSchema)', 'f(...z.lazy(() => NodeSchema))'],
  ])('wraps %s', (_, source, expected) => {
    expect(wrapReferences(source, new Set(['NodeSchema']), wrap)).toBe(expected)
  })
})
