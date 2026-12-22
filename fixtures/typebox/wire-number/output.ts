import { Codec, Type, type Static } from 'typebox'

export const QuerySchema = Type.Object({
  ratio: Type.Optional(
    Codec(
      Type.Refine(
        Type.String({ pattern: '^-?(?:0|[1-9]\\d*)(?:\\.\\d+)?(?:[eE][+-]?\\d+)?$' }),
        (value) => globalThis.Number.isFinite(globalThis.Number(value)),
        () => 'must be a finite number',
      ),
    )
      .Decode((value) => globalThis.Number(value))
      .Encode((value) => globalThis.String(value)),
  ),
  score: Type.Optional(
    Codec(
      Type.Refine(
        Type.Refine(
          Type.String({ pattern: '^-?(?:0|[1-9]\\d*)(?:\\.\\d+)?(?:[eE][+-]?\\d+)?$' }),
          (value) => globalThis.Number.isFinite(globalThis.Number(value)),
          () => 'must be a finite number',
        ),
        (value) => globalThis.Number(value) >= 1,
        () => 'must be >= 1',
      ),
    )
      .Decode((value) => globalThis.Number(value))
      .Encode((value) => globalThis.String(value)),
  ),
  id: Type.Optional(
    Codec(
      Type.Refine(
        Type.String({ pattern: '^-?(?:0|[1-9]\\d*)$' }),
        (value) => globalThis.Number.isSafeInteger(globalThis.Number(value)),
        () => 'must be a safe integer',
      ),
    )
      .Decode((value) => globalThis.Number(value))
      .Encode((value) => globalThis.String(value)),
  ),
  count: Type.Optional(
    Codec(
      Type.Refine(
        Type.Refine(
          Type.String({ pattern: '^-?(?:0|[1-9]\\d*)$' }),
          (value) => globalThis.Number.isSafeInteger(globalThis.Number(value)),
          () => 'must be a safe integer',
        ),
        (value) => globalThis.Number(value) <= 9007199254740991,
        () => 'must be <= 9007199254740991',
      ),
    )
      .Decode((value) => globalThis.Number(value))
      .Encode((value) => globalThis.String(value)),
  ),
  total: Type.Optional(
    Codec(
      Type.Refine(
        Type.Refine(
          Type.String({ pattern: '^-?\\d+$' }),
          (value) => globalThis.BigInt(value) >= -9223372036854775808n,
          () => 'must be >= -9223372036854775808',
        ),
        (value) => globalThis.BigInt(value) <= 9223372036854775807n,
        () => 'must be <= 9223372036854775807',
      ),
    )
      .Decode((value) => globalThis.BigInt(value))
      .Encode((value) => globalThis.String(value)),
  ),
  small: Type.Optional(
    Codec(
      Type.Refine(
        Type.Refine(
          Type.Refine(
            Type.String({ pattern: '^-?(?:0|[1-9]\\d*)$' }),
            (value) => globalThis.Number.isSafeInteger(globalThis.Number(value)),
            () => 'must be a safe integer',
          ),
          (value) => globalThis.Number(value) >= -2147483648,
          () => 'must be >= -2147483648',
        ),
        (value) => globalThis.Number(value) <= 2147483647,
        () => 'must be <= 2147483647',
      ),
    )
      .Decode((value) => globalThis.Number(value))
      .Encode((value) => globalThis.String(value)),
  ),
  single: Type.Optional(
    Codec(
      Type.Refine(
        Type.Refine(
          Type.Refine(
            Type.String({ pattern: '^-?(?:0|[1-9]\\d*)(?:\\.\\d+)?(?:[eE][+-]?\\d+)?$' }),
            (value) => globalThis.Number.isFinite(globalThis.Number(value)),
            () => 'must be a finite number',
          ),
          (value) => globalThis.Number(value) >= -3.4028234663852886e38,
          () => 'must be >= -3.4028234663852886e38',
        ),
        (value) => globalThis.Number(value) <= 3.4028234663852886e38,
        () => 'must be <= 3.4028234663852886e38',
      ),
    )
      .Decode((value) => globalThis.Number(value))
      .Encode((value) => globalThis.String(value)),
  ),
})

export type Query = Static<typeof QuerySchema>
