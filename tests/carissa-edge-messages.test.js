// Issue #99: edge-case messages in the popup (Carissa Chen)
const test = require("node:test");
const assert = require("node:assert");
const {
    getEnrolledStatusMessage,
    getScheduleNote
} = require("../popupMessages.js");

//PR5 acceptance criterion 3: no enrolled data -> informative status message, not silence
test("AC3: enrolled classes not loaded shows a status message", () => {
    assert.equal(
        getEnrolledStatusMessage(undefined),
        "Your enrolled classes couldn't be loaded, so conflicts weren't checked. Open My Class Schedule on my.SDSU, then try again."
    );
});

test("AC3: student with no enrolled classes is told there is nothing to check", () => {
    assert.equal(
        getEnrolledStatusMessage([]),
        "No enrolled classes found, so there are no conflicts to check."
    );
});

test("AC3: loaded enrolled classes show no extra message", () => {
    assert.equal(
        getEnrolledStatusMessage([{ className: "CS 370", schedule: "MW 2:00PM - 3:15PM" }]),
        ""
    );
});

//PR5 acceptance criterion 2: TBA meeting time -> clear note instead of a false conflict
test("AC2: a TBA class gets a can't-be-checked note", () => {
    assert.equal(
        getScheduleNote("TBA"),
        "Meeting time is TBA, so this class can't be checked for conflicts."
    );
});

test("AC2: a class that is partly TBA gets a partial note", () => {
    assert.equal(
        getScheduleNote("Wednesday 2:00PM to 3:15PMTo be Announced"),
        "Part of this meeting time is TBA, so that part can't be checked for conflicts."
    );
});

test("AC2: a normal class time gets no note", () => {
    assert.equal(getScheduleNote("Monday Wednesday 7:00PM to 8:15PM"), "");
});
