import { Type, type Static } from 'typebox'

export const ASchema = Type.Cyclic(
  {
    ESchema: Type.Object({
      label: Type.Optional(Type.String()),
      reference: Type.Optional(Type.Ref('ESchema')),
      flags: Type.Optional(Type.Array(Type.String(), { uniqueItems: true })),
      meta: Type.Optional(Type.Record(Type.String(), Type.String())),
    }),
    DSchema: Type.Object({
      score: Type.Optional(Type.Integer({ minimum: 0, maximum: 100, default: 50 })),
      extra: Type.Optional(Type.Union([Type.Null(), Type.Ref('ESchema')])),
    }),
    BSchema: Type.Object({
      type: Type.Literal('B'),
      name: Type.String(),
      detail: Type.Intersect([
        Type.Ref('DSchema'),
        Type.Object({ comment: Type.Optional(Type.String({ default: 'N/A' })) }),
      ]),
    }),
    CSchema: Type.Object({
      type: Type.Literal('C'),
      entries: Type.Array(Type.Ref('ESchema'), { minItems: 1 }),
    }),
    ASchema: Type.Object({
      id: Type.String({ format: 'uuid' }),
      type: Type.Union([Type.Literal('B'), Type.Literal('C')]),
      payload: Type.Union([Type.Ref('BSchema'), Type.Ref('CSchema')]),
    }),
  },
  'ASchema',
)
