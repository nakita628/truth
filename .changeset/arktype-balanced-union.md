---
'schema-truth': patch
---

ArkType: a long union inside a `scope` type-checks. Its members were joined one bracket per member (`[[[a,"|",b],"|",c],"|",d]`), which nests as deep as the union is long, and TypeScript gave up on a large cyclic discriminated `oneOf` with TS2589 ("Type instantiation is excessively deep"). The members are now halved (`[[a,"|",b],"|",[c,"|",d]]`), so 26 members are 5 brackets deep, not 25. A union reads the same however its members are grouped.
