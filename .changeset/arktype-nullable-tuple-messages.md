---
'schema-truth': patch
---

ArkType: a message reaches the value it is written for.

- A nullable node's `x-error-message` is reported for a value of the wrong kind. `{ type: ['array', 'null'], 'x-error-message': 'bad' }` given `5` said "must be an object or null"; it now says "must be bad (was a number)". The elements and the narrows under it keep their own messages.
- A closed tuple's `x-unevaluatedItems-message` is reported for its length only. A value that is no array reports `x-error-message` (or ArkType's own "must be an array"), not the unevaluated-items message.

Both are set with ArkType's `problem` configuration on the node, so the inferred types do not change.
