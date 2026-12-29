import * as v from 'valibot'

export const RequestSchema = v.object({
  plain: v.exactOptional(v.object({ a: v.exactOptional(v.string()) }, 'bad')),
  open: v.exactOptional(v.object({}, 'bad')),
  record: v.exactOptional(v.record(v.string(), v.string(), 'bad')),
  least: v.exactOptional(
    v.pipe(
      v.looseObject({ a: v.exactOptional(v.string()) }, 'bad'),
      v.check((input) => globalThis.Object.keys(input).length >= 1, 'bad'),
    ),
  ),
  most: v.exactOptional(
    v.pipe(
      v.looseObject({}, 'bad'),
      v.check((input) => globalThis.Object.keys(input).length <= 1, 'bad'),
    ),
  ),
  names: v.exactOptional(
    v.pipe(
      v.looseObject({}, 'bad'),
      v.check(
        (input) =>
          globalThis.Object.keys(input).every((key) => globalThis.Array.from(key).length <= 1),
        'bad',
      ),
    ),
  ),
  patterns: v.exactOptional(
    v.pipe(
      v.record(v.string(), v.unknown(), 'bad'),
      v.check(
        (input) =>
          (($re0: globalThis.RegExp | undefined) =>
            globalThis.Object.entries(input).every(
              ([key, value]) =>
                !($re0 ??= new globalThis.RegExp('^a')).test(key) ||
                v.safeParse(v.string(), value).success,
            ))(undefined),
        'bad',
      ),
    ),
  ),
  closed: v.exactOptional(
    v.strictObject({ a: v.exactOptional(v.string()) }, (issue) =>
      issue.expected === 'never' ? 'extra' : 'bad',
    ),
  ),
  list: v.exactOptional(v.array(v.string(), 'bad')),
  nullable: v.exactOptional(v.nullable(v.string('bad'))),
})

export type RequestType = v.InferOutput<typeof RequestSchema>
