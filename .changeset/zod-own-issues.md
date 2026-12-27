---
'schema-truth': minor
---

Zod: a keyword checked outside its own type reports Zod's own issue in place of `custom`, so its message says what is wrong, in the locale that is set. These are `minLength`, `maxLength`, `pattern`, `minimum`, `maximum`, `multipleOf`, `minItems`, `maxItems`, `minProperties` and `maxProperties` with no `type`, beside a `$ref` or in an `allOf`, and the size of an object or a tuple. **Breaking** for code that reads `issue.code`: it is now `too_small`, `too_big`, `invalid_format` or `not_multiple_of`, and an issue inside a list or an object has its path. A failure with an `x-*-message` for it is reported as before.
