---
'schema-truth': patch
---

Zod: the formats `creditCard`, `iban` and `currencyCode` are `z.creditCard()`, `z.iban()` and `z.currencyCode()`, so a wrong value is reported in Zod's words. A card number with spaces or hyphens between its digits is accepted, as in the Valibot output.
