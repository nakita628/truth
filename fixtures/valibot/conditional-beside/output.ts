import * as v from 'valibot'

export const Conditional = v.partial(
  v.object({
    one: v.intersect([
      v.union([v.object({})]),
      v.pipe(
        v.any(),
        v.check(
          (input) =>
            typeof input !== 'object' ||
            input === null ||
            globalThis.Array.isArray(input) ||
            v.safeParse(
              v.pipe(
                v.partial(v.looseObject({})),
                v.check(
                  (input) =>
                    !v.safeParse(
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
                                  ['a'].every((key) => globalThis.Object.hasOwn(input, key)),
                                ),
                              ),
                              input,
                            ).success,
                        ),
                      ),
                      input,
                    ).success ||
                    v.safeParse(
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
                                  ['b'].every((key) => globalThis.Object.hasOwn(input, key)),
                                ),
                              ),
                              input,
                            ).success,
                        ),
                      ),
                      input,
                    ).success,
                ),
              ),
              input,
            ).success,
        ),
      ),
    ]),
    all: v.intersect([
      v.partial(
        v.object({
          a: v.string(),
          b: v.pipe(v.number(), v.integer()),
          c: v.pipe(v.number(), v.integer()),
        }),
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
                v.partial(v.looseObject({})),
                v.check(
                  (input) =>
                    !v.safeParse(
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
                                  ['a'].every((key) => globalThis.Object.hasOwn(input, key)),
                                ),
                              ),
                              input,
                            ).success,
                        ),
                      ),
                      input,
                    ).success ||
                    v.safeParse(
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
                                  ['b'].every((key) => globalThis.Object.hasOwn(input, key)),
                                ),
                              ),
                              input,
                            ).success,
                        ),
                      ),
                      input,
                    ).success,
                ),
                v.check(
                  (input) =>
                    v.safeParse(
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
                                  ['a'].every((key) => globalThis.Object.hasOwn(input, key)),
                                ),
                              ),
                              input,
                            ).success,
                        ),
                      ),
                      input,
                    ).success ||
                    v.safeParse(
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
                                  ['c'].every((key) => globalThis.Object.hasOwn(input, key)),
                                ),
                              ),
                              input,
                            ).success,
                        ),
                      ),
                      input,
                    ).success,
                ),
              ),
              input,
            ).success,
        ),
      ),
    ]),
    bare: v.pipe(
      v.any(),
      v.check(
        (input) =>
          typeof input !== 'object' ||
          input === null ||
          globalThis.Array.isArray(input) ||
          v.safeParse(
            v.pipe(
              v.partial(v.looseObject({})),
              v.check(
                (input) =>
                  !v.safeParse(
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
                                ['a'].every((key) => globalThis.Object.hasOwn(input, key)),
                              ),
                            ),
                            input,
                          ).success,
                      ),
                    ),
                    input,
                  ).success ||
                  v.safeParse(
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
                                ['b'].every((key) => globalThis.Object.hasOwn(input, key)),
                              ),
                            ),
                            input,
                          ).success,
                      ),
                    ),
                    input,
                  ).success,
              ),
            ),
            input,
          ).success,
      ),
    ),
  }),
)

export type ConditionalOutput = v.InferOutput<typeof Conditional>
