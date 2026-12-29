---
'schema-truth': patch
---

Check a keyword of a number or a string written beside an `anyOf` or a `oneOf` on a value read as
text (a query, header, path or cookie parameter). The union was read alone there, so
`{ anyOf: [{ type: 'integer', minimum: 1 }], maximum: 5 }` took `"9"`. Zod, Valibot, ArkType and
Effect now check the keyword on the value the union reads from the text, as they do beside an
`allOf`. TypeBox still leaves it out there, as it leaves out a `not` beside a union.
