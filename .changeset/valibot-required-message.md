---
'schema-truth': patch
---

Report a required key's `x-required-message` when Valibot finds the key missing. Valibot reports a missing key with the message of the object, never with the message of the key's schema, so the key got Valibot's default message. The object now takes the message of each required key that has one, also through a `$ref`; its other issues keep the message they had.
