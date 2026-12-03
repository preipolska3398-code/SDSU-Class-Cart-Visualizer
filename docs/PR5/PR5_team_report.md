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
   *Why it ranks highest:* `content.js` currently scrapes shopping cart elements from the active tab's DOM, whereas PeopleSoft renders currently enrolled classes under different element IDs or on a separate sub-tab. Because every downstream module (`scheduleConflict.js` and `popup.js`) depends on receiving valid enrolled course data, failing to extract enrolled schedules would block the entire feature.

2. 

---

## 3. Change Control
