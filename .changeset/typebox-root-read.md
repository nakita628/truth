---
'schema-truth': patch
---

TypeBox: write a document whose definition refers to the root as one `Type.Cyclic` map. The
definition read the root's `const` before it was declared, so the module did not load (`Cannot access
'AnimalSchema' before initialization`).
