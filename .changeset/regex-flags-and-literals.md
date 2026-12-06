---
'schema-truth': patch
---

Generated regexes compile with the flags their pattern needs: `u` for a literal character above U+FFFF (an emoji range) too, and a `\p{...}` pattern keeps `u` instead of silently matching the text `p{L}`. With `u`, the Annex B syntax it refuses (identity escapes like `\_`, a lone `]` or `{`, `\8`, an octal escape, `\B` in a class) is written as what it meant, so the pattern compiles. An escaped surrogate pair asks for `u` too. Regex literals escape only unescaped slashes, line terminators and a trailing backslash, and an empty pattern is `/(?:)/`. ArkType checks a `patternProperties` pattern that needs `u` beside an `allOf` in a narrow, since its regex keys take no flags, and no longer double-escapes a slash.
