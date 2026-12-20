---
'oas-truth': patch
---

Wrap only the references to a recursive schema in its lazy form, on the Zod, Valibot and Effect adapters. The scanner that adds the wrapper read the source as identifiers and quoted strings only. A quote inside a `pattern` began a string, so the reference after it stayed eager, and `Cannot access 'NodeSchema' before initialization` stopped the module from loading. A schema's name inside a `pattern` was wrapped into its regular expression, which then took other values. A property named like the schema became the key `z.lazy(() => NodeSchema):`. Regular expression literals, comments, property names after `.`, and object keys are now left as they are (#646).
