# Design QA — Cause-and-Effect Simulator

- Source visual truth: `C:\Users\sridh\.codex\generated_images\019f77a8-ff89-7600-868e-95b5883aa24c\exec-67f5adde-5ad6-4f71-a54f-b5b5fa6e0e1e.png`
- Implementation screenshot: `C:\Users\sridh\Vibe Coding\IDP demo\simulator-final-1440.png`
- Combined comparison: `C:\Users\sridh\Vibe Coding\IDP demo\design-comparison-option-2-final.png`
- Viewport: 1440 × 1024 desktop
- State: privileged application, unknown device, AAL1 evidence, AAL2 required, passkey step-up not yet completed

**Findings**

- No actionable P0/P1/P2 mismatches remain.
- Typography: Archivo and JetBrains Mono preserve the source hierarchy, weights, uppercase metadata, wrapping, and compact UI labels.
- Spacing and layout: hero, two-column workbench, reasoning chain, decision strip, passkey action, and artifact rail align with the source composition. The implementation uses the existing 1180px Northstar shell, an intentional constraint inherited from Chapter 1.
- Colors and tokens: cream paper, white surface, emerald action/state color, pale blue evidence state, and warm amber policy state match the source direction and existing product tokens.
- Image and icon fidelity: the source contains no raster imagery. UI symbols use the existing Phosphor icon library; no placeholder imagery or handmade SVG/CSS icons were introduced.
- Copy and content: scenario, evidence, policy requirement, locked artifacts, and primary passkey action match the selected concept. Artifact timing is intentionally more causally accurate than the generated mock: audit and token outputs remain locked until successful step-up.

**Comparison history**

1. Initial pass — P2: scenario controls were rendered as segmented buttons rather than the compact dropdown controls shown in the source. Fix: replaced them with labeled native selects inside matched icon containers. Post-fix evidence: `design-comparison-option-2-final.png`.
2. Initial pass — P2: Chapter 2 could inherit the prior screen's scroll position. Fix: reset scroll to the top whenever the simulator opens. Post-fix browser evidence: `scrollY: 0` with the Chapter 2 title visible.

**Focused region comparison**

The full combined image keeps the controls, all three reasoning cards, decision strip, passkey action, and artifact rail readable at the same time, so a separate crop was not needed.

**Primary interactions tested**

- Completed Chapter 1 and entered Chapter 2.
- Changed application and device context through both controls.
- Applied safe defaults and observed the existing-session allow state.
- Opened and cancelled the passkey challenge; confirmed no token was issued.
- Retried and completed the passkey challenge; confirmed AAL2, token, authentication evidence, and audit artifacts unlocked.
- Confirmed the browser console contained no warnings or errors.

**Follow-up polish**

- P3: a future pass could add focus trapping and focus return to the passkey dialog.

**Implementation Checklist**

- [x] Match the selected visual hierarchy and controls.
- [x] Preserve the existing Northstar visual system.
- [x] Implement the causal scenario and passkey path.
- [x] Verify safe, cancelled, and successful outcomes.
- [x] Verify production build and browser console.

final result: passed
