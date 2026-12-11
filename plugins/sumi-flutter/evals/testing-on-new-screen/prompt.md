---
tags: [trigger]
runs: 3
max_turns: 4
allowed_tools: [Read, Glob, Grep, Skill]
---

My Flutter app stores everything in SQLite with sqflite. I just added a settings screen. How should I test it so the test uses the real app state, and checks it still works with large system text?
