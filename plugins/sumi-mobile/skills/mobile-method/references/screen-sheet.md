# <Screen name>

<!-- contract/screens/<screen-slug>.md — approved before any code. Delete hints as you fill it. -->

**Purpose:** <one sentence: what this screen is for and for whom.>
**Design:** <link to the frame in the design canvas> · captures: `<path>`
**Status:** draft | approved | built (reference) | ported | parity checked

## Data
| Reads | Writes |
|---|---|
| <table / collection / query / function> | <what and when> |

## States
| State | What the user sees | How to reach it in a test |
|---|---|---|
| Loading | | |
| Empty / first use | | |
| Error | | |
| Offline | | |
| With content | | |

## Copy
| Key | Text |
|---|---|
| `<screen>.title` | |

## Analytics events
- `<event_name>` { <params> } — when

## Native behavior
| | Android | iOS |
|---|---|---|
| Back / dismiss | | |
| Gestures and haptics | | |
| Permissions asked here | | |
| Screen reader order and labels | | |
| Text at 130 % | | |

## Acceptance criteria
Each one names the test or flow that proves it.
- [ ] <criterion> — `test/ui/<file>_test.dart: "<test name>"` | `.maestro/<flow>.yaml`
- [ ] Project common criteria (mobile a11y and performance)

## Parity note
<What differs between platforms on purpose, and why. "None" is a valid answer.>
