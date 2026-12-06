import * as v from 'valibot'

export const KeyChecks = v.partial(
  v.object({
    counted: v.pipe(
      v.unknown(),
      v.check(
        (raw) =>
          typeof raw !== 'object' ||
          raw === null ||
          ((input: Record<string, unknown>) => Object.keys(input).length >= 2)(
            raw as Record<string, unknown>,
          ),
      ),
      v.partial(v.looseObject({})),
    ),
    loose: v.pipe(
      v.unknown(),
      v.check(
        (raw) =>
          typeof raw !== 'object' ||
          raw === null ||
          ((input: Record<string, unknown>) => Object.keys(input).length <= 1)(
            raw as Record<string, unknown>,
          ),
      ),
      v.partial(v.looseObject({})),
    ),
    dep: v.pipe(
      v.partial(v.looseObject({})),
      v.check((input) => !Object.hasOwn(input, 'a') || Object.hasOwn(input, 'b')),
    ),
    open: v.looseObject({}),
    strings: v.pipe(
      v.unknown(),
      v.check(
        (raw) =>
          typeof raw !== 'object' ||
          raw === null ||
          ((input: Record<string, unknown>) => Object.keys(input).length >= 1)(
            raw as Record<string, unknown>,
          ),
      ),
      v.check(
        (raw) =>
          typeof raw !== 'object' ||
          raw === null ||
          ((input: Record<string, unknown>) =>
            Object.values(input).every((value) => v.safeParse(v.string(), value).success))(
            raw as Record<string, unknown>,
          ),
      ),
      v.partial(v.looseObject({})),
    ),
    letters: v.pipe(
      v.unknown(),
      v.check(
        (raw) =>
          typeof raw !== 'object' ||
          raw === null ||
          ((input: Record<string, unknown>) =>
            Object.entries(input).every(
              ([key, value]) =>
                !new RegExp('^\\p{L}+$', 'u').test(key) || v.safeParse(v.string(), value).success,
            ))(raw as Record<string, unknown>),
      ),
      v.check(
        (raw) =>
          typeof raw !== 'object' ||
          raw === null ||
          ((input: Record<string, unknown>) =>
            Object.keys(input).every((key) => new RegExp('^\\p{L}+$', 'u').test(key)))(
            raw as Record<string, unknown>,
          ),
      ),
      v.partial(v.looseObject({})),
    ),
  }),
)

export type KeyChecksOutput = v.InferOutput<typeof KeyChecks>
