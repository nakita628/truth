import { describe, expect, it } from 'vite-plus/test'

import { makeAdapter } from '../../adapter/index.js'
import type { ComponentAdapter } from '../../adapter/index.js'
import type { Components } from '../../openapi/index.js'
import { makeMediaTypesCode, makeMediaTypesDeclarations } from './media-types.js'

const zod = makeAdapter('zod')

const oneString = {
  mediaTypes: { Json: { schema: { type: 'string' } } },
} as unknown as Components

describe('makeMediaTypesCode', () => {
  it('emits a zod media type schema', () => {
    expect(makeMediaTypesCode(oneString, zod)).toBe(
      "import * as z from 'zod'\n\nexport const JsonMediaTypeSchema=z.string()\n",
    )
  })

  it('appends a type alias when exportTypes is true', () => {
    expect(makeMediaTypesCode(oneString, zod, true)).toBe(
      "import * as z from 'zod'\n\nexport const JsonMediaTypeSchema=z.string()\n\nexport type JsonMediaType=z.infer<typeof JsonMediaTypeSchema>\n",
    )
  })

  it('skips a $ref entry', () => {
    const components = {
      mediaTypes: { Shared: { $ref: '#/components/mediaTypes/Json' } },
    } as unknown as Components
    expect(makeMediaTypesCode(components, zod)).toBe('')
  })

  it('returns an empty string when mediaTypes is missing', () => {
    expect(makeMediaTypesCode({}, zod)).toBe('')
  })

  it('returns an empty string when mediaTypes is empty', () => {
    expect(makeMediaTypesCode({ mediaTypes: {} }, zod)).toBe('')
  })
})

describe('makeMediaTypesDeclarations', () => {
  it('returns the body without an import line', () => {
    expect(makeMediaTypesDeclarations(oneString, zod)).toStrictEqual([
      {
        name: 'Json',
        varName: 'JsonMediaTypeSchema',
        fileName: 'json',
        code: 'export const JsonMediaTypeSchema=z.string()',
      },
    ])
    expect(makeMediaTypesDeclarations(oneString, zod)[0]?.code.includes('import ')).toBe(false)
  })

  it('returns nothing when the kind is missing or only a $ref', () => {
    expect(makeMediaTypesDeclarations({}, zod)).toStrictEqual([])
    expect(
      makeMediaTypesDeclarations(
        { mediaTypes: { Shared: { $ref: '#/components/mediaTypes/Json' } } } as never,
        zod,
      ),
    ).toStrictEqual([])
  })
})

// An inline discriminator over members that hold their own values (#109).
const filterSchemas = {
  ComparisonFilter: {
    type: 'object',
    properties: { type: { type: 'string', enum: ['eq', 'ne'] }, key: { type: 'string' } },
    required: ['type', 'key'],
  },
  CompoundFilter: {
    type: 'object',
    properties: { type: { type: 'string', enum: ['and', 'or'] } },
    required: ['type'],
  },
}
const filter = {
  oneOf: [
    { $ref: '#/components/schemas/ComparisonFilter' },
    { $ref: '#/components/schemas/CompoundFilter' },
  ],
  discriminator: { propertyName: 'type' },
}
describe("an inline discriminator takes its members' own values (#109)", () => {
  it('pins them from components.schemas', () => {
    const components = {
      schemas: filterSchemas,
      mediaTypes: { Filter: { schema: filter } },
    } as unknown as Components
    const code = makeMediaTypesCode(components, zod)
    expect(code).toBe(`import * as z from 'zod'

export const FilterMediaTypeSchema=z.xor([z.intersection(ComparisonFilterSchema,z.object({type:z.enum(["eq","ne"])})),z.intersection(CompoundFilterSchema,z.object({type:z.enum(["and","or"])}))])
`)
  })
})

// #408: the comment lines schema-truth writes for a declaration reach a media type's too.
describe('a media type declaration carries the comments schema-truth wrote for it', () => {
  it('writes the comment above the declaration', () => {
    const adapter: ComponentAdapter = {
      ...makeAdapter('typebox'),
      toExpressionParts: () => ({ expression: 'Type.Any()', comments: ['// a note'] }),
    }
    const components = {
      mediaTypes: { Odd: { schema: { not: { type: 'string' } } } },
    } as unknown as Components
    expect(makeMediaTypesCode(components, adapter)).toBe(`import { Type } from 'typebox'

// a note
export const OddMediaTypeSchema=Type.Any()
`)
  })
})

describe('two keys that read as one identifier (#582)', () => {
  it('declares each under a name of its own', () => {
    const components = {
      mediaTypes: { json: { schema: { type: 'string' } }, Json: { schema: { type: 'boolean' } } },
    } as unknown as Components
    expect(makeMediaTypesCode(components, zod)).toBe(
      "import * as z from 'zod'\n\nexport const JsonMediaTypeSchema=z.string();export const Json2MediaTypeSchema=z.boolean()\n",
    )
  })
})

describe('a media type whose schema carries definitions', () => {
  it('writes the schema alone', () => {
    const components = {
      mediaTypes: {
        Flag: { schema: { type: 'string', $defs: { A: {} }, definitions: { B: {} } } },
      },
    } as unknown as Components
    expect(makeMediaTypesCode(components, zod)).toBe(`import * as z from 'zod'

export const FlagMediaTypeSchema=z.string()
`)
  })
})

// The media type `Json` and the schema `JsonMediaType` both declared `JsonMediaTypeSchema` (#856).
describe('a media type whose constant a schema has (#856)', () => {
  it('numbers the media type', () => {
    const components = {
      schemas: { JsonMediaType: { type: 'boolean' } },
      mediaTypes: { Json: { schema: { type: 'object' } } },
    } as unknown as Components
    expect(
      makeMediaTypesDeclarations(components, makeAdapter('zod'), { exportTypes: true }).map(
        ({ varName }) => varName,
      ),
    ).toStrictEqual(['Json2MediaTypeSchema'])
  })
})
