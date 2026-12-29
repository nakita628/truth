import * as v from 'valibot'

export const ExtrasSchema = v.object({
  held: v.exactOptional(
    v.intersect([
      v.intersect([
        v.looseObject({ k: v.exactOptional(v.string()) }),
        v.union([v.object({ k: v.literal('x') }), v.object({ k: v.literal('y') })]),
      ]),
      v.pipe(
        v.unknown(),
        v.rawCheck(({ dataset, addIssue }) => {
          if (!dataset.typed) return
          const o = dataset.value
          if (typeof o !== 'object' || o === null || globalThis.Array.isArray(o)) return
          for (const [k, val] of globalThis.Object.entries(o)) {
            if (!['k'].includes(k)) {
              const result = v.safeParse(
                v.pipe(v.number('an integer'), v.integer('an integer')),
                val,
              )
              if (!result.success) {
                for (const issue of result.issues) {
                  addIssue({
                    message: issue.message,
                    path: [
                      {
                        type: 'object' as const,
                        origin: 'value' as const,
                        input: o as Record<string, unknown>,
                        key: k,
                        value: val,
                      },
                      ...(issue.path ?? []),
                    ],
                  })
                }
              }
            }
          }
        }),
        v.union([
          v.custom<unknown>(
            (input) =>
              typeof input !== 'object' || input === null || globalThis.Array.isArray(input),
          ),
          v.object({}),
        ]),
      ),
    ]),
  ),
  closed: v.exactOptional(
    v.intersect([
      v.intersect([
        v.looseObject({ k: v.exactOptional(v.string()) }),
        v.union(
          [v.object({ k: v.literal('x') }), v.object({ k: v.literal('y') })],
          'not this shape',
        ),
      ]),
      v.pipe(
        v.unknown(),
        v.rawCheck(({ dataset, addIssue }) => {
          if (!dataset.typed) return
          const o = dataset.value
          if (typeof o !== 'object' || o === null || globalThis.Array.isArray(o)) return
          for (const [k, val] of globalThis.Object.entries(o)) {
            if (!['k'].includes(k)) {
              addIssue({
                message: 'not this shape',
                path: [
                  {
                    type: 'object' as const,
                    origin: 'value' as const,
                    input: o as Record<string, unknown>,
                    key: k,
                    value: val,
                  },
                ],
              })
            }
          }
        }),
        v.union([
          v.custom<unknown>(
            (input) =>
              typeof input !== 'object' || input === null || globalThis.Array.isArray(input),
          ),
          v.object({}),
        ]),
      ),
    ]),
  ),
  named: v.exactOptional(
    v.intersect([
      v.intersect([
        v.looseObject({ k: v.exactOptional(v.string()) }),
        v.union(
          [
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
                        ['k'].every((key) => globalThis.Object.hasOwn(input, key)),
                      ),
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
                        ['j'].every((key) => globalThis.Object.hasOwn(input, key)),
                      ),
                    ),
                    input,
                  ).success,
              ),
            ),
          ],
          'not this shape',
        ) as v.GenericSchema<unknown>,
      ]),
      v.pipe(
        v.unknown(),
        v.rawCheck(({ dataset, addIssue }) => {
          if (!dataset.typed) return
          const o = dataset.value
          if (typeof o !== 'object' || o === null || globalThis.Array.isArray(o)) return
          for (const [k, val] of globalThis.Object.entries(o)) {
            if (!['k'].includes(k)) {
              const result = v.safeParse(v.pipe(v.number(), v.integer()), val)
              if (!result.success) {
                for (const issue of result.issues) {
                  addIssue({
                    message: 'extras are integers',
                    path: [
                      {
                        type: 'object' as const,
                        origin: 'value' as const,
                        input: o as Record<string, unknown>,
                        key: k,
                        value: val,
                      },
                      ...(issue.path ?? []),
                    ],
                  })
                }
              }
            }
          }
        }),
        v.union([
          v.custom<unknown>(
            (input) =>
              typeof input !== 'object' || input === null || globalThis.Array.isArray(input),
          ),
          v.object({}),
        ]),
      ),
    ]),
  ),
  untyped: v.exactOptional(
    v.intersect([
      v.intersect([
        v.union([
          v.string(),
          v.number(),
          v.boolean(),
          v.null(),
          v.array(v.any()),
          v.bigint(),
          v.looseObject({ k: v.exactOptional(v.string()) }),
        ]),
        v.union([v.string(), v.object({})]),
      ]),
      v.pipe(
        v.unknown(),
        v.rawCheck(({ dataset, addIssue }) => {
          if (!dataset.typed) return
          const o = dataset.value
          if (typeof o !== 'object' || o === null || globalThis.Array.isArray(o)) return
          for (const [k, val] of globalThis.Object.entries(o)) {
            if (!['k'].includes(k)) {
              addIssue({
                label: 'key',
                input: k,
                expected: 'never',
                received: globalThis.JSON.stringify(k),
                path: [
                  {
                    type: 'object' as const,
                    origin: 'value' as const,
                    input: o as Record<string, unknown>,
                    key: k,
                    value: val,
                  },
                ],
              })
            }
          }
        }),
        v.union([
          v.custom<unknown>(
            (input) =>
              typeof input !== 'object' || input === null || globalThis.Array.isArray(input),
          ),
          v.object({}),
        ]),
      ),
    ]),
  ),
})

export type Extras = v.InferOutput<typeof ExtrasSchema>
