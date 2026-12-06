---
'schema-truth': patch
---

Generated regexes compile with the flags their pattern needs: `u` for a literal character above U+FFFF (an emoji range) too, and a `\p{...}` pattern keeps `u` instead of silently matching the text `p{L}`. With `u`, an identity escape it refuses (`\_`, `\'`) is written as the character it meant, so the pattern compiles. Regex literals escape only unescaped slashes and escape line terminators. ArkType checks a `patternProperties` pattern that needs `u` beside an `allOf` in a narrow, since its regex keys take no flags, and no longer double-escapes a slash.
