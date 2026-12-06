import * as v from 'valibot'

export const Schema = v.partial(
  v.object({
    none: v.pipe(
      v.unknown(),
      v.check(
        (raw) =>
          typeof raw !== 'object' ||
          raw === null ||
          ((input: Record<string, unknown>) => Object.keys(input).length === 0)(
            raw as Record<string, unknown>,
          ),
      ),
      v.partial(v.looseObject({ a: v.string() })),
    ),
    mixed: v.pipe(
      v.unknown(),
      v.check(
        (raw) =>
          typeof raw !== 'object' ||
          raw === null ||
          ((input: Record<string, unknown>) =>
            Object.keys(input).every((key) => ['a'].includes(key)))(raw as Record<string, unknown>),
      ),
      v.partial(v.looseObject({ a: v.string() })),
    ),
    record: v.pipe(
      v.unknown(),
      v.check(
        (raw) =>
          typeof raw !== 'object' ||
          raw === null ||
          ((input: Record<string, unknown>) => Object.keys(input).length === 0)(
            raw as Record<string, unknown>,
          ),
      ),
      v.record(v.string(), v.string()),
    ),
    bare: v.pipe(
      v.unknown(),
      v.check(
        (raw) =>
          typeof raw !== 'object' ||
          raw === null ||
          ((input: Record<string, unknown>) => Object.keys(input).length === 0)(
            raw as Record<string, unknown>,
          ),
      ),
      v.partial(v.looseObject({})),
    ),
    pattern: v.pipe(
      v.unknown(),
      v.check(
        (raw) =>
          typeof raw !== 'object' ||
          raw === null ||
          ((input: Record<string, unknown>) =>
            ((re) => Object.keys(input).every((key) => re.test(key)))(new RegExp('^a')))(
            raw as Record<string, unknown>,
          ),
      ),
      v.partial(v.looseObject({})),
    ),
    open: v.pipe(
      v.unknown(),
      v.check(
        (raw) =>
          typeof raw !== 'object' ||
          raw === null ||
          ((input: Record<string, unknown>) =>
            ((re) => Object.keys(input).every((key) => re.test(key)))(new RegExp('^a')))(
            raw as Record<string, unknown>,
          ),
      ),
      v.partial(v.looseObject({})),
    ),
    both: v.pipe(
      v.unknown(),
      v.check(
        (raw) =>
          typeof raw !== 'object' ||
          raw === null ||
          ((input: Record<string, unknown>) =>
            ((re) => Object.keys(input).every((key) => re.test(key)))(new RegExp('^[a-z]+$')) &&
            Object.keys(input).every((key) => ['a', 'B'].includes(key)))(
            raw as Record<string, unknown>,
          ),
      ),
      v.partial(v.looseObject({})),
    ),
    closed: v.pipe(
      v.unknown(),
      v.check(
        (raw) =>
          typeof raw !== 'object' ||
          raw === null ||
          ((input: Record<string, unknown>) => Object.keys(input).length === 0)(
            raw as Record<string, unknown>,
          ),
      ),
      v.partial(v.looseObject({})),
    ),
    single: v.pipe(
      v.unknown(),
      v.check(
        (raw) =>
          typeof raw !== 'object' ||
          raw === null ||
          ((input: Record<string, unknown>) =>
            Object.keys(input).every((key) => ['a'].includes(key)))(raw as Record<string, unknown>),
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
            ((re) => Object.keys(input).every((key) => re.test(key)))(
              new RegExp('^\\p{L}+$', 'u'),
            ))(raw as Record<string, unknown>),
      ),
      v.partial(v.looseObject({})),
    ),
    short: v.pipe(
      v.unknown(),
      v.check(
        (raw) =>
          typeof raw !== 'object' ||
          raw === null ||
          ((input: Record<string, unknown>) =>
            Object.keys(input).every((key) => Array.from(key).length >= 1) &&
            Object.keys(input).every((key) => Array.from(key).length <= 2))(
            raw as Record<string, unknown>,
          ),
      ),
      v.partial(v.looseObject({})),
    ),
  }),
)

export type SchemaOutput = v.InferOutput<typeof Schema>
