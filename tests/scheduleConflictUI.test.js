const test = require("node:test");
const assert = require("node:assert/strict");

//fake browser document
global.document = {
    addEventListener() {}
};

const fakeEnrolledClass = {
    className: "CS 370",
    schedule: "MW 2:00PM - 3:15PM"
};
const overlappingShoppingCart = {
    className: "CS 250",
    schedule: "MW 2:30PM - 3:45PM"
};
const noConflictShoppingCart = {
    className: "CS 210",
    schedule: "MW 5:30PM - 6:45PM"
};
const conflictResult = {
    checkable: true,
    conflicts: [fakeEnrolledClass]
};
const noConflictResult = {
    checkable: true,
    conflicts: []
};
/* Test-1 Does the UI display the necessary warning when a schedule
conflict happens?  Does it also show the shopping cart and the enrolled classes
that are inconflict with the date and time ?
*/
test(
    "Checks UI behavior for an overlapping schedule conflict",
      () => {
        //export createConflictWarning from popup.js
        const { createConflictWarning } = require("../popup.js");

        //feed an overlapping input and call function 
        const warning = createConflictWarning
        (
            overlappingShoppingCart,
            conflictResult
        );

        // search for conflict message 
        assert.match(warning, /conflict/i);
        // display the schedule for enrolled class in conflict
        assert.match(warning, /CS 370/);
        assert.match(warning, /MW 2:00PM - 3:15PM/);
    }
);
/* Test-2 Does the UI display the schedule normally when no
conflict exists ? Does it still show necesaary tags for professor and schedules that
are still TBD
*/
test(" Checks UI behavior for an non-overlapping schedule",
    () =>  {
        const { createConflictWarning } = require("../popup.js");

        const warning = createConflictWarning(
            noConflictShoppingCart,
            noConflictResult
        );

        // msut not display the following if no conflict occurs
        assert.doesNotMatch(warning, /conflict/i);
        assert.doesNotMatch(warning, /CS 370/);
        assert.doesNotMatch(warning, /MW 2:00PM - 3:15PM/);
    }
);