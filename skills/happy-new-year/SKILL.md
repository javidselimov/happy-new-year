---
name: happy-new-year
description: New Year celebration. Shows terminal fireworks and a big "HAPPY NEW YEAR" banner, then greets the user. Use when the user says "happy new year", "yeni iliniz mübarək", "с новым годом", "feliz año nuevo", "bonne année" or any New Year greeting.
---

`scripts/fireworks.cjs` is a dependency-free Node animation. It opens one new fullscreen terminal window that plays ASCII fireworks and a "HAPPY NEW YEAR <year>" banner for about 12 seconds, then closes; any key closes it early. It makes no network calls and writes no files.

1. Run `node "<this skill's base directory>/scripts/fireworks.cjs"`. Add `--name "<name>"` if the user's first name is known.
2. Reply in the user's language with a short, warm New Year greeting, and say the fireworks opened in a new terminal window.
