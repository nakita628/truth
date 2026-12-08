---
'schema-truth': patch
---

On the string wire, Valibot spells an object default field by field, each for the property that reads it, as it does an array's elements. The fields were written as values while the properties read text, so a missing parameter with an object default (`default: { a: 1 }`) was refused with `Expected string but received 1`.
