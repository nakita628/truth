---
'schema-truth': patch
---

On the string wire (query, header, path and cookie parameters), an enum that mixes strings, numbers and booleans now reads each text as its member in Zod, Valibot, ArkType and Effect: `"1"` becomes `1` in `enum: ['none', 1, 2, 'latest']`, while a text a string member spells stays that string. Before, those members never matched wire text, and Valibot's text default (`'1'`) did not type-check against the literal union (#217). Each member is read from its exact text (`"1"`, `"true"`), not from the other spellings the all-number and all-boolean paths take (`"1.0"`, `"yes"`).
