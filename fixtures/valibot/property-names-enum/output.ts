import * as v from 'valibot'

export const Schema = v.object({
  none: v.exactOptional(
    v.pipe(
      v.looseObject({ a: v.exactOptional(v.string()) }),
      v.check((input) => globalThis.Object.keys(input).length === 0),
    ),
  ),
  mixed: v.exactOptional(
    v.pipe(
      v.looseObject({ a: v.exactOptional(v.string()) }),
      v.check((input) => globalThis.Object.keys(input).every((key) => ['a'].includes(key))),
    ),
  ),
  record: v.exactOptional(
    v.pipe(
      v.record(v.string(), v.string()),
      v.check((input) => globalThis.Object.keys(input).length === 0),
    ),
  ),
  bare: v.exactOptional(
    v.pipe(
      v.looseObject({}),
      v.check((input) => globalThis.Object.keys(input).length === 0),
    ),
  ),
  pattern: v.exactOptional(
    v.pipe(
      v.looseObject({}),
      v.check((input) =>
        ((re) => globalThis.Object.keys(input).every((key) => re.test(key)))(
          new globalThis.RegExp('^a'),
        ),
      ),
    ),
  ),
  open: v.exactOptional(
    v.pipe(
      v.looseObject({}),
      v.check((input) =>
        ((re) => globalThis.Object.keys(input).every((key) => re.test(key)))(
          new globalThis.RegExp('^a'),
        ),
      ),
    ),
  ),
  both: v.exactOptional(
    v.pipe(
      v.looseObject({}),
      v.check(
        (input) =>
          ((re) => globalThis.Object.keys(input).every((key) => re.test(key)))(
            new globalThis.RegExp('^[a-z]+$'),
          ) && globalThis.Object.keys(input).every((key) => ['a', 'B'].includes(key)),
      ),
    ),
  ),
  closed: v.exactOptional(
    v.pipe(
      v.looseObject({}),
      v.check((input) => globalThis.Object.keys(input).length === 0),
    ),
  ),
  single: v.exactOptional(
    v.pipe(
      v.looseObject({}),
      v.check((input) => globalThis.Object.keys(input).every((key) => ['a'].includes(key))),
    ),
  ),
  letters: v.exactOptional(
    v.pipe(
      v.looseObject({}),
      v.check((input) =>
        ((re) => globalThis.Object.keys(input).every((key) => re.test(key)))(
          new globalThis.RegExp('^\\p{L}+$', 'u'),
        ),
      ),
    ),
  ),
  short: v.exactOptional(
    v.pipe(
      v.looseObject({}),
      v.check(
        (input) =>
          globalThis.Object.keys(input).every((key) => globalThis.Array.from(key).length >= 1) &&
          globalThis.Object.keys(input).every((key) => globalThis.Array.from(key).length <= 2),
      ),
    ),
  ),
})

export type SchemaOutput = v.InferOutput<typeof Schema>
