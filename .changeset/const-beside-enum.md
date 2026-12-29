---
'schema-truth': patch
---

Check a `const` against the `enum` beside it: a `const` the list does not hold (compared as JSON values, so an object's key order does not matter) now takes no value instead of being accepted.
