"use strict";

const ENROLLED_STORAGE_KEY = "aztec_enrolled_classes";

function formatScheduleText(rawSchedule) {
    let scheduleText = (rawSchedule || "").trim();

    scheduleText = scheduleText.replace(
        /\s*(?=\b\d{1,2}:\d{2}\s*(?:AM|PM)\b)/i,
        "\n"
    );

    scheduleText = scheduleText.replace(
        /(\b\d{1,2}:\d{2}\s*(?:AM|PM)\s*(?:to|-|–)\s*\d{1,2}:\d{2}\s*(?:AM|PM))\s*(?=\S)/i,
        "$1\n"
    );

    return scheduleText;
}

function normalizeDayNames(dayText) {
    return dayText
        .replace(/\bMonday\b|Mo/gi, "M")
        .replace(/\bTuesday\b|Tu/gi, "Tu")
        .replace(/\bWednesday\b|We/gi, "W")
        .replace(/\bThursday\b|Th/gi, "Th")
        .replace(/\bFriday\b|Fr/gi, "F")
        .replace(/\s+/g, "")
        .trim();
}

function getShoppingCartClasses() {
    const classes = [];

    const courseElements = document.querySelectorAll(
        '[id^="DERIVED_SSR_FL_SSR_DESCR80$"]'
    );

    courseElements.forEach((courseElement, index) => {
        const professorElement = document.getElementById(
            `DERIVED_REGFRM1_SSR_INSTR_LONG$${index}`
        );
        const row = courseElement.closest("tr");
        const headers = Array.from(
            row?.closest("table")?.querySelectorAll("th") || []
        );
        const roomIndex = headers.findIndex((header) =>
            /room|location/i.test(header.textContent)
        );
        const scheduleIndex = headers.findIndex((header) =>
            /day|time|schedule/i.test(header.textContent)
        );
        const seatsIndex = headers.findIndex((header) =>
            /seat|enrollment|capacity/i.test(header.textContent)
        );

        let scheduleText = "";
        if (scheduleIndex >= 0) {
            scheduleText = formatScheduleText(
                row?.cells?.[scheduleIndex]?.textContent || ""
            );
            scheduleText = scheduleText.replace(
                /^([^\n]+)/,
                (dayText) => normalizeDayNames(dayText)
            );
        }

        let roomText = "";
        if (roomIndex >= 0) {
            roomText = (row?.cells?.[roomIndex]?.textContent || "").trim();

            roomText = roomText.replace(
                /(\d+)\s*(?=[A-Za-z])/,
                "$1\n"
            );
        }

        classes.push({
            className: courseElement.textContent.trim(),
            professor: professorElement
                ? professorElement.textContent.trim()
                : "Professor not found",
            schedule: scheduleText,
            seats: seatsIndex >= 0
                ? (row?.cells?.[seatsIndex]?.textContent || "").trim()
                : "",
            room: roomText
        });
    });

    return classes;
}

function scrapeEnrolledClassesFromDom() {
    const enrolledCourseElements = [
        ...document.querySelectorAll('[id*="STDNT_ENRL_SSVW$"]')
    ].filter((element) =>
        typeof element?.id === "string" &&
        element.id.includes("divSTDNT_ENRL_SSVW$") &&
        !element.id.includes("$grid$") &&
        !element.id.includes("_row_")
    );

    const courseHeadings = [
        ...document.querySelectorAll("h3.ps_grid-title")
    ].filter((heading) =>
        heading?.textContent?.trim().startsWith("Class Details -")
    );

    if (enrolledCourseElements.length === 0) {
        return null;
    }

    const enrolled = [];

    enrolledCourseElements.forEach((courseElement, index) => {
        const text = courseElement.textContent
            .replace(/\s+/g, " ")
            .trim();

        const className = courseHeadings[index]
            ? courseHeadings[index].textContent.replace("Class Details -", "").trim()
            : `Enrolled Class ${index + 1}`;

        // Match every Days: ... Times: ... Room segment (handles hybrid + async parts)
        const meetingMatches = [
            ...text.matchAll(/Days:\s*(.*?)\s*Times:\s*(.*?)\s*Room\b/gi)
        ];

        const meetings = meetingMatches
            .map((match) => {
                const rawDays = (match[1] || "").trim();
                const rawTimes = (match[2] || "").trim();

                if (/asynchronous|tba|to\s*be\s*announced/i.test(`${rawDays} ${rawTimes}`)) {
                    return "";
                }

                const normalizedDays = normalizeDayNames(rawDays);
                return `${normalizedDays}\n${rawTimes}`.trim();
            })
            .filter(Boolean);

        enrolled.push({
            className: className,
            schedule: meetings.join("\n")
        });
    });

    return enrolled;
}

function saveEnrolledClasses(enrolled) {
    try {
        if (typeof sessionStorage !== "undefined") {
            sessionStorage.setItem(
                ENROLLED_STORAGE_KEY,
                JSON.stringify(enrolled)
            );
        }
    } catch (error) {
        console.error("Could not cache enrolled classes in sessionStorage:", error);
    }

    try {
        if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
            chrome.storage.local.set({ [ENROLLED_STORAGE_KEY]: enrolled });
        }
    } catch (error) {
        console.error("Could not cache enrolled classes in chrome.storage:", error);
    }
}

function getEnrolledClasses() {
    const scraped = scrapeEnrolledClassesFromDom();

    if (scraped !== null) {
        saveEnrolledClasses(scraped);
        return scraped;
    }

    try {
        if (typeof sessionStorage !== "undefined") {
            const cached = sessionStorage.getItem(ENROLLED_STORAGE_KEY);
            if (cached !== null) {
                const parsed = JSON.parse(cached);
                if (Array.isArray(parsed)) {
                    return parsed;
                }
            }
        }
    } catch (error) {
        console.error("Could not read cached enrolled classes:", error);
    }

    return null;
}

async function resolveEnrolledClasses() {
    const syncResult = getEnrolledClasses();
    if (syncResult !== null) {
        return syncResult;
    }

    if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
        return new Promise((resolve) => {
            chrome.storage.local.get([ENROLLED_STORAGE_KEY], (items) => {
                const stored = items?.[ENROLLED_STORAGE_KEY];
                resolve(Array.isArray(stored) ? stored : null);
            });
        });
    }

    return null;
}

if (typeof module === "undefined" && typeof document !== "undefined") {
    const cacheIfEnrolledVisible = () => {
        getEnrolledClasses();
    };

    if (document.readyState !== "loading") {
        cacheIfEnrolledVisible();
    } else {
        document.addEventListener("DOMContentLoaded", cacheIfEnrolledVisible);
    }

    if (typeof MutationObserver !== "undefined") {
        const observer = new MutationObserver(() => {
            if (document.querySelector('[id*="divSTDNT_ENRL_SSVW$"]')) {
                cacheIfEnrolledVisible();
            }
        });

        observer.observe(document.documentElement, {
            childList: true,
            subtree: true
        });
    }
}

if (typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.onMessage) {
    chrome.runtime.onMessage.addListener(
        (request, sender, sendResponse) => {
            if (request.action === "requestData") {
                const classes = getShoppingCartClasses();

                if (classes.length === 0 && window !== window.top) {
                    return false;
                }

                resolveEnrolledClasses().then((enrolledClasses) => {
                    const conflictChecker =
                        typeof checkCourseConflicts === "function"
                            ? checkCourseConflicts
                            : () => ({ checkable: false, conflicts: [] });

                    const classesWithConflicts = classes.map((course) => ({
                        ...course,
                        conflictResult: conflictChecker(course, enrolledClasses)
                    }));

                    sendResponse({ data: classesWithConflicts, enrolledClasses });
                });

                return true;
            }
        }
    );
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = { getShoppingCartClasses, getEnrolledClasses };
}