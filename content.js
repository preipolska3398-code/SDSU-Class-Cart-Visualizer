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

function getEnrolledClasses() {
    const enrolledCourseElements = document.querySelectorAll(
        '[id^="DERIVED_REGFRM1_DESCR20$"], [id^="STDNT_ENRL_SSV2_DESCR$"]'
    );

    if (enrolledCourseElements.length > 0) {
        const enrolled = [];

        enrolledCourseElements.forEach((courseElement, index) => {
            const row = courseElement.closest("tr");
            const headers = Array.from(
                row?.closest("table")?.querySelectorAll("th") || []
            );
            const scheduleIndex = headers.findIndex((header) =>
                /day|time|schedule/i.test(header.textContent)
            );
            const fallbackScheduleEl = document.getElementById(
                `MTG_SCHED$${index}`
            );

            let rawSchedule = "";
            if (scheduleIndex >= 0) {
                rawSchedule = row?.cells?.[scheduleIndex]?.textContent || "";
            } else if (fallbackScheduleEl) {
                rawSchedule = fallbackScheduleEl.textContent || "";
            }

            enrolled.push({
                className: courseElement.textContent.trim(),
                schedule: formatScheduleText(rawSchedule)
            });
        });

        try {
            if (typeof sessionStorage !== "undefined") {
                sessionStorage.setItem(
                    ENROLLED_STORAGE_KEY,
                    JSON.stringify(enrolled)
                );
            }
        } catch (error) {
            console.error("Could not cache enrolled classes:", error);
        }

        return enrolled;
    }

    // If the student is on the Shopping Cart tab, load previously cached enrolled classes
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

if (typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.onMessage) {
    chrome.runtime.onMessage.addListener(
        (request, sender, sendResponse) => {
            if (request.action === "requestData") {
                const classes = getShoppingCartClasses();
                const enrolledClasses = getEnrolledClasses();
                console.log("SHOPPING CART CLASSES:", classes);
                console.log("ENROLLED CLASSES:", enrolledClasses);
                sendResponse({ data: classes, enrolledClasses });
            }
        }
    );
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = { getShoppingCartClasses, getEnrolledClasses };
}
