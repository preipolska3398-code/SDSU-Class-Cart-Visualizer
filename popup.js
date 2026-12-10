document.addEventListener("DOMContentLoaded", () => {
    const container = document.getElementById("course-data");

    chrome.tabs.query(
        { active: true, currentWindow: true },
        (tabs) => {
            chrome.tabs.sendMessage(
                tabs[0].id,
                { action: "requestData" },
                (response) => {
                    if (chrome.runtime.lastError) {
                        console.error(
                            chrome.runtime.lastError
                        );

                        //Issue #69: tell logged-out users to log in
                        container.textContent =
                            getConnectionErrorMessage(tabs[0].url);

                        return;
                    }

                    if (!response || !response.data) {
                        container.textContent =
                            "No class data received.";

                        return;
                    }

                    const classes = response.data;

                    if (classes.length === 0) {
                        container.textContent =
                            "No classes found in shopping cart.";

                        return;
                    }

                    container.innerHTML = "";

                    //Issue #99: tell the student if enrolled classes weren't loaded,
                    //so a missing conflict warning isn't read as "no conflicts"
                    const enrolledStatus =
                        getEnrolledStatusMessage(response.enrolledClasses);

                    if (enrolledStatus) {
                        const status = document.createElement("p");
                        status.className = "enrolled-status";
                        status.textContent = enrolledStatus;
                        container.appendChild(status);
                    }

                    classes.forEach((course) => {
                        const courseDiv =
                            document.createElement("div");

                        courseDiv.className = "course";
                        const scheduleNote = getScheduleNote(course.schedule);

                            if (scheduleNote) {
                                const tbaWarning = document.createElement("p");

                                tbaWarning.className = "tba-warning";
                                tbaWarning.textContent =
                                    "TBA Class - Scheduling Conflict May Occur";

                                courseDiv.appendChild(tbaWarning);
                            }

                        const className =
                            document.createElement("p");

                        className.textContent =
                            "Class: " + course.className;

                        const professor =
                            document.createElement("p");

                        professor.textContent =
                            "Professor: " + course.professor;
                        
                        const conflictResult = 
                            course.conflictResult;
                        
                        const conflictWarningText =
                            createConflictWarning(course, conflictResult);

                        if (conflictWarningText) {
                                // if warning message given create a new paragraph p
                            const warning = document.createElement("p");
                            warning.className = "conflict-warning";
                            warning.textContent = conflictWarningText;

                            // display

                            courseDiv.appendChild(warning);
                        }


                        courseDiv.appendChild(className);

                        if (course.schedule) {
                            const schedule = document.createElement("p");
                            schedule.className = "schedule";
                            schedule.textContent = "Schedule: " + course.schedule;
                            courseDiv.appendChild(schedule);
                        }

                        //Issue #99: note when a meeting time is TBA
        
                       
                        if (course.room) {
                            const room = document.createElement("p");
                            room.className = "room";
                            room.textContent = "Room: " + course.room;
                            courseDiv.appendChild(room);
                        }
                        

                        if (course.seats) {
                            const seats = document.createElement("p");
                            seats.textContent = "Seats: " + course.seats;
                            courseDiv.appendChild(seats);
                        }

                        courseDiv.appendChild(professor);

                        container.appendChild(courseDiv);

                        //Do not show an RMP link if no professor is assigned.
                        const normalizedProf = (course.professor || "")
                            .trim()
                            .toLowerCase();

                        if (
                            !normalizedProf ||
                            normalizedProf === "tba" ||
                            normalizedProf.includes("to be announced") ||
                            normalizedProf === "professor not found"
                        ) {
                            return;
                        }

                        const rmpStatus =
                            document.createElement("p");

                        rmpStatus.textContent =
                            "Finding Rate My Professor page...";

                        courseDiv.appendChild(rmpStatus);

                        chrome.runtime.sendMessage(
                            {
                                action:
                                    "findRateMyProfessor",
                                instructor:
                                    course.professor
                            },
                            (result) => {
                                if (
                                    chrome.runtime.lastError
                                ) {
                                   console.error(
                                        chrome.runtime.lastError
                                    );
                                

                                    showSearchLink(
                                        courseDiv,
                                        rmpStatus,
                                        course.professor
                                    );

                                    return;
                                }

                                if (
                                    !result ||
                                    !result.url
                                ) {
                                    showSearchLink(
                                        courseDiv,
                                        rmpStatus,
                                        course.professor
                                    );

                                    return;
                                }

                                if (
                                    Array.isArray(result.matches) &&
                                    result.matches.length > 1
                                ) {
                                    rmpStatus.textContent =
                                        `Found ${result.matches.length} possible matches on RMP. Choose your professor:`;

                                    const matchesList = document.createElement("ul");
                                    matchesList.className = "professor-matches";

                                    result.matches.forEach((match) => {
                                        const item = document.createElement("li");
                                        const profileLink = document.createElement("a");
                                        profileLink.textContent = match.name;
                                        profileLink.href = match.url;
                                        profileLink.target = "_blank";
                                        profileLink.rel = "noopener noreferrer";
                                        item.appendChild(profileLink);
                                        matchesList.appendChild(item);
                                    });

                                    courseDiv.appendChild(matchesList);
                                    return;
                                }

                                const link =
                                    document.createElement(
                                        "a"
                                    );

                                link.href = result.url;
                                link.target = "_blank";
                                link.rel =
                                    "noopener noreferrer";

                                if (
                                    result.url.includes(
                                        "/professor/"
                                    )
                                ) {
                                    //Direct profile found, only show the link.
                                    rmpStatus.textContent =
                                        "";

                                    link.textContent =
                                        "Open Rate My Professor";
                                } else {
                                    //No direct profile found, show message and search link.
                                    rmpStatus.textContent =
                                        "Professor profile not found.";

                                    link.textContent =
                                        "Search Rate My Professors";
                                }

                                courseDiv.appendChild(
                                    link
                                );
                            }
                        );
                    });
                }
            );
        }
    );
});


function showSearchLink(
    courseDiv,
    statusElement,
    professorName
) {
    const searchUrl =
        "https://www.ratemyprofessors.com/search/professors/877?q=" +
        encodeURIComponent(professorName);

    statusElement.textContent =
        "Professor profile not found.";

    const link =
        document.createElement("a");

    link.href = searchUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent =
        "Search Rate My Professors";

    courseDiv.appendChild(link);
}

function createConflictWarning(cartCourse, conflictResult) {
    // The schedule can be checked and no enrolled classes in conflict array
    if (
        conflictResult.checkable === true &&
        conflictResult.conflicts.length === 0
    ) 
    {
        return "";
    }

    //  The schedule can be checked and enrolled classes in conflict array
    else if 
    (
        conflictResult.checkable === true &&
        conflictResult.conflicts.length > 0
    ) 
    {
        const conflictingCourse =
            conflictResult.conflicts[0];

        
            return (
            "WARNING: SCHEDULE CONFLICT WITH ENROLLED CLASS: " +
            conflictingCourse.className + " (" + 
            conflictingCourse.schedule +
            ")"
        );
    }

    // The schedule could not be checked.
    else if (conflictResult.checkable === false) 
    {
        return "";
    }

    return "";
}

if (typeof module !== "undefined") {
    module.exports = {
        createConflictWarning
    };
}