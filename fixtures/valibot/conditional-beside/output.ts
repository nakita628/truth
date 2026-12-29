import * as v from 'valibot'

export const ConditionalSchema = v.object({
  one: v.exactOptional(
    v.intersect([
      v.union([v.object({})]),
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
  ),
  all: v.exactOptional(
    v.intersect([
      v.object({
        a: v.exactOptional(v.string()),
        b: v.exactOptional(v.pipe(v.number(), v.integer())),
        c: v.exactOptional(v.pipe(v.number(), v.integer())),
      }),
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
  ),
  bare: v.exactOptional(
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
  ),
})

export type Conditional = v.InferOutput<typeof ConditionalSchema>
