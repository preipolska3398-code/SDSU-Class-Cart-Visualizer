function getConnectionErrorMessage(tabUrl) {
    let host = "";

    try {
        host = new URL(tabUrl).hostname;
    } catch (error) {
        host = "";
    }

    const isSdsuSite = host === "sdsu.edu" || host.endsWith(".sdsu.edu");

    if (isSdsuSite && host !== "cmsweb.cms.sdsu.edu") {
        return "Please log in to my.SDSU, then open your shopping cart.";
    }

    return "Could not connect to SDSU page.";
}

function getEnrolledStatusMessage(enrolledClasses) {
    if (!Array.isArray(enrolledClasses)) {
        return "Your enrolled classes couldn't be loaded, so conflicts weren't checked. Open My Class Schedule on my.SDSU, then try again.";
    }

    if (enrolledClasses.length === 0) {
        return "No enrolled classes found, so there are no conflicts to check.";
    }

    return "";
}

function getScheduleNote(schedule) {
    const text = (schedule || "").trim();

    if (!/\bTBA\b|to\s*be\s*announced/i.test(text)) {
        return "";
    }

    const hasTime = /\d{1,2}:\d{2}\s*[AP]M/i.test(text);

    if (hasTime) {
        return "Part of this meeting time is TBA, so that part can't be checked for conflicts.";
    }

    return "Meeting time is TBA, so this class can't be checked for conflicts.";
}

if (typeof module !== "undefined") {
    module.exports = {
        getConnectionErrorMessage,
        getEnrolledStatusMessage,
        getScheduleNote
    };
}