# Zachary Soriano — Team 14

## 1. My Part

I built schedule parsing and conflict detection for [issue #97](https://github.com/preipolska3398-code/SDSU-Class-Cart-Visualizer/issues/97). The code compares shopping cart courses with enrolled courses on shared days and uses strict time comparisons so back-to-back classes are not flagged as conflicts.

## 2. My Code

Merged PR: https://github.com/preipolska3398-code/SDSU-Class-Cart-Visualizer/pull/104

## 3. My Tests

- [TC-97-01](../../tests/scheduleConflict.test.js): PR5 acceptance criterion 1 — identify an enrolled course that overlaps a cart course, tested with a one-minute overlap across noon.
- [TC-97-02](../../tests/scheduleConflict.test.js): PR5 acceptance criterion 2 — avoid a false conflict for back-to-back classes.
- [TC-97-03](../../tests/scheduleConflict.test.js): PR5 acceptance criterion 2 — avoid a false conflict for classes several hours apart.

Before implementation:

![Tests before implementation](screenshots/zachary_soriano_test_before.png)

After implementation:

![Tests after implementation](screenshots/zachary_soriano_test_after.png)

## 4. Full Suite


![Full test suite on main](screenshots/zachary_soriano_full_suite.png)

## 5. My Risk

- **Risk ID:** ZS-R1 — back-to-back classes incorrectly flagged as conflicts.
- **Trigger:** No
- **Response:** Used strict time comparisons and tested back-to-back classes. Verify both course orders before finalizing this entry.
- **Status:** Closed in the risk register.

## 6. AI Disclosure

Codex to help digest instructions, write regex for parsing, suggest fixes/locating bugs, and formatting this file.
