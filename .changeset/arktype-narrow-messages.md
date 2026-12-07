---
'schema-truth': patch
---

- **ArkType, default numeric messages:** when another numeric keyword has its own message, a bound without one now reads `must be at least 1` / `must be a multiple of 2`, not `must be must be >= 1`. `ctx.mustBe` already writes the leading "must be".
