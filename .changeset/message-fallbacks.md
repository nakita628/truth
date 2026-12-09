---
'schema-truth': patch
---

Messages follow one rule in every target: `x-<keyword>-message`, else `x-error-message`, else the validator's own text.

- An empty message (`x-minLength-message: ''`) is no message in every target. It used to be reported as an empty string by Zod, Valibot, Effect and TypeBox; only ArkType fell back.
- Array keywords with no message of their own (`minItems`, `maxItems`, `uniqueItems`) report `x-error-message` in Valibot, Effect and TypeBox, as they already do in Zod and ArkType. In Valibot the array itself reports it too (`v.array(item, message)`).
- Valibot: string and number keywords with no message of their own (`pattern`, `minLength`, `maxLength`, `minimum`, `maximum`, `exclusiveMinimum`, `exclusiveMaximum`, `multipleOf`) report `x-error-message`, as they do in the other targets.
