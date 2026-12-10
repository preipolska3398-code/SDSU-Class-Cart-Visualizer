"use strict";

const { describe, it, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const { getEnrolledClasses } = require("../content.js");

function createMockElement({ textContent = "", id = "", cells = [] } = {}) {
    return {
        id,
        textContent,
        cells,
        closest() {
            return null;
        }
    };
}

function setupMockEnvironment({ rows = [], headers = ["Class", "Schedule", "Room"], stored = null } = {}) {
    const store = new Map();
    if (stored !== null) {
        store.set("aztec_enrolled_classes", stored);
    }

    global.sessionStorage = {
        getItem(key) {
            return store.has(key) ? store.get(key) : null;
        },
        setItem(key, value) {
            store.set(key, String(value));
        },
        removeItem(key) {
            store.delete(key);
        }
    };

    const headerElements = headers.map((text) => createMockElement({ textContent: text }));
    const tableElement = {
        querySelectorAll(selector) {
            if (selector === "th") {
                return headerElements;
            }
            return [];
        }
    };

    const courseElements = rows.map((rowData, index) => {
        const rowCells = [
            createMockElement({ textContent: rowData.className || "" }),
            createMockElement({ textContent: rowData.schedule || "" }),
            createMockElement({ textContent: rowData.room || "" })
        ];

        const tr = {
            cells: rowCells,
            closest(selector) {
                if (selector === "table") {
                    return tableElement;
                }
                return null;
            }
        };

        const courseEl = createMockElement({
            id: `DERIVED_REGFRM1_DESCR20$${index}`,
            textContent: rowData.className || ""
        });
        courseEl.closest = (selector) => (selector === "tr" ? tr : null);
        return courseEl;
    });

    const componentElements = rows.map((rowData, index) =>
        createMockElement({
            id: `win14divSTDNT_ENRL_SSVW$${index}`,

            textContent:
                `Component Details - ${rowData.className} ` +
                `Days: ${rowData.days} ` +
                `Times: ${rowData.time} ` +
                `Room Test Room`
        })
    );

    const headingElements = rows.map((rowData) =>
        createMockElement({
            textContent: `Class Details - ${rowData.className}`
    })
    );

    global.document = {
    querySelectorAll(selector) {
        if (selector.includes("STDNT_ENRL_SSVW$")) {
            return componentElements;
        }

        if (selector === "h3.ps_grid-title") {
            return headingElements;
        }

        return [];
    },

    getElementById() {
        return null;
    }
};
}

describe("Issue #96: Enrolled schedule scraping (content.js)", () => {
    beforeEach(() => {
        delete global.document;
        delete global.sessionStorage;
    });

    it("TC-96-01: extracts enrolled course names and schedules and caches them in sessionStorage", () => {
        setupMockEnvironment({
            rows: [
                {
                    className: "CS 420 - Advanced Programming Languages",
                    days: "MW",
                    time: "10:00AM - 11:15AM"
                },
                {
                    className: "STAT 250 - Statistical Principles",
                    days: "TuTh",
                    time: "2:00PM - 3:15PM"
                }
            ]
        });

        const enrolled = getEnrolledClasses();

        assert.deepEqual(enrolled, [
            {
                className: "CS 420 - Advanced Programming Languages",
                schedule: "MW\n10:00AM - 11:15AM"
            },
            {
                className: "STAT 250 - Statistical Principles",
                schedule: "TuTh\n2:00PM - 3:15PM"
            }
        ]);

        const cached = JSON.parse(global.sessionStorage.getItem("aztec_enrolled_classes"));
        assert.deepEqual(cached, enrolled);
    });

    it("TC-96-02: returns null when not on My Class Schedule and nothing is cached yet", () => {
        setupMockEnvironment({ rows: [], stored: null });

        const enrolled = getEnrolledClasses();
        assert.equal(enrolled, null);
    });

    it("TC-96-03: returns cached enrolled classes when viewing Shopping Cart page", () => {
        const previouslyScraped = [
            { className: "CS 420", schedule: "MW\n10:00AM - 11:15AM" }
        ];
        setupMockEnvironment({
            rows: [],
            stored: JSON.stringify(previouslyScraped)
        });

        const enrolled = getEnrolledClasses();
        assert.deepEqual(enrolled, previouslyScraped);
    });
});
