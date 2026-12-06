import * as v from 'valibot'

export const Shadowed = v.partial(
  v.object({
    typed: v.pipe(
      v.unknown(),
      v.check(
        (raw) =>
          typeof raw !== 'object' ||
          raw === null ||
          ((input: Record<string, unknown>) =>
            Object.entries(input).every(
              ([key, value]) => ['a'].includes(key) || v.safeParse(v.string(), value).success,
            ))(raw as Record<string, unknown>),
      ),
      v.partial(v.looseObject({ a: v.string() })),
    ),
    open: v.partial(v.looseObject({ a: v.string() })),
  }),
)

export type ShadowedOutput = v.InferOutput<typeof Shadowed>
