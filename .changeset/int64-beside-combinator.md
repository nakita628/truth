---
'schema-truth': patch
---

An object with an `int64` property, or another value that is read into a different one, beside an `allOf`, `anyOf` or `oneOf` keeps the keys of both sides in its result. Zod, Valibot and Effect left out the keys of the object, and ArkType gave the number as it was sent. Effect: an `allOf` of an object and a union of objects takes the keys the union declares, which it refused as missing or left out.
