---
'schema-truth': patch
---

An `x-error-message` on an object is reported for a value that is not an object, and for `minProperties`, `maxProperties`, `propertyNames`, `patternProperties`, an unknown key and an `if` that have no message of their own. So is one on a list of types in Zod, Valibot and Effect, and on an array or a nullable schema in Effect. In Valibot a missing key takes it too, as Valibot reports that key with the message of the object.
