# <type>: <summary>

<One paragraph: what changed and why. Link the ticket or feature file.>

## Changes
- <Key change>

## How to verify
1. <Step a reviewer can follow>

## Evidence
- Tests: <command → result>
- Accessibility: <axe result / keyboard path checked — or, on mobile, semantics + 130 % text test, TalkBack/VoiceOver pass>
- Performance: <Lighthouse or web-vitals numbers, before → after — or, on mobile, release build on the low-end device>
- Screenshots / preview: <links>

## Deliberate simplifications
- `path/to/file:LINE` — <what was simplified>; extend when <trigger>

## Risk
<low | medium | high> — <why, and what the rollback is>

## Chain
<If part of chained PRs: previous PR → this → next PR / final tracker>
