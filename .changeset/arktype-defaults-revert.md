---
'schema-truth': patch
---

ArkType: a `default` is left out again, as before 0.15.91. That release wrote a property's default in ArkType's own syntax (`["number.integer", "=", 1]`), which broke generated modules in two ways:

- An object with a default could not be a member of an `anyOf` / `oneOf` of objects. A default is a morph, and ArkType refuses a union of a morph with a member whose input overlaps, so the module threw a `ParseError` when it loaded.
- A described property with a default (`type("boolean").describe("...")` in the default tuple) did not type-check (TS2322).

A union can reference an object from anywhere, another file included, so no default is safe to write. The README lists this under the known limitations.
