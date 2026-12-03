# Mehla Abebe

### MA-R1: my.SDSU already provides class-conflict warnings

- **Category:** Business
- **Risk (CTC):** Given that my.SDSU already informs students when a shopping cart class conflicts with an enrolled class, then there is concern that the new feature may not provide additional value to users.
- **Basis:** For example, if a student is enrolled in CS 450 from Monday and Wednesday, 9:30 AM–10:45 AM, and tries to enroll in CS 150 during the same time, my.SDSU displays a message stating, “You cannot add this class due to a time conflict with Class (CS 450). Choose another class.” The system then prompts the student to return to the class search or results page. Stakeholders may question the purpose of the new feature if my.SDSU already provides the same warning, resulting in wasted time, money, and resources.

### MA-R2: Small time gaps are incorrectly treated as conflicts

- **Category:** Technical
- **Risk (CTC):** Given that two classes can end and begin only a few minutes apart, then there is concern that the time parser may round or ignore the minutes and incorrectly display a conflict warning for classes that do not overlap.
- **Basis:** For example, Class A may meet from 10:30 AM–11:45 AM and Class B may meet from 11:50 AM–12:45 PM. These classes have a five-minute gap and should not be reported as conflicting. However, the time parser could incorrectly treat them as overlapping if it rounds the times or ignores the minutes.

## Part 3: Size the Risks

| Risk ID | Probability (0-1) | Impact | Cost (days) | Exposure = Probability x Cost |
|---|---|---|---|---|
| MA-R2 | 0.40 | 2 - Critical | 2 | 0.40 x 2 = 0.80 days |
| MA-R1 | 0.60 | 4 - Negligible | 1 | 0.60 x 1 = 0.60 days |

MA-R1: MA-R1 has a negligible impact because adding an existing feature could waste resources but would not be detrimental to the overall system. It would take approximately one day to confirm with stakeholders whether the feature is necessary. They may choose to remove it unless it provides a special function that my.SDSU does not offer.

MA-R2: MA-R2 has a critical impact because it might lead students to believe they cannot enroll in a class due to a scheduling conflict when there is actually a small time gap. It should not take too long to fix as long as the necessary tests are applied to ensure that the time parser does not round or ignore the minutes.

## Part 4: Plan RMMM

### MA-R1: my.SDSU already provides class-conflict warnings

- **Owner:** Mehla Abebe
- **Response:** Mitigate
- **Mitigation:** Before building the feature, review my.SDSU's existing scheduling-conflict warning and identify what information or assistance it does not provide users.
- **Monitoring:** Compare the extension's conflict warning with my.SDSU's warning. The trigger is the extension providing the same message without adding useful information.
- **Management:** If the feature duplicates my.SDSU's behavior, propose an additional benefit, such as routing to the drop classes section to drop an enrolled class to add the new one. 
- **Status:** Open

### MA-R2: Small time gaps are incorrectly treated as conflicts

- **Owner:** Mehla Abebe
- **Response:** Mitigate
- **Mitigation:** Create test cases using classes with small gaps between their meeting times. Include boundary cases to verify that the feature does not incorrectly flag non-overlapping schedules.
- **Monitoring:** Run the boundary tests before merging the feature. The trigger is a schedule with a small time gap being reported as a conflict or a related test failing.
- **Management:** Review the time-parsing and conflict-detection logic to confirm that it preserves the minutes and does not round or discard them. tests.
- **Status:** Open

## AI Disclosure

- Chat GPT was used to improve the grammar and format as well as understand assignment requirements. 