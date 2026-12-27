---
'schema-truth': patch
---

Effect: an `allOf` member that asks for a key, counts the keys or checks their names reads the object as it was sent. `{"allOf":[{"type":"object","properties":{"name":{"type":"string"}}},{"required":["code"]}]}` refused every object with a `code`, and a `maxProperties` or a `propertyNames` let an undeclared key through. A key asked for is part of the decoded object.
