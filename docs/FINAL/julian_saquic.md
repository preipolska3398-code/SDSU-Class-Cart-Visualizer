# Julian Saquic — Team 14

## 1. My Part

I built enrolled schedule scraping and session caching in `content.js` for [issue #96](https://github.com/preipolska3398-code/SDSU-Class-Cart-Visualizer/issues/96). The scraper extracts enrolled course names and normalized meeting schedules from SDSU's My Class Schedule view, caches them in `sessionStorage` across page navigation, and returns `enrolledClasses` alongside shopping cart data to `popup.js`.

## 2. My Code

Merged PR: https://github.com/preipolska3398-code/SDSU-Class-Cart-Visualizer/pull/105

## 3. My Tests

- [TC-96-01](../../tests/enrolledSchedule.test.js): PR5 acceptance criterion 1 — extract enrolled course names and schedules from the SDSU schedule DOM and cache them in `sessionStorage`.
- [TC-96-02](../../tests/enrolledSchedule.test.js): PR5 acceptance criterion 3 — return `null` when enrolled classes have not been loaded yet so the popup warns the student instead of assuming zero conflicts.
- [TC-96-03](../../tests/enrolledSchedule.test.js): PR5 acceptance criterion 1 — return cached enrolled classes when the student navigates from My Class Schedule to the Shopping Cart page.

Before implementation:

![Tests before implementation](screenshots/julian_saquic_test_before.png)

After implementation:

![Tests after implementation](screenshots/julian_saquic_test_after.png)

## 4. Full Suite

![Full test suite on main](screenshots/julian_saquic_full_suite.png)

## 5. My Risk

- **Risk ID:** JS-R01 — PeopleSoft DOM & View Visibility for Enrolled Classes in `content.js`.
- **Trigger:** Yes
- **Response:** Supported PeopleSoft's enrolled-class DOM selectors (`DERIVED_REGFRM1_DESCR20$` and `STDNT_ENRL_SSV2_DESCR$`), cached scraped enrolled courses in `sessionStorage` when visiting My Class Schedule so they remain available on the Shopping Cart tab, and returned `null` when uncached so `popupMessages.js` warns the user.
- **Status:** Closed in `docs/PR5/risk_register.md`.

## 6. AI Disclosure

Gemini to help organize sprint timeline as well as grammar check.
