# happy-new-year

![Happy 2027](happy.jpeg)

Agent skill for Claude Code: say "happy new year" and get terminal fireworks with a rainbow **HAPPY NEW YEAR** banner. A new terminal window opens with the show, then Claude greets you.

**Topics:** `agent-skills` · `claude-code` · `claude-skill` · `skills-sh` · `new-year` · `happy-new-year` · `fireworks` · `terminal-animation` · `ascii-art` · `nodejs`

## Demo

![Terminal fireworks demo](demo.gif)

## Install

```bash
npx skills add javidselimov/happy-new-year
```

Then in Claude Code type: `happy new year`

Or, if you have the [find-skills](https://skills.sh/) skill, ask Claude: `install the javidselimov/happy-new-year skill`

## Try the effect without Claude

```bash
node skills/happy-new-year/scripts/fireworks.cjs --play --name You
```

Any key closes the window early. Needs Node.js only (no dependencies). Works on Windows, macOS and Linux desktops.

## Token cost

The skill body is ~100 tokens; the script prints one line back. Claude never reads the script.
