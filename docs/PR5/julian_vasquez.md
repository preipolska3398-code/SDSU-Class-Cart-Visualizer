# Julian Saquic

## Identified Risks

### Risk 1: PeopleSoft DOM & View Visibility for Enrolled Classes in `content.js`
* **Risk (CTC):** Given that `content.js` currently only scrapes shopping cart elements (`DERIVED_SSR_FL_SSR_DESCR80$`) from the active tab's DOM and PeopleSoft renders the "My Class Schedule" / enrolled classes table under different element IDs (or on a separate sub-tab/iframe in `cmsweb.cms.sdsu.edu`), then there is concern that `content.js` will fail to locate or extract currently enrolled courses when the student is viewing their shopping cart, breaking schedule conflict detection.
* **Category:** Technical
* **Probability (P):** 0.65
* **Impact:** 2 (Critical)
* **Cost (days):** 4
* **Exposure:** 2.60 days

### Risk 2: Fragile Schedule String Formats & Multi-Session Course Rows
* **Risk (CTC):** Given that SDSU PeopleSoft schedule cells combine days, start/end times, and irregular formats, then there is concern that inconsistent schedule strings extracted by `content.js` will fail to parse cleanly into `scheduleConflict.js`, producing false conflict warnings or uncaught runtime errors.
* **Category:** Technical
* **Probability (P):** 0.50
* **Impact:** 2 (Critical)
* **Cost (days):** 3
* **Exposure:** 1.50 days

---

## RMMM Plan (Owned Risks Above Cutoff)

### Risk 1: PeopleSoft DOM & View Visibility for Enrolled Classes in `content.js`
* **Owner:** Julian Saquic
* **Response:** Mitigate
* **Mitigation (What I do now):** Inspect the live my.SDSU DOM structure for both the Shopping Cart and Enrolled Schedule views to map the exact table headers and element IDs; if enrolled classes are not present in the shopping cart DOM, use `chrome.storage.local` to cache the student's enrolled classes whenever they visit their Class Schedule tab so `content.js` and `popup.js` can access them reliably.
* **Monitoring (Trigger):** Inspecting the my.SDSU Shopping Cart page confirms that enrolled course rows are absent from the DOM, or unit tests against saved my.SDSU HTML fixtures return an empty `enrolledClasses` array.
* **Management (Contingency plan):** Implement a lightweight `chrome.storage.local` persistence step (adding `"storage"` back to `manifest.json`) that saves enrolled courses when the user opens "My Class Schedule" and prompts the user in `popup.js` to visit their schedule tab once if no cached schedule is found.
* **Status:** Open

### Risk 2: Fragile Schedule String Formats & Multi-Session Course Rows
* **Owner:** Julian Saquic
* **Response:** Mitigate
* **Mitigation (What I do now):** Standardize and trim scraped schedule strings in `content.js` using defensive cell indexing and agree on an explicit raw-data contract with Zachary (`scheduleConflict.js`) before coding, passing unscheduled (`"TBA"`), empty, or multi-line lecture/lab strings cleanly so they never throw exceptions.
* **Monitoring (Trigger):** Unit tests in `tests/` fail on `"TBA"`, multi-line lecture/lab schedule cells, or rows with missing columns, or `content.js` throws a `TypeError` when scraping sample my.SDSU HTML tables.
* **Management (Contingency plan):** Normalize unreadable or multi-session schedule strings into an explicit `"UNPARSABLE"` / `"TBA"` flag in `content.js` so `scheduleConflict.js` safely skips conflict checking on that row and `popup.js` shows a neutral "Schedule cannot be checked" note instead of crashing or showing false conflicts.
* **Status:** Open

---

## AI Disclosure
*Used an AI assistant (Gemini) to help format.
