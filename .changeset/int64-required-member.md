---
'schema-truth': patch
---

Zod, Valibot: an `allOf` of an object with an `int64` property and a member that only checks the object, such as `required` alone, takes a valid value. Zod threw from `safeParse`, and Valibot refused it. In Effect a member that counts or names undeclared keys sees them.
