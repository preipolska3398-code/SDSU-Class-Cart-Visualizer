# Zachary Soriano

### ZS-R1: Back-to-back classes are incorrectly flagged as conflicts

- **Category:** Technical
- **Risk (CTC):** Given that two classes can meet on the same day with one starting exactly when the other ends, then there is concern that my overlap calculation will treat the shared endpoint as an overlap and incorrectly warn students that a valid back-to-back schedule has a conflict.
- **Basis:** Even when both schedules are extracted and parsed correctly, using inclusive comparisons in the conflict calculation would flag adjacent time ranges. For this feature, classes that only share an endpoint should not count as overlapping.

### ZS-R2: Teammates build against different component interfaces

- **Category:** Project (people risk)
- **Risk (CTC):** Given that different teammates are responsible for scraping, conflict logic, popup warnings, and regression tests, then there is concern that we will independently choose different field names or return types for the data passed between components, causing integration rework and delaying the December 10 build.
- **Basis:** Our PR4 plan splits these connected pieces among four people. For example, the conflict logic could return an array of conflicting course IDs while the popup expects a single true-or-false value. Each component could work alone but fail when connected.

## Part 3: Size the Risks

| Risk ID | Probability (0-1) | Impact | Cost (days) | Exposure = Probability x Cost |
|---|---|---|---|---|
| ZS-R2 | 0.50 | 3 - Marginal | 2 | 0.50 x 2 = 1.00 days |
| ZS-R1 | 0.40 | 3 - Marginal | 1 | 0.40 x 1 = 0.40 days |

ZS-R2 has the higher exposure because an interface disagreement can require coordinated changes across several teammates' components and tests. ZS-R1 has marginal impact because it could discourage a student from choosing a valid schedule, but the comparison rule and its regression tests should take about one workday to correct.

The team will combine these estimates with everyone else's risks in `risk_register.md`, sort by exposure, and place the cutoff below the top three to five risks.

## Part 4: Plan RMMM

### ZS-R1: Back-to-back classes are incorrectly flagged as conflicts

- **Owner:** Zachary Soriano
- **Response:** Mitigate
- **Mitigation:** Document that sharing an endpoint does not count as a time conflict. Use the overlap rule `startA < endB && startB < endA` only for meetings on a shared day with valid, parsed time ranges. Add tests using already parsed times for adjacent classes (2:00-3:00 and 3:00-4:00), a one-minute overlap, identical intervals, and one interval fully inside another. Test each pair in both orders.
- **Monitoring:** Run these comparison tests on every pull request that changes conflict logic. The trigger is an adjacent pair being reported as a conflict, an actual overlap being missed, or a different result when the pair's order is reversed.
- **Management:** If a trigger occurs, record the failing pair in a bug issue, correct the comparison, and retain the pair as a regression case. Hold the conflict-logic change until all boundary cases pass. If already released, roll back the affected feature update until the corrected comparison passes those checks.
- **Status:** Open

### ZS-R2: Teammates build against different component interfaces

- **Owner:** Zachary Soriano
- **Response:** Mitigate
- **Mitigation:** Before implementing the connected components, write a shared example of the cart and enrolled-class inputs and the conflict result returned to the popup. Agree on field names and value types with the component owners. Connect one sample course through scraping, comparison, and display early in the sprint.
- **Monitoring:** Check each component pull request against the shared examples and review integration progress at team check-ins. The trigger is an incompatible field or return type, or a teammate being unable to connect their component because its required interface is undefined.
- **Management:** If the trigger occurs, bring the affected component owners together to choose one interface, document the decision, and update the incompatible components and tests. Estimate the remaining rework in days and update the risk register. If it threatens the December 10 build, bring a scope or schedule change to the team for a decision.
- **Status:** Open

**AI disclosure:** Used Codex to review the project code, PR4 feature plan and identify possible risks
