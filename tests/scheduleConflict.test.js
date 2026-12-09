// issue #97 Test Cases for scheduleConflict.js
const test = require("node:test");
const assert = require("node:assert/strict");

const cartCourse = { className: "MATH 245", schedule: "Th 12:00PM - 1:00PM" };

// PR5 acceptance criterion 1: identify the overlapping enrolled course.
test("TC-97-01: detects a one-minute overlap across noon on Thursday", () => {
    const { checkCourseConflicts } = require("../scheduleConflict.js");
    const enrolledCourse = {
        className: "CS 310",
        schedule: "TTh\n11:30AM - 12:01PM"
    };

    const result = checkCourseConflicts(cartCourse, [enrolledCourse]);

    assert.equal(result.checkable, true);
    assert.deepEqual(result.conflicts, [enrolledCourse]);
});

// PR5 acceptance criterion 2: avoid false conflicts for non-overlapping times.
test("TC-97-02: allows back-to-back classes on Thursday", () => {
    const { checkCourseConflicts } = require("../scheduleConflict.js");
    const enrolledCourse = {
        className: "CS 310",
        schedule: "TTh\n11:30AM - 12:00PM"
    };

    const result = checkCourseConflicts(cartCourse, [enrolledCourse]);

    assert.equal(result.checkable, true);
    assert.deepEqual(result.conflicts, []);
});

// PR5 acceptance criterion 2: avoid false conflicts for non-overlapping times.
test("TC-97-03: allows Thursday classes separated by several hours", () => {
    const { checkCourseConflicts } = require("../scheduleConflict.js");
    const enrolledCourse = {
        className: "CS 310",
        schedule: "Th\n8:00AM - 9:00AM"
    };

    const result = checkCourseConflicts(cartCourse, [enrolledCourse]);

    assert.equal(result.checkable, true);
    assert.deepEqual(result.conflicts, []);
});
