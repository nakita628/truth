---
'schema-truth': patch
---

A 64-bit integer default keeps its digits when the text is padded, carries a leading `+` or ends in an integral `.0` (`' 9223372036854775807'` was read through a number and written as `9223372036854775808n`). An `int64` or `uint64` default outside the format's range is left out however it is written: `'-1'` or `-1` on a `uint64`, and a JSON number such as `1e19` on an `int64`.
