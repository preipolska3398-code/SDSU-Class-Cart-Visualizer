"use strict";

const DAY_CODES = { M: "M", T: "T", TU: "T", W: "W", TH: "Th", F: "F" };

function parseDays(dayText) {
    // find every day code regardless of case. Match th and tu before t
    const codes = dayText.match(/Th|Tu|[MTWF]/gi);
    // remove spaces and tabs so any characters that werent matched are easy to spot
    const compactDayText = dayText.replace(/[ \t]/g, "");
    if (!codes || codes.join("") !== compactDayText) {
        return null;
    }

    return codes.map((code) => DAY_CODES[code.toUpperCase()]);
}

function parseTime(timeText) {
    // match the whole clock time: one or two hour digits, a colon, two minute digits,
    // and am or pm in either case, with optional whitespace before it
    const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(timeText.trim());
    if (!match) {
        return null;
    }

    const [, hourText, minuteText, period] = match;
    const hour = Number(hourText);
    const minute = Number(minuteText);
    if (hour < 1 || hour > 12 || minute > 59) {
        return null;
    }

    const afternoonOffset = period.toUpperCase() === "PM" ? 12 : 0;
    return ((hour % 12) + afternoonOffset) * 60 + minute;
}

function parseMeeting(meetingText) {
    // find the first digit where the clock time starts after the day codes
    const firstDigit = meetingText.search(/\d/);
    if (firstDigit === -1) {
        return null;
    }

    const dayText = meetingText.slice(0, firstDigit).trim();
    const timeRange = meetingText.slice(firstDigit);
    const days = parseDays(dayText);
    // split the start and end times at a hyphen, an en dash, or "to" in either case
    const times = timeRange.split(/-|–|to/i);
    if (!days || times.length !== 2) {
        return null;
    }

    const start = parseTime(times[0]);
    const end = parseTime(times[1]);
    if (start === null || end === null || start >= end) {
        return null;
    }

    return { days, start, end };
}

// return one interval per meeting or null if any part of the schedule is uncheckable
function parseSchedule(schedule) {
    if (typeof schedule !== "string") {
        return null;
    }

    // start a new meeting when the next line begins with a letter, ignoring spaces
    const meetingTexts = schedule.trim().split(/\r?\n(?=[ \t]*[a-z])/i);
    const meetings = [];

    for (const meetingText of meetingTexts) {
        const meeting = parseMeeting(meetingText);
        if (!meeting) {
            return null;
        }

        meetings.push(meeting);
    }

    return meetings;
}

function meetingsOverlap(cartMeeting, enrolledMeeting) {
    const sharedDay = cartMeeting.days.some((day) => enrolledMeeting.days.includes(day));
    // strict comparisons let one class start exactly when the other ends.
    return sharedDay &&
        cartMeeting.start < enrolledMeeting.end &&
        enrolledMeeting.start < cartMeeting.end;
}

function checkCourseConflicts(cartCourse, enrolledCourses) {
    const cartMeetings = parseSchedule(cartCourse?.schedule);
    if (!cartMeetings || !Array.isArray(enrolledCourses)) {
        return { checkable: false, conflicts: [] };
    }

    const conflicts = [];
    let checkable = true;

    for (const enrolledCourse of enrolledCourses) {
        const enrolledMeetings = parseSchedule(enrolledCourse?.schedule);
        if (!enrolledMeetings) {
            // keep any conflicts we can confirm even if another schedule is missing.
            checkable = false;
            continue;
        }

        const hasOverlap = cartMeetings.some((cartMeeting) =>
            enrolledMeetings.some((enrolledMeeting) => meetingsOverlap(cartMeeting, enrolledMeeting))
        );
        if (hasOverlap) {
            conflicts.push(enrolledCourse);
        }
    }

    return { checkable, conflicts };
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = { parseSchedule, checkCourseConflicts };
}
