---
'schema-truth': patch
---

Effect: an object with no properties is `Schema.Record(Schema.String, Schema.Unknown)`, which refuses a string, a number, a boolean and an array. It was `Schema.Struct({})`, which takes them.
