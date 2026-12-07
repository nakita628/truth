---
'schema-truth': patch
---

- **Effect, `additionalProperties` beside a combinator:** a refused key reports `x-additionalProperties-message`, else the node's `x-error-message`, and the message is emitted once. The copy inside `Schema.is` never surfaced.
