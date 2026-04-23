# Miro Board — User Journey Outline

Use the free **Miro "User Journey"** template. Fill each swimlane with the content below. You'll walk the interviewers through this, so keep copy tight — Miro sticky notes are for pointing at, not for reading out loud.

---

## 1. Persona

**Name:** Noah Patel
**Role:** SDE1, backend
**Team:** Payments API
**Reports to:** Rina Kapoor
**Context in 1 line:** Ships steadily but occasionally leaves bugs in prod. Not sure whether to slow down or change how he works.

---

## 2. Scenario (one sentence)

> Noah opens the productivity tool on Monday morning to understand last month's performance before his 1:1 with Rina on Wednesday.

---

## 3. Journey Phases (swimlane)

### Phase 1 — Orient
**Action:** Opens the tool, lands on the IC view.
**Thought:** "What does the tool think of my month?"
**Feeling:** 🤔 curious, slightly defensive
**Touchpoint:** Header + developer selector (pre-loaded to himself)

### Phase 2 — Scan the numbers
**Action:** Eyes go to the 5 metric cards.
**Thought:** "Cycle time 5.4 days feels high. Bug rate 50% looks alarming."
**Feeling:** 😬 anxious about the bug number
**Touchpoint:** 5 metric cards with peer-comparison bars

### Phase 3 — Read the story
**Action:** Reads the pattern badge ("Quality watch") and 3-sentence narrative.
**Thought:** "Oh — the tool is saying my review wait is the real issue, not the bug itself."
**Feeling:** 😌 relief, starting to see the pattern
**Touchpoint:** Interpretation panel

### Phase 4 — Pick an action
**Action:** Reads Next Steps. Priority 1 is "Add targeted quality safeguard for BUG-001."
**Thought:** "Write a regression test for the test-gap bug. That's concrete. I can do it today."
**Feeling:** 💡 clear-headed
**Touchpoint:** Next Steps panel (numbered, ranked)

### Phase 5 — Prepare for 1:1
**Action:** Glances at trend chart + supporting signals. Notes avg review wait = 27h.
**Thought:** "I'll bring up the review-wait number in the 1:1 — it's a team dynamic, not just me."
**Feeling:** 💪 prepared, not defensive
**Touchpoint:** Trend chart + Supporting Signals panel

---

## 4. Pain Points → Solutions (pair each)

| Pain point                                          | How this MVP addresses it                                           |
|-----------------------------------------------------|---------------------------------------------------------------------|
| "Numbers on a dashboard don't tell me what to fix." | Rule-based interpretation engine → named pattern + narrative.        |
| "I don't know what's my fault vs the team's flow."  | Peer-comparison bar on every card + review-wait exposed separately.  |
| "Advice from AI tools feels generic."               | Every next step cites the specific signal that triggered it.         |
| "I feel judged by metrics."                         | Headlines are warm ("shipped 2 PRs — in line with team"), not punitive. |

---

## 5. Opportunities / Post-MVP ideas

1. **Retro integration** — when a next step is marked done, track whether the metric improved next month.
2. **Peer learning** — "3 devs on your team have sub-10h review wait. See how they do it."
3. **Manager-side nudges** — when the same pattern appears across 3+ devs, escalate to the manager view.
4. **LLM polish layer** — rules still decide; LLM just reworks the narrative to sound less templated.

---

## 6. Success Metrics (how do we know it works?)

- % of sessions where the user clicks into a "Next Step" detail (engagement)
- Self-reported: "Did this feel more actionable than [existing dashboard]?" (trust)
- Delta in team-average cycle time / bug rate over 3 months (outcome)

---

## Layout suggestion

Top row: **Persona · Scenario**
Middle row: **Phases 1 → 5** (5 swimlanes)
Bottom row: **Pain Points / Opportunities / Success Metrics** (3 columns)

Use sticky-note colors to match severity: yellow for neutral, pink for pain points, green for solutions, blue for opportunities.
