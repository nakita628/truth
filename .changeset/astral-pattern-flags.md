---
'schema-truth': patch
---

Match literal characters above U+FFFF as code points in string and object key patterns. A range such as `[😀-😂]` now loads and checks its endpoints correctly.
