# PR5 Team Report

**Team 14:** Carissa Chen, Julian Saquic, Mehla Abebe, Zachary Soriano

---

## 1. Feature Scope

**Feature Summary:** Detect overlapping days and meeting times between courses in a student's my.SDSU shopping cart and their currently enrolled classes, displaying conflict warnings directly inside the Aztec Schedule Sync extension popup.

**User Story:** As an SDSU student planning my classes, I want to detect overlapping days and meeting times between courses in my shopping cart and my currently enrolled classes, so that I can avoid time conflicts before attempting to enroll.

**Related PR4 Feature Issue:** https://github.com/preipolska3398-code/SDSU-Class-Cart-Visualizer/issues/88

### Acceptance Criteria (Yes/No Testable)
1. When a student has an enrolled class (e.g., `CS 370`, `MW 2:00PM - 3:15PM`) and adds a shopping cart class with an overlapping day and time (e.g., `CS 450`, `MW 2:30PM - 3:45PM`), does the popup display a clear time-conflict warning on the `CS 450` card identifying the conflicting enrolled course? **(Yes / No)**
2. When a shopping cart class meets on non-overlapping days or times (e.g., `CS 460`, `TTh 2:00PM - 3:15PM`) or has an unscheduled/TBA meeting time (`CS 490`, `TBA`), does the popup render without showing a false conflict warning or throwing runtime errors? **(Yes / No)**
3. When a student has no enrolled classes or has not yet loaded their enrolled schedule data, does the extension still display shopping cart classes and Rate My Professors links normally with an informative status message rather than crashing? **(Yes / No)**

### In Scope
* Scraping currently enrolled class names, days, and meeting times from my.SDSU (`cmsweb.cms.sdsu.edu`).
* Parsing day codes (e.g., `M`, `T`, `W`, `Th`, `F`) and 12-hour time ranges (`AM`/`PM`) into comparable intervals.
* Detecting day-and-time overlaps between shopping cart courses and enrolled courses.
* Displaying clear conflict warnings and conflicting course details in `popup.html` / `popup.js`.
* Unit and regression tests under `tests/` covering overlap detection, non-overlapping times, and `"TBA"` / missing schedule strings.

### Out of Scope
* Detecting time conflicts *between* two courses that are both in the shopping cart (cart-to-cart conflicts).
* Scraping or checking conflicts from the my.SDSU Class Search results page.
* Exporting schedules to external calendars (Google Calendar, `.ics` files) or automated enrollment/registration actions.
* Calculating walking time or building distance between back-to-back classes.

*(Any requested addition outside the In Scope list above must go through our Change Control process.)*

---

## 2. Top Risks

1. **JS-R01 — PeopleSoft DOM & View Visibility for Enrolled Classes in `content.js` (Exposure: 2.60 days | P: 0.65, Impact: 2, Cost: 4 days | Owner: Julian Saquic):**  
   *Why it ranks in the current top three:* `content.js` currently scrapes shopping cart elements from the active tab's DOM, whereas PeopleSoft renders currently enrolled classes under different element IDs or on a separate sub-tab. Because every downstream module (`scheduleConflict.js` and `popup.js`) depends on receiving valid enrolled course data, failing to extract enrolled schedules would block the entire feature.

2. 2. **RJS-R02 — Fragile Schedule String Formats and Multi-Session Course Rows (Exposure: 1.50 days | P: 0.50, Impact: 2, Cost: 3 days | Owner: Julian Saquic):**  
   *Why it ranks in the current top three:*  SDSU PeopleSoft schedule cells may combine meeting days, start and end times, multiple locations, and irregular or multi-session formats in one string. Because `content.js` must extract this information and pass it to `scheduleConflict.js`, inconsistent schedule strings could fail to parse correctly, produce false conflict warnings, miss actual conflicts, or cause uncaught runtime errors. 

3. **ZS-R2 - Teammates build against different component interfaces (Exposure: 1.00 days | P: 0.50, Impact: 3, Cost: 2 days | Owner: Zachary Soriano):**
   *Why it ranks in the current top three:* Scraping, conflict detection, and popup warnings are assigned to different teammates. If we choose incompatible field names or return types, the components could pass their individual tests but fail when connected, requiring coordinated rework. Its exposure is third highest in the current risk register. Zachary will coordinate shared input/output examples and an early integration check, watching for incompatible fields or return types. If a mismatch occurs, he will coordinate the interface decision, estimate the rework, and update the register. ZS-R1, the back-to-back comparison risk, currently ranks below it at 0.40 days of exposure.

---

## 3. Change Control

Record each change request into a github issue and describe the intended behavior, why it is important/needed, and any acceptance criteria it would change. Component owners that are effected may estimate the extra work in days. Team reviews estimate ad decides to approve or reject the request, recording the decision inside of the issue. Any approved changes we update the scope, build plan, risk register, and any calculations for probabilities, costs, and exposures.


## 4. Board Snapshot
![Screenshot](./screenshots/board.png)


## 5. Build Plan

### Julian Saquic - Enrolled Schedule Scraping
I will update `content.js` (and `manifest.json` if `chrome.storage.local` permissions are needed) to extract currently enrolled course names, days, and meeting times from my.SDSU (`cmsweb.cms.sdsu.edu`) alongside the existing shopping cart scraper. If PeopleSoft renders the enrolled schedule on a separate view or tab from the shopping cart, I will cache the parsed enrolled classes in `chrome.storage.local` so the popup can retrieve them reliably without losing state. I will coordinate the exact course object schema with Zachary before integration so our scraped schedule strings pass cleanly into `scheduleConflict.js`, and I will export pure scraping helper functions so Carissa can run fixture-based unit tests (`npm test`) ahead of the December 10 deadline

### Zachary Soriano - Time-Range Parsing and Conflict Logic

I will implement `scheduleConflict.js` to convert supported day codes and AM/PM time ranges into comparable meeting intervals and identify overlaps between shopping-cart and enrolled courses. I will compare only meetings on shared days and use strict time comparisons so back-to-back classes are not flagged as conflicts. I will coordinate the input fields and conflict-result format with the scraping and popup owners before integration. My checks will cover real overlaps, different meeting days, back-to-back classes, identical intervals, contained intervals, and TBA or missing schedules; schedules that cannot be checked will be represented explicitly for the popup's status messaging. I will provide the agreed conflict details to the popup owner and work with the regression-test owner to verify the integrated behavior before the build deadline.

### Mehla Abebe – Popup Conflict Warning UI
- I will build the frontend portion of the scheduling-conflict message while ensuring that it does not disrupt the current popup layout. The message will include links that direct users to useful next steps, improving the user experience when a schedule conflict occurs. The information will be organized and readable rather than displayed as a continuous list of links and details.

### Carissa Chen - Edge-Case Messaging and Regression Tests

I will write regression tests that run the real scraping code on saved my.SDSU pages (cart and enrolled schedule, with personal info removed), covering a normal cart, an empty cart, a TBA class, and a known conflict pair, once Julian exports the scraping helpers. I will also add popup status messages for edge cases, like when enrolled classes can't be loaded, so students don't see a false "no conflicts." I will coordinate the messages with Mehla and run the full test suite after every merge before Dec 10.
