# IDP demo UX review — 2026-07-18

## Scope

Combined UX and screenshot-based accessibility review of the full identity transaction: entry, request validation, session resolution, policy evaluation, claims construction, session governance, artifact inspection, and completion.

## Verdict

The core is strong: clear visual hierarchy, credible content, progressive transaction artifacts, and a particularly effective interactive policy step. The highest-impact gap is completion: “Complete transaction” silently returns to the opening screen, so the experience loses closure and the user's accumulated result.

## Priorities

1. Add a distinct completion summary with outcome, assurance level, claims released, session lifetime, and restart/download actions.
2. Make the educational story explicit at each transition: “input → decision → artifact created,” including a small “what changed” cue.
3. Preserve and expose the user’s selected policy scenario when moving forward; make the step-up action itself visible rather than implied.
4. Reduce low-contrast disabled and supporting text, especially in the stepper and artifact rail.
5. Clarify whether approved-scope checkboxes are editable controls or a read-only explanation.
6. Improve artifact dialogs with copy controls, field labels, and next/previous artifact navigation.

## Steps

1. Entry — Healthy. Strong promise and CTA; could set clearer expectations about duration and interactivity.
2. Request validation — Healthy. Strong input/evidence structure; artifact inspection is useful but lacks copy or guided interpretation.
3. Session resolution — Healthy. Clear cards; relationship between AAL1 and the next policy decision could be more explicit.
4. Policy evaluation — Strongest step. Scenario controls create understanding; the resulting authentication step is described but not enacted.
5. Claims construction — Mostly healthy. Good minimization story; checkbox affordances make read-only versus editable behavior unclear.
6. Session governance — Healthy but dense. Strong lifecycle framing; hierarchy competes between lifecycle, summary cards, and artifact rail.
7. Completion — Needs work. The CTA returns directly to entry with no success confirmation, recap, or retained output.

## Accessibility evidence limits

Screenshots and the accessibility tree showed labeled controls, button pressed states, a named dialog, and semantic headings. Full keyboard order, focus trapping/restoration, Escape behavior, screen-reader announcements, zoom/reflow, and measured color contrast still require dedicated testing.
