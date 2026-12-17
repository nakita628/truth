---
'schema-truth': minor
'oas-truth': minor
---

Read a property of an object emitted with `paramIn` as the media type the `properties` option gives it: `properties: { filter: { contentType: 'application/json' } }` parses that property's text as JSON before checking it, as `contentType` does for the root, while the other properties are still read from text. A host that gathers the parameters of one location into one object, one of them given by `content`, can now check that one too. oas-truth's `toExpression` takes the `properties` option and hands it on.
