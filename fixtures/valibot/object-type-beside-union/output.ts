import * as v from 'valibot'

export const LookupSchema = v.object({
  key: v.exactOptional(
    v.intersect([
      v.looseObject({}),
      v.union([
        v.pipe(
          v.any(),
          v.check(
            (input) =>
              typeof input !== 'object' ||
              input === null ||
              globalThis.Array.isArray(input) ||
              v.safeParse(
                v.pipe(
                  v.looseObject({}),
                  v.check((input) => ['id'].every((key) => globalThis.Object.hasOwn(input, key))),
                ),
                input,
              ).success,
          ),
        ),
        v.pipe(
          v.any(),
          v.check(
            (input) =>
              typeof input !== 'object' ||
              input === null ||
              globalThis.Array.isArray(input) ||
              v.safeParse(
                v.pipe(
                  v.looseObject({}),
                  v.check((input) => ['slug'].every((key) => globalThis.Object.hasOwn(input, key))),
                ),
                input,
              ).success,
          ),
        ),
      ]),
    ]),
  ),
  maybe: v.exactOptional(
    v.nullable(
      v.intersect([
        v.looseObject({}),
        v.union([
          v.pipe(
            v.any(),
            v.check(
              (input) =>
                typeof input !== 'object' ||
                input === null ||
                globalThis.Array.isArray(input) ||
                v.safeParse(
                  v.pipe(
                    v.looseObject({}),
                    v.check((input) => ['id'].every((key) => globalThis.Object.hasOwn(input, key))),
                  ),
                  input,
                ).success,
            ),
          ),
          v.pipe(
            v.any(),
            v.check(
              (input) =>
                typeof input !== 'object' ||
                input === null ||
                globalThis.Array.isArray(input) ||
                v.safeParse(
                  v.pipe(
                    v.looseObject({}),
                    v.check((input) =>
                      ['slug'].every((key) => globalThis.Object.hasOwn(input, key)),
                    ),
                  ),
                  input,
                ).success,
            ),
          ),
        ]),
      ]),
    ),
  ),
  both: v.exactOptional(
    v.intersect([
      v.looseObject({}),
      v.intersect([
        v.pipe(
          v.unknown(),
          v.check(
            (input) =>
              typeof input !== 'object' ||
              input === null ||
              globalThis.Array.isArray(input) ||
              v.safeParse(
                v.pipe(
                  v.looseObject({}),
                  v.check((input) => ['id'].every((key) => globalThis.Object.hasOwn(input, key))),
                ),
                input,
              ).success,
          ),
        ),
        v.pipe(
          v.unknown(),
          v.check(
            (input) =>
              typeof input !== 'object' ||
              input === null ||
              globalThis.Array.isArray(input) ||
              v.safeParse(
                v.pipe(
                  v.looseObject({}),
                  v.check((input) => ['slug'].every((key) => globalThis.Object.hasOwn(input, key))),
                ),
                input,
              ).success,
          ),
        ),
      ]),
    ]),
  ),
})

export type Lookup = v.InferOutput<typeof LookupSchema>
