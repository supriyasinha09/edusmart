
document.addEventListener("DOMContentLoaded", function () {

    // ELEMENTS
    const sidebar = document.getElementById("sidebar");
    const menuToggle = document.getElementById("menuToggle");
    const menuLinks = document.querySelectorAll(".menu-link");
    const pageSections = document.querySelectorAll(".page-section");

    // CURRENT DATE
    const dateElement = document.getElementById("currentDate");

    if (dateElement) {
        dateElement.textContent = new Date().toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    }

    // STUDENT NAME - FROM SESSION
    let session = null;
    try {
        session = JSON.parse(localStorage.getItem("cciSession"));
    } catch {
        session = null;
    }

    const studentName = (session && session.name) ? session.name : "Student Name";

    document.getElementById("topStudentName").textContent = studentName;
    document.getElementById("profileName").textContent = studentName;
    document.getElementById("profileNameDetail").textContent = studentName;

    // NAVIGATION
    function showPage() {
        let pageId = window.location.hash.replace("#", "");

        if (!pageId || !document.getElementById(pageId) ||
            !document.getElementById(pageId).classList.contains("page-section")) {
            pageId = "dashboard-home";
        }

        pageSections.forEach(section => {
            section.classList.toggle("active", section.id === pageId);
        });

        menuLinks.forEach(link => {
            const linkId = link.getAttribute("href").replace("#", "");
            link.classList.toggle("active", linkId === pageId);
        });

        if (sidebar) {
            sidebar.classList.remove("open");
        }

        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    window.addEventListener("hashchange", showPage);

    menuLinks.forEach(link => {
        link.addEventListener("click", function () {
            if (sidebar) sidebar.classList.remove("open");
        });
    });

    // MOBILE MENU
    if (menuToggle) {
        menuToggle.addEventListener("click", function () {
            sidebar.classList.toggle("open");
        });
    }

    showPage();

    // STUDY MATERIAL DETAILS
    window.showResource = function (resourceName) {
        const message = document.getElementById("resourceMessage");

        message.textContent =
            resourceName +
            " selected. Your teacher can upload the actual notes or PDF when the content management system is connected.";
    };

    // ONLINE TEST
    const questions = [
        {
            question: "What is the value of 5 × 6?",
            options: ["20", "30", "40", "50"],
            answer: "30"
        },
        {
            question: "What is the square of 8?",
            options: ["16", "32", "64", "48"],
            answer: "64"
        },
        {
            question: "What is 100 divided by 10?",
            options: ["5", "10", "20", "15"],
            answer: "10"
        },
        {
            question: "Which is the smallest prime number?",
            options: ["1", "2", "3", "5"],
            answer: "2"
        },
        {
            question: "What is 12 + 15?",
            options: ["25", "26", "27", "28"],
            answer: "27"
        }
    ];

    let testStarted = false;

    const startTestBtn = document.getElementById("startTestBtn");
    const testArea = document.getElementById("testArea");
    const testResult = document.getElementById("testResult");

    startTestBtn.addEventListener("click", function () {
        testStarted = true;
        testResult.hidden = true;

        let html = `
            <div class="panel">
                <h2>Mathematics Practice Test</h2>
                <p class="muted">Choose one correct answer for each question.</p>
                <form id="testForm">
        `;

        questions.forEach((item, index) => {
            html += `
                <div class="test-question">
                    <h3>Q${index + 1}. ${item.question}</h3>
            `;

            item.options.forEach(option => {
                html += `
                    <label class="option-label">
                        <input type="radio"
                               name="question${index}"
                               value="${option}">
                        ${option}
                    </label>
                `;
            });

            html += `</div>`;
        });

        html += `
                    <button type="submit" class="primary-btn">
                        Submit Test
                    </button>
                </form>
            </div>
        `;

        testArea.innerHTML = html;

        document.getElementById("testForm").addEventListener("submit", function (event) {
            event.preventDefault();

            let score = 0;
            let unanswered = 0;

            questions.forEach((item, index) => {
                const selected = document.querySelector(
                    `input[name="question${index}"]:checked`
                );

                if (!selected) {
                    unanswered++;
                } else if (selected.value === item.answer) {
                    score++;
                }
            });

            if (unanswered > 0) {
                alert("Please answer all questions before submitting.");
                return;
            }

            finishTest(score);
        });

        testArea.scrollIntoView({ behavior: "smooth" });
    });

    function finishTest(score) {
        if (!testStarted) return;

        testStarted = false;

        const result = {
            subject: "Mathematics",
            score: score,
            total: questions.length,
            date: new Date().toLocaleDateString("en-IN")
        };

        const results = getStoredData("cciTestResults");
        results.push(result);
        saveData("cciTestResults", results);

        testResult.hidden = false;
        testResult.textContent =
            `Test completed! Your score is ${score}/${questions.length}.`;

        document.getElementById("completedTests").textContent =
            results.length;

        testArea.innerHTML = `
            <div class="panel">
                <h3>Test Submitted Successfully!</h3>
                <p>Your score: ${score}/${questions.length}</p>
                <button class="primary-btn" onclick="location.hash='#results'">
                    View My Results
                </button>
            </div>
        `;

        showResults();
    }

    // SAFE DEMO BROWSER STORAGE
    function getStoredData(key) {
        try {
            const value = localStorage.getItem(key);
            const parsed = value ? JSON.parse(value) : [];
            return Array.isArray(parsed) ? parsed : [];
        } catch (error) {
            return [];
        }
    }

    function saveData(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
            return true;
        } catch (error) {
            return false;
        }
    }

    // DOUBT SUBMISSION
    const doubtForm = document.getElementById("doubtForm");

    doubtForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const subject = document.getElementById("doubtSubject").value;
        const title = document.getElementById("doubtTitle").value.trim();
        const message = document.getElementById("doubtMessage").value.trim();
        const feedback = document.getElementById("doubtFeedback");

        if (!subject || !title || !message) {
            feedback.textContent = "Please fill in all the fields.";
            return;
        }

        const doubts = getStoredData("cciStudentDoubts");

        doubts.push({
            subject: subject,
            title: title,
            message: message,
            date: new Date().toLocaleString("en-IN"),
            status: "Saved in this browser demo"
        });

        const saved = saveData("cciStudentDoubts", doubts);

        if (saved) {
            feedback.textContent =
                "Your doubt has been saved in this browser demo. It has not been sent to your teacher.";
            doubtForm.reset();
            showDoubts();
        } else {
            feedback.textContent =
                "Could not save the doubt in this browser. Please try again.";
        }
    });

    // SHOW DOUBT HISTORY
    function showDoubts() {
        const container = document.getElementById("doubtHistory");
        const doubts = getStoredData("cciStudentDoubts");

        container.innerHTML = "";

        if (doubts.length === 0) {
            container.textContent =
                "No doubts submitted in this browser demo yet.";
            return;
        }

        doubts.slice().reverse().forEach(doubt => {
            const item = document.createElement("div");
            item.className = "history-item";

            const heading = document.createElement("strong");
            heading.textContent = doubt.subject + " - " + doubt.title;

            const message = document.createElement("p");
            message.textContent = doubt.message;

            const date = document.createElement("small");
            date.textContent = doubt.date + " | " + doubt.status;

            item.append(heading, message, date);
            container.appendChild(item);
        });
    }

    // SHOW TEST RESULTS
    function showResults() {
        function showResults() {
    const onlineResults = getStoredData("cciTestResults");
    const offlineResults = getStoredData("cciOfflineTestResults");

    const allResults = [
        ...onlineResults.map(test => ({
            ...test,
            type: "online",
            marks: test.marks ?? test.score
        })),
        ...offlineResults.map(test => ({
            ...test,
            type: "offline",
            marks: test.marks ?? test.score
        }))
    ];

    const filter = document.getElementById("testTypeFilter")?.value || "all";

    const filteredResults = filter === "all"
        ? allResults
        : allResults.filter(test => test.type === filter);

    const tableBody = document.getElementById("marksTableBody");

    if (!tableBody) return;

    tableBody.innerHTML = "";

    if (filteredResults.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="6">No test results available yet.</td>
            </tr>
        `;
    } else {
        filteredResults.forEach(test => {
            const marks = Number(test.marks) || 0;
            const total = Number(test.total) || 0;
            const percentage = total > 0
                ? ((marks / total) * 100).toFixed(1)
                : "0.0";

            tableBody.innerHTML += `
                <tr>
                    <td>${test.subject || "N/A"}</td>
                    <td>${test.testName || "Test"}</td>
                    <td>${test.type}</td>
                    <td>${marks}/${total}</td>
                    <td>${percentage}%</td>
                    <td>${test.date || "N/A"}</td>
                </tr>
            `;
        });
    }

    const average = results => {
        if (!results.length) return "0%";

        const percentages = results.map(test => {
            const marks = Number(test.marks ?? test.score) || 0;
            const total = Number(test.total) || 0;
            return total > 0 ? (marks / total) * 100 : 0;
        });

        return (
            percentages.reduce((sum, value) => sum + value, 0) /
            percentages.length
        ).toFixed(1) + "%";
    };

    document.getElementById("onlineAverage").textContent =
        average(allResults.filter(test => test.type === "online"));

    document.getElementById("offlineAverage").textContent =
        average(allResults.filter(test => test.type === "offline"));

    document.getElementById("totalTests").textContent = allResults.length;

    document.getElementById("overallAverage").textContent =
        average(allResults);
}
      
    }

    // INITIALIZE SAVED DEMO DATA
    showDoubts();
    showResults();

    const savedResults = getStoredData("cciTestResults");
    document.getElementById("completedTests").textContent =
        savedResults.length;

    // OFFLINE + ONLINE TEST RESULTS

    const sampleOfflineTests = [
        {
            subject: "Mathematics",
            testName: "Chapter 1 Test",
            type: "offline",
            marks: 42,
            total: 50,
            date: "05 Nov 2026"
        },
        {
            subject: "Science",
            testName: "Unit Test 1",
            type: "offline",
            marks: 38,
            total: 50,
            date: "07 Nov 2026"
        },
        {
            subject: "English",
            testName: "Grammar Test",
            type: "offline",
            marks: 45,
            total: 50,
            date: "09 Nov 2026"
        }
    ];

    function getAllTestResults() {
        const online = getStoredData("cciTestResults").map(test => ({
            subject: test.subject,
            testName: test.subject + " Practice Test",
            type: "online",
            marks: Number(test.score),
            total: Number(test.total),
            date: test.date
        }));

        const offline = getStoredData("cciOfflineTestResults");

        // Sample offline records are shown until teacher data is connected.
        return [...sampleOfflineTests, ...offline, ...online];
    }

    function showResults() {
        const results = getAllTestResults();
        const filter = document.getElementById("testTypeFilter")?.value || "all";

        const filtered = filter === "all"
            ? results
            : results.filter(test => test.type === filter);

        const body = document.getElementById("marksTableBody");

        body.innerHTML = "";

        filtered.forEach(test => {
            const percentage = test.total > 0
                ? Math.round((test.marks / test.total) * 100)
                : 0;

            const row = document.createElement("tr");

            [
                test.subject,
                test.testName,
                test.type === "online" ? "Online" : "Offline",
                `${test.marks}/${test.total}`,
                `${percentage}%`,
                test.date
            ].forEach((value, index) => {
                const cell = document.createElement("td");
                cell.textContent = value;

                if (index === 2) {
                    const tag = document.createElement("span");
                    tag.className = "tag " +
                        (test.type === "online" ? "type-online" : "type-offline");
                    tag.textContent = value;
                    cell.textContent = "";
                    cell.appendChild(tag);
                }

                row.appendChild(cell);
            });

            body.appendChild(row);
        });

        const online = results.filter(test => test.type === "online");
        const offline = results.filter(test => test.type === "offline");

        function average(list) {
            if (!list.length) return null;

            const totalPercentage = list.reduce((sum, test) => {
                return sum + (test.total > 0 ? (test.marks / test.total) * 100 : 0);
            }, 0);

            return Math.round(totalPercentage / list.length);
        }

        const onlineAvg = average(online);
        const offlineAvg = average(offline);
        const overallAvg = average(results);

        document.getElementById("onlineAverage").textContent =
            onlineAvg === null ? "--" : onlineAvg + "%";

        document.getElementById("offlineAverage").textContent =
            offlineAvg === null ? "--" : offlineAvg + "%";

        document.getElementById("overallAverage").textContent =
            overallAvg === null ? "--" : overallAvg + "%";

        document.getElementById("totalTests").textContent = results.length;
    }

    document.getElementById("testTypeFilter").addEventListener("change", showResults);

    // Initial display
    showResults();

});
