---
'schema-truth': patch
---

On the string wire, an enum that mixes strings with 64-bit integers (`format: int64` or `uint64`) now reads each number member's text as the bigint its literal holds (`"2"` as `2n`) in Zod, Valibot, ArkType and Effect. Before, the text read as the number `2`, which the enum's `2n` literal refused, so the enum refused its own members, and in Valibot a missing parameter failed on the text default of such a member (#407).
