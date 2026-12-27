---
'schema-truth': patch
---

An `x-items-message` on a tuple is reported for an element past `items: false` and for one that fails the `items` schema, and an `x-unevaluatedItems-message` likewise. `x-error-message` is their fallback for an element past the end, and is reported in Valibot and Effect for a value that is not an array. In Valibot and Effect the input type of a tuple with such a message is `unknown`.
