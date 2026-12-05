# mskills

Agent skills. Invoke one with `/mskills-<name>`.

| Name | Command | Does |
|---|---|---|
| [missing-essentials](missing-essentials/SKILL.md) | `/mskills-missing-essentials` | Walks the code from the entry to the result, then implements only the missing essentials of the project or of one named feature |
| [video](video/SKILL.md) | `/mskills-video` | Studio-grade institutional and product videos: brief, script and storyboard from film, advertising and multimedia-learning research, built and rendered with Remotion in 16:9, 9:16 and 1:1, reviewed against a studio checklist. Tuned first for ucast.me |
| [bug-hunt](bug-hunt/SKILL.md) | `/mskills-bug-hunt` | Finds where bugs are likely (complexity, missing tests, risky structure), then writes a failing test for each suspected bug before reporting it; fixes only on request |

## Origin

bug-hunt is the default bug-hunting skill. It comes from Chris Allen Lane's [claude-swe-workflows](https://github.com/chrisallenlane/claude-swe-workflows): [`skills/bug-hunt` at commit `20f50d4a`](https://github.com/chrisallenlane/claude-swe-workflows/tree/20f50d4a/skills/bug-hunt) (v10.1.0, MIT, license in [`bug-hunt/LICENSE`](bug-hunt/LICENSE)). This copy reads the rules of the project it runs in, opens no tickets and commits nothing by itself. To update it, compare with that folder upstream and move the commit in these links.

## Install

Install by linking the skill folder into the agent skills directory under the command name:

```bash
ln -s /path/to/mskills/missing-essentials ~/.agents/skills/mskills-missing-essentials
ln -s ~/.agents/skills/mskills-missing-essentials ~/.claude/skills/mskills-missing-essentials
```

bug-hunt also ships two agent definitions in `bug-hunt/agents/`. Link them into `~/.claude/agents/` to get the `swe-bug-assessor` and `swe-bug-hunter` agent types; without them the skill runs general-purpose agents that read those files.

```bash
ln -s /path/to/mskills/bug-hunt ~/.agents/skills/mskills-bug-hunt
ln -s ~/.agents/skills/mskills-bug-hunt ~/.claude/skills/mskills-bug-hunt
ln -s /path/to/mskills/bug-hunt/agents/swe-bug-assessor.md ~/.claude/agents/swe-bug-assessor.md
ln -s /path/to/mskills/bug-hunt/agents/swe-bug-hunter.md ~/.claude/agents/swe-bug-hunter.md
```

video defers Remotion API details to Remotion's official skills; install them too:

```bash
ln -s /path/to/mskills/video ~/.agents/skills/mskills-video
ln -s ~/.agents/skills/mskills-video ~/.claude/skills/mskills-video
npx skills add remotion-dev/skills -g -y
```

A session that is already open does not load a skill added after it started.
