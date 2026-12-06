import { Codec, Type, type Static } from 'typebox'

const Big = Type.BigInt()

export const Limits = Type.Object({
  between: Type.Optional(
    Type.BigInt({ minimum: 1, exclusiveMinimum: 5, maximum: 10, exclusiveMaximum: 8 }),
  ),
  large: Type.Optional(
    Codec(
      Type.Refine(
        Type.Refine(
          Type.Union(
            [
              Type.Integer({ minimum: -9007199254740991, maximum: 9007199254740991 }),
              Type.String({ pattern: '^-?\\d+$' }),
            ],
            { default: '9007199254740992' },
          ),
          (value) => BigInt(value) >= -9223372036854775808n,
          () => 'must be >= -9223372036854775808',
        ),
        (value) => BigInt(value) <= 9223372036854775807n,
        () => 'must be <= 9223372036854775807',
      ),
    )
      .Decode((value) => BigInt(value))
      .Encode((value) =>
        value >= -9007199254740991n && value <= 9007199254740991n ? Number(value) : String(value),
      ),
  ),
  level: Type.Optional(Type.Union([Type.Literal(9007199254740992), Type.Literal(2)])),
  big: Type.Optional(Big),
  maybe: Type.Optional(Type.Union([Big, Type.Null()])),
})

export type Limits = Static<typeof Limits>
