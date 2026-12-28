import { describe, expect, it } from 'vite-plus/test'

import {
  directionSchema,
  isParamStyle,
  makeAdapter,
  makeMediaTypesCode,
  makeParametersDeclarations,
  makeResponsesCode,
  makeSchemaDeclarations,
  makeSchemaIdentifiers,
  makeSchemasCode,
  makeSecuritySchemesCode,
  parseOpenAPI,
  resolveRequestBody,
  schemaImportLine,
  toPascalCase,
  valueToCode,
} from './index.js'
import type { Components, Direction } from './index.js'

describe('public API barrel', () => {
  it('re-exports parseOpenAPI as a function', () => {
    expect(typeof parseOpenAPI).toBe('function')
  })

  it('re-exports a working adapter + component maker', () => {
    const components = {
      responses: {
        NotFound: {
          description: 'Not found',
          content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
        },
      },
    } as unknown as Components
    expect(makeResponsesCode(components, makeAdapter('zod'), false)).toBe(
      'export const NotFoundResponse={description:"Not found",content:{"application/json":{schema:ErrorSchema}}}',
    )
  })

  it('re-exports adapter-free makers', () => {
    const components = {
      securitySchemes: { Bearer: { type: 'http', scheme: 'bearer' } },
    } as unknown as Components
    expect(makeSecuritySchemesCode(components, false)).toBe(
      'export const BearerSecurityScheme={type:"http",scheme:"bearer"}\n',
    )
  })

  it('re-exports resolveRequestBody', () => {
    const body = { required: true }
    expect(
      resolveRequestBody(
        { $ref: '#/components/requestBodies/Alias' },
        {
          components: {
            requestBodies: { Alias: { $ref: '#/components/requestBodies/Body' }, Body: body },
          },
        },
      ),
    ).toStrictEqual({ ok: true, value: body })
  })

  it('re-exports directionSchema', () => {
    const properties = { id: { type: 'integer', readOnly: true } } as const
    const direction: Direction = 'request'
    expect(
      directionSchema({ type: 'object', required: ['id'], properties }, direction, undefined),
    ).toStrictEqual({ type: 'object', properties })
  })

  it('re-exports isParamStyle', () => {
    expect(isParamStyle('deepObject')).toBe(true)
  })

  it('re-exports utils and ref-resolver', () => {
    expect(toPascalCase('created_at')).toBe('CreatedAt')
    expect(valueToCode({ $ref: '#/components/schemas/User' })).toBe('UserSchema')
  })

  it('re-exports the schemas builder', () => {
    const components = { schemas: { Tag: { type: 'string' } } } as unknown as Components
    expect(makeSchemasCode(components, makeAdapter('zod'))).toBe(
      "import * as z from 'zod'\n\nexport const TagSchema=z.string()\n",
    )
    expect(schemaImportLine(makeAdapter('arktype'), undefined, true)).toBe(
      "import { type, scope } from 'arktype'",
    )
    expect(
      makeSchemaDeclarations({ Tag: { type: 'string' } }, makeAdapter('zod'))[0]?.importLine,
    ).toBe("import * as z from 'zod'")
    expect([...makeSchemaIdentifiers({ user: {}, User: {} })]).toStrictEqual([
      ['user', 'User'],
      ['User', 'User2'],
    ])
    expect(makeParametersDeclarations({}, makeAdapter('zod'))).toStrictEqual([])
    expect(typeof makeMediaTypesCode).toBe('function')
  })
})
