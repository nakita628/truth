import { describe, expect, it } from 'vite-plus/test'

import { pinOwnDiscriminatorValues } from './discriminator.js'

describe('pinOwnDiscriminatorValues', () => {
  const member = { $ref: '#/components/schemas/Eq' } as const
  const node = { oneOf: [member], discriminator: { propertyName: 'type' } } as const

  it('follows component aliases and allOf references without mapping the implementation name', () => {
    const result = pinOwnDiscriminatorValues(node, {
      Eq: { $ref: '#/components/schemas/Alias' },
      Alias: { allOf: [member, { $ref: '#/components/schemas/Impl' }] },
      Impl: { properties: { type: { enum: ['eq', 'equals'] } } },
    })
    expect(result).toStrictEqual({
      ...node,
      discriminator: { propertyName: 'type', mapping: { eq: member.$ref, equals: member.$ref } },
    })
  })
})
