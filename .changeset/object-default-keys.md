---
'schema-truth': patch
---

An object `default` beside an `allOf`, `anyOf` or `oneOf` keeps the keys every part of the schema declares, and so does one on an `allOf` of objects. Only the keys of one part were kept, so the output had a type error or the default was left out. A default that lacks a key one of the parts requires is dropped.
