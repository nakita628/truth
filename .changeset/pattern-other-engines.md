---
'schema-truth': patch
---

A `pattern` written for another regular-expression engine is read into the JavaScript one that means the same, where it used to be emitted as a literal that does not parse. A leading inline flag group (`(?i)`, `(?s)`, `(?m)`) becomes the flag, a Python named group `(?P<name>...)` becomes `(?<name>...)`, a Java property such as `\p{IsLetter}` becomes `\p{Letter}`, and a POSIX class such as `\p{Print}` becomes its ASCII characters. This applies to Zod, Valibot, Effect and ArkType; TypeBox's pattern string gets the group and the property, and keeps an inline flag as text.
