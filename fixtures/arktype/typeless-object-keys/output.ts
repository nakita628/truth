import { scope, type } from 'arktype'

const $ = scope({
  RequiredB: type('unknown').narrow(
    (data): boolean =>
      data === null ||
      typeof data !== 'object' ||
      Array.isArray(data) ||
      $.type({ b: 'unknown' }).allows(data),
  ),
  Packet: {
    'conditional?': [
      [
        { 'a?': 'string' },
        ':',
        (data): boolean =>
          !$.type({ 'a?': "'x'" }).allows(data) ||
          type('unknown')
            .narrow(
              (data): boolean =>
                data === null ||
                typeof data !== 'object' ||
                Array.isArray(data) ||
                $.type({ b: 'unknown' }).allows(data),
            )
            .allows(data),
      ],
      ':',
      (data): boolean =>
        $.type({ 'a?': "'x'" }).allows(data) ||
        type('unknown')
          .narrow(
            (data): boolean =>
              data === null ||
              typeof data !== 'object' ||
              Array.isArray(data) ||
              $.type({ c: 'unknown' }).allows(data),
          )
          .allows(data),
    ],
    'dependent?': type('unknown').narrow(
      (data): boolean =>
        data === null ||
        typeof data !== 'object' ||
        Array.isArray(data) ||
        $.type([
          {},
          ':',
          (data): boolean => !Object.hasOwn(data, 'a') || $.type('RequiredB').allows(data),
        ]).allows(data),
    ),
    'combined?': [
      {},
      '&',
      type('unknown').narrow(
        (data): boolean =>
          data === null ||
          typeof data !== 'object' ||
          Array.isArray(data) ||
          $.type({ b: 'unknown' }).allows(data),
      ),
    ],
    'bounded?': type('unknown').narrow(
      (data): boolean =>
        data === null ||
        typeof data !== 'object' ||
        Array.isArray(data) ||
        $.type([
          [{}, ':', (data) => Object.keys(data).length >= 1],
          ':',
          (data) => Object.keys(data).length <= 2,
        ]).allows(data),
    ),
  },
})

const types = $.export()

export const Packet = types.Packet

export type Packet = typeof Packet.infer
