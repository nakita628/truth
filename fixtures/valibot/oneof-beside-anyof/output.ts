import * as v from 'valibot'

export const ContactSchema = v.intersect([
  v.looseObject({
    email: v.exactOptional(v.string()),
    phone: v.exactOptional(v.string()),
    first: v.exactOptional(v.string()),
    last: v.exactOptional(v.string()),
  }),
  v.intersect([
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
                v.check((input) => ['email'].every((key) => globalThis.Object.hasOwn(input, key))),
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
                v.check((input) => ['phone'].every((key) => globalThis.Object.hasOwn(input, key))),
              ),
              input,
            ).success,
        ),
      ),
    ]),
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
                v.check((input) => ['first'].every((key) => globalThis.Object.hasOwn(input, key))),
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
                v.check((input) => ['last'].every((key) => globalThis.Object.hasOwn(input, key))),
              ),
              input,
            ).success,
        ),
      ),
    ]),
  ]) as v.GenericSchema<unknown>,
])

export type Contact = v.InferOutput<typeof ContactSchema>
