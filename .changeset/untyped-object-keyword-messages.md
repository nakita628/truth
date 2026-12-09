---
'schema-truth': patch
---

A node with no `type` whose keywords read an object's keys (`minProperties`, `dependentRequired`, `if` / `then`, ...) reports a keyword's own `x-<keyword>-message` in every target, and its `x-error-message` for a keyword with none. Before, only `x-error-message` was reported, and TypeBox left the per-keyword messages out of an object with no `properties`.
