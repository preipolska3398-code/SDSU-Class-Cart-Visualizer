# Carissa Chen

My part of the build is edge-case messaging and regression tests, so my risks come from that work.

### CC-R1: Regression tests never run the real scraping code

- **Category:** Technical (from the inherited code)
- **Risk (CTC):** Given that the inherited tests in `tests/content.test.js` only check hand-made objects and never run `getShoppingCartClasses()` on a real my.SDSU page, then there is concern that changes to `content.js` for enrolled-class scraping will break cart or schedule scraping without any test failing, and the bug will only show up in the popup.
- **Basis:** In PR3 I found that no test loads a my.SDSU page, so CI passes no matter what `content.js` reads. This sprint three of us will change code that depends on scraping (`content.js`, `scheduleConflict.js`, `popup.js`).

### CC-R2: Popup looks "conflict-free" when enrolled classes failed to load

- **Category:** Business
- **Risk (CTC):** Given that the popup only shows a warning when it finds an overlap, then there is concern that when enrolled classes fail to load (wrong page, logged out, or a scraping error), the popup shows no warning and students read that as "no conflicts" and try to enroll in a class that actually conflicts.
- **Basis:** This is the edge case behind acceptance criterion 3. A missing warning looks the same as a real "no conflict" unless the popup says the schedule could not be checked.

## Part 3: Size the Risks

| Risk ID | Probability (0-1) | Impact | Cost (days) | Exposure = Probability x Cost |
|---|---|---|---|---|
| CC-R1 | 0.50 | 2 - Critical | 2 | 0.50 x 2 = 1.00 days |
| CC-R2 | 0.40 | 2 - Critical | 1 | 0.40 x 1 = 0.40 days |

CC-R1 costs more because fixing it means saving my.SDSU pages as test fixtures, removing personal info, and writing tests that run the real scraping functions. CC-R2 is a smaller fix (one status message and its tests), but it is still Critical because a student could enroll in a real conflict.

## Part 4: Plan RMMM

### CC-R1: Regression tests never run the real scraping code

- **Owner:** Carissa Chen
- **Response:** Mitigate
- **Mitigation:** Save copies of the my.SDSU shopping cart and enrolled schedule pages as HTML fixtures in `tests/fixtures/`, with my name and student ID removed. Once Julian exports the scraping helpers, write tests that run them on those fixtures: a normal cart, an empty cart, a TBA class, and one known conflict pair. These run on every PR through our existing GitHub Actions workflow.
- **Monitoring:** Watch every PR that changes `content.js`, `scheduleConflict.js`, or `popup.js`. The trigger is a PR that changes scraping with no fixture test, or a fixture test that returns an empty class list.
- **Management:** If the trigger happens, block the merge, add the failing case as a fixture test, and ask the component owner to fix it before merging. If fixtures are not ready by Dec 10, run the acceptance criteria and my PR3 test CC-01 by hand in Chrome before the demo, and update the register.
- **Status:** Open

### CC-R2: Popup looks "conflict-free" when enrolled classes failed to load

CC-R2 is below the cutoff, so it does not need a full RMMM plan. I am watching it: the trigger is the popup showing cart classes with no warning and no status message while the enrolled class list is empty. My edge-case messaging work covers this case.

**AI disclosure:** Used Claude (Anthropic) to review the repo and our team's PR5 files, help word and size my risks, and draft my RMMM plan, which I reviewed and edited.
