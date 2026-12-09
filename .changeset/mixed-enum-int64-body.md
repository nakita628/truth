---
'schema-truth': patch
---

Zod, Valibot, Effect and ArkType: an enum that mixes strings with 64-bit integers takes its integer members from a JSON value. `{ type: ['string', 'integer'], format: 'int64', enum: ['none', -1, 2] }` wrote its members as bigint literals but read nothing into them, so the body `{ "rank": 2 }` was refused. A number is now read as the bigint member it equals, and so are its digits (`"2"`) where no string member spells them, which is what the string wire and an all-number 64-bit enum already take.
