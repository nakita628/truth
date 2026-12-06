---
'oas-truth': patch
'schema-truth': patch
---

Never overwrite an explicit discriminator `mapping` entry: a key whose target is in another document (`Foo: other.yaml#/Foo`) now stays as written, and a cycle member or renamed member whose name spells it gets no value of its own, as for a key that resolves here (#74).
