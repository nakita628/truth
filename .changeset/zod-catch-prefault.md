---
'schema-truth': patch
---

Zod reads `x-catch` and `x-prefault` values as it reads a `default`: text is read for the node's type (`'7'` on an integer is `7`, and `7n` on a 64-bit one), and a value the node does not take is left out. Digit text on a 64-bit integer was written as a string, which did not type-check.
