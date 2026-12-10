# Carissa Chen, Team 14

## 1. My Part

I built the popup's edge-case messages for [issue #99](https://github.com/preipolska3398-code/SDSU-Class-Cart-Visualizer/issues/99). When enrolled classes can't be loaded, the popup now says conflicts weren't checked, so students don't read a missing warning as "no conflicts." When a class's meeting time is TBA, its card now says it can't be checked for conflicts.

## 2. My Code

Merged PR: https://github.com/preipolska3398-code/SDSU-Class-Cart-Visualizer/pull/103

- `popupMessages.js`: added `getEnrolledStatusMessage()` and `getScheduleNote()`
- `popup.js`: shows the enrolled-class status message above the class list and the TBA note on each class card

## 3. My Tests

All tests are in [tests/carissa-edge-messages.test.js](../../tests/carissa-edge-messages.test.js).

| Test | PR5 acceptance criterion |
|---|---|
| AC3: enrolled classes not loaded shows a status message | AC3: no enrolled data shows an informative message instead of failing silently |
| AC3: student with no enrolled classes is told there is nothing to check | AC3 |
| AC3: loaded enrolled classes show no extra message | AC3 |
| AC2: a TBA class gets a can't-be-checked note | AC2: a TBA class causes no false conflict or crash |
| AC2: a class that is partly TBA gets a partial note | AC2 |
| AC2: a normal class time gets no note | AC2 |

Before my code (4 of my tests fail):

![Tests before my code](screenshots/carissa_chen_test_before.png)

After my code (all pass):

![Tests after my code](screenshots/carissa_chen_test_after.png)

## 4. Full Suite

Full test suite on main after my PR merged:

![Full test suite on main](screenshots/carissa_chen_full_suite.png)

All 32 tests pass. No tests are failing.

## 5. My Risk

- **Risk ID:** CC-R1, regression tests never run the real code that reads classes off the my.SDSU page.
- **Did the trigger fire?** No. Since PR5, the class-reading and popup code changed in my PR #103 and Julian's PR #105, and both came with tests.
- **What I did:** Added tests for every popup change I made and checked that the full suite still passes with Julian's enrolled-class scraping merged. Julian's tests run the scraping code on a mock page, but the planned tests on saved real my.SDSU pages were not built before the deadline.
- **Final status:** Watching. The risk is still real until tests run the scraping code on saved pages.

## 6. AI Disclosure

Used Claude to help check the test output and format this file.
