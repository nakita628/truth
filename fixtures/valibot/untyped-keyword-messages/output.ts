import * as v from 'valibot'

export const KeysSchema = v.object({
  bounded: v.exactOptional(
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
              v.check((input) => globalThis.Object.keys(input).length >= 1),
            ),
            input,
          ).success,
        'need one',
      ),
      v.check(
        (input) =>
          typeof input !== 'object' ||
          input === null ||
          globalThis.Array.isArray(input) ||
          v.safeParse(
            v.pipe(
              v.looseObject({}),
              v.check((input) => globalThis.Object.keys(input).length <= 2),
            ),
            input,
          ).success,
        'bad keys',
      ),
    ),
  ),
  dependent: v.exactOptional(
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
              v.check((input) => globalThis.Object.keys(input).length >= 1),
            ),
            input,
          ).success,
      ),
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
                  !globalThis.Object.hasOwn(input, 'a') || globalThis.Object.hasOwn(input, 'b'),
              ),
            ),
            input,
          ).success,
        'b goes with a',
      ),
    ),
  ),
  conditional: v.exactOptional(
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
                                ['kind'].every((key) => globalThis.Object.hasOwn(input, key)),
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
                                ['name'].every((key) => globalThis.Object.hasOwn(input, key)),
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
        'a kind needs a name',
      ),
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
                                ['kind'].every((key) => globalThis.Object.hasOwn(input, key)),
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
                              v.check((input) => globalThis.Object.keys(input).length <= 0),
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
        'bad keys',
      ),
    ),
  ),
  plain: v.exactOptional(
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
              v.check((input) => globalThis.Object.keys(input).length >= 1),
            ),
            input,
          ).success,
        'bad keys',
      ),
    ),
  ),
})

export type Keys = v.InferOutput<typeof KeysSchema>
