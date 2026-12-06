import { Codec, Type, type Static } from 'typebox'

const D = Type.Object({ text: Type.Optional(Type.String()) })

export const Item = Type.Object({
  detail: Type.Optional(
    Type.Intersect([
      D,
      Type.Object({
        comment: Type.Optional(Type.String({ default: 'N/A' })),
        id: Type.Optional(
          Codec(
            Type.Refine(
              Type.Refine(
                Type.Union([
                  Type.Integer({ minimum: -9007199254740991, maximum: 9007199254740991 }),
                  Type.String({ pattern: '^-?\\d+$' }),
                ]),
                (value) => BigInt(value) >= -9223372036854775808n,
                () => 'must be >= -9223372036854775808',
              ),
              (value) => BigInt(value) <= 9223372036854775807n,
              () => 'must be <= 9223372036854775807',
            ),
          )
            .Decode((value) => BigInt(value))
            .Encode((value) =>
              value >= -9007199254740991n && value <= 9007199254740991n
                ? Number(value)
                : String(value),
            ),
        ),
      }),
    ]),
  ),
})

export type Item = Static<typeof Item>
