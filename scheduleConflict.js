"use strict";

const DAY_CODES = {
    M: "M",
    MO: "M",
    T: "T",
    TU: "T",
    W: "W",
    WE: "W",
    TH: "Th",
    F: "F",
    FR: "F"
};

function parseDays(dayText) {
    // Match 2-letter PeopleSoft day codes (Mo, Tu, We, Th, Fr) before 1-letter codes
    const codes = dayText.match(/Mo|Tu|We|Th|Fr|[MTWF]/gi);
    const compactDayText = dayText.replace(/[ \t]/g, "");
    if (!codes || codes.join("") !== compactDayText) {
        return null;
    }

    return codes.map((code) => DAY_CODES[code.toUpperCase()]);
}

function parseTime(timeText) {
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
    const firstDigit = meetingText.search(/\d/);
    if (firstDigit === -1) {
        return null;
    }

    const dayText = meetingText.slice(0, firstDigit).trim();
    const timeRange = meetingText.slice(firstDigit);
    const days = parseDays(dayText);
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

function parseSchedule(schedule) {
    if (typeof schedule !== "string") {
        return null;
    }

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