---
'schema-truth': patch
---

Report a required key's `x-required-message` when the key is missing on the Effect target. A struct reports a missing key with the `messageMissingKey` of the key's annotations, never with a message of the key's schema, so `{}` got `Missing key`. The message is read on the key's schema, on the definition its `$ref` names, or on a member of its `allOf`, as on the Valibot target. ArkType and TypeBox have no message of their own for one key left out, so they keep their own text, and the README says why (#637).
