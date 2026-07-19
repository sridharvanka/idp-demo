# Next-iteration audit

## Scope

Primary desktop journey from the introduction through request validation, session resolution, policy evaluation, claims construction, and session governance. Captured from the locally running prototype on 2026-07-18.

## User goal

Help a casual visitor understand what an identity provider does during sign-in, why its decisions matter, and how evidence, policy, claims, and sessions relate.

## Overall verdict

The demo has a strong visual system, clear pacing, and a much better plain-language introduction than a typical identity explainer. Its next constraint is causal fidelity: several outputs appear without the visitor performing or observing the action that creates them. The next iteration should turn the current walkthrough into a small decision simulator.

## Steps

1. **Introduction — healthy.** Clear purpose, duration, five-step preview, and reassurance. The phrase “decision-maker behind the sign-in” gives newcomers an effective mental model.
2. **Request validation — healthy but passive.** The checks are legible, but every check passes and the visitor cannot learn how a malformed request is rejected.
3. **Session resolution — healthy but passive.** Identity, tenant, age, and assurance are clearly grouped. The relationship between the person’s sign-in and the resolved session remains abstract.
4. **Policy evaluation — needs causal follow-through.** The controls produce a visible AAL1/AAL2 decision, but choosing a step-up requirement immediately unlocks authentication evidence even though no authentication took place.
5. **Claims construction — needs rule enforcement.** The live token preview is effective. However, “groups” says it requires elevated claim policy and can still be enabled directly, weakening the lesson that policy constrains disclosure.
6. **Session governance — clear summary, limited interaction.** The lifecycle is understandable, but logout and revocation are described rather than demonstrated. The final action returns to the introduction without a recap of what changed.

## Recommended next build

Build an interactive **step-up and consequence path**:

- Let visitors choose a standard or privileged app and a known or unknown device.
- When policy requires AAL2, insert a simulated passkey challenge before claims are issued.
- Keep authentication evidence locked until that challenge succeeds.
- Add one safe failure branch, such as an invalid redirect URI or cancelled passkey, and show the transaction stop with a plain-language explanation.
- Enforce claim policy: make restricted claims unavailable until the relevant rule is satisfied, and explain why.
- End with a compact “what Northstar changed” recap comparing the initial session, new evidence, released claims, and governed session.

## Accessibility risks and limits

- Visible focus treatment is strong on the controls checked in this run.
- Disabled step labels and artifact rows appear low contrast and should be measured rather than judged from screenshots alone.
- The modal implementation needs keyboard focus trapping, focus return, and Escape-key testing; screenshots cannot confirm these behaviors.
- Responsive reflow, zoom behavior, screen-reader announcements for dynamic policy results, and full keyboard navigation were not verified in this desktop capture.

## Evidence

- `01-intro.png`
- `02-request.png`
- `03-session.png`
- `04-policy-default.png`
- `05-policy-stepup.png`
- `06-claims.png`
- `07-governance.png`
