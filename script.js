// =============================================
// DEVQUEST - MAIN APPLICATION SCRIPT
// =============================================

// =============================================
// 1. QUESTION BANK
// =============================================

const questions = [{
        category: "JavaScript",
        question: "What does typeof null return in JavaScript?",
        answers: ["null", "object", "undefined", "boolean"],
        correct: 1,
        explanation: "JavaScript returns 'object' because of an old language behaviour that has been retained for compatibility."
    },
    {
        category: "HTML",
        question: "Which HTML element is used to create a hyperlink?",
        answers: ["<link>", "<href>", "<a>", "<url>"],
        correct: 2,
        explanation: "The anchor element <a> creates hyperlinks using the href attribute."
    },
    {
        category: "CSS",
        question: "Which CSS property changes text colour?",
        answers: ["font-style", "color", "background", "text-size"],
        correct: 1,
        explanation: "The CSS color property controls the foreground colour of text."
    },
    {
        category: "Python",
        question: "Which keyword defines a function in Python?",
        answers: ["function", "define", "func", "def"],
        correct: 3,
        explanation: "Python uses the def keyword to declare a function."
    },
    {
        category: "JavaScript",
        question: "Which method adds an element to the end of an array?",
        answers: ["push()", "pop()", "shift()", "slice()"],
        correct: 0,
        explanation: "push() adds one or more elements to the end of an array."
    },
    {
        category: "CSS",
        question: "Which layout system is designed for one-dimensional layouts?",
        answers: ["Grid", "Flexbox", "Float", "Position"],
        correct: 1,
        explanation: "Flexbox is designed primarily for arranging items in one dimension."
    },
    {
        category: "HTML",
        question: "What does the alt attribute provide for an image?",
        answers: [
            "Image dimensions",
            "Alternative text",
            "Image animation",
            "Image positioning"
        ],
        correct: 1,
        explanation: "Alternative text helps explain an image to screen readers and when an image cannot load."
    },
    {
        category: "Python",
        question: "Which data type stores key-value pairs in Python?",
        answers: ["List", "Tuple", "Dictionary", "Set"],
        correct: 2,
        explanation: "A Python dictionary stores data as key-value pairs."
    },
    {
        category: "JavaScript",
        question: "Which operator checks both value and type equality?",
        answers: ["==", "=", "===", "!="],
        correct: 2,
        explanation: "The strict equality operator === checks equality without automatic type conversion."
    },
    {
        category: "CSS",
        question: "Which CSS property creates space inside an element's border?",
        answers: ["Margin", "Padding", "Gap", "Outline"],
        correct: 1,
        explanation: "Padding creates space between an element's content and its border."
    }
];


// =============================================
// 2. APPLICATION STATE
// =============================================

const defaultState = {
    xp: 0,
    completed: 0,
    streak: 0,
    lastActive: null,
    answeredQuestions: [],
    achievements: []
};

let savedState = {};

try {
    savedState = JSON.parse(
        localStorage.getItem("devquestProgress")
    ) || {};
} catch (error) {
    console.warn("Could not load saved progress:", error);
}

let state = {
    ...defaultState,
    ...savedState,

    // Ensure these values are always arrays.
    answeredQuestions: Array.isArray(savedState.answeredQuestions) ?
        savedState.answeredQuestions : [],

    achievements: Array.isArray(savedState.achievements) ?
        savedState.achievements : []
};

let currentQuestion = null;
let selectedAnswer = null;
let questionAnswered = false;


// =============================================
// 3. DOM ELEMENTS
// =============================================

const totalXP = document.getElementById("totalXP");
const completed = document.getElementById("completed");
const streak = document.getElementById("streak");
const level = document.getElementById("level");

const questionElement = document.getElementById("question");
const answersElement = document.getElementById("answers");
const categoryElement = document.getElementById("category");
const feedbackElement = document.getElementById("feedback");
const nextButton = document.getElementById("nextButton");

const themeToggle = document.getElementById("themeToggle");


// =============================================
// 4. SAVE PROGRESS
// =============================================

function saveProgress() {
    try {
        localStorage.setItem(
            "devquestProgress",
            JSON.stringify(state)
        );
    } catch (error) {
        console.warn("Could not save progress:", error);
    }
}


// =============================================
// 5. LEVEL SYSTEM
// =============================================

function getLevel() {
    return Math.floor(state.xp / 100) + 1;
}

function updateDashboard() {
    const currentLevel = getLevel();
    const xpInLevel = state.xp % 100;
    const percentage = xpInLevel;

    if (totalXP) totalXP.textContent = state.xp;
    if (completed) completed.textContent = state.completed;
    if (streak) streak.textContent = state.streak;
    if (level) level.textContent = currentLevel;

    const levelLabel = document.getElementById("levelLabel");
    const xpProgress = document.getElementById("xpProgress");
    const progressPercentage = document.getElementById("progressPercentage");
    const progressFill = document.getElementById("progressFill");

    if (levelLabel) {
        levelLabel.textContent = `Level ${currentLevel}`;
    }

    if (xpProgress) {
        xpProgress.textContent = `${xpInLevel} / 100 XP`;
    }

    if (progressPercentage) {
        progressPercentage.textContent = `${percentage}%`;
    }

    if (progressFill) {
        progressFill.style.width = `${percentage}%`;
    }

    updateAchievements();
}


// =============================================
// 6. STREAK SYSTEM
// =============================================

function updateStreak() {
    const today = new Date().toLocaleDateString("en-CA");

    if (state.lastActive === today) {
        return;
    }

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    const yesterdayString = yesterday.toLocaleDateString("en-CA");

    if (state.lastActive === yesterdayString) {
        state.streak++;
    } else {
        state.streak = 1;
    }

    state.lastActive = today;
}


// =============================================
// 7. QUESTION SYSTEM
// =============================================

function getNextQuestion() {

    // Filter using question indexes, not question objects.
    const availableQuestions = questions
        .map((question, index) => index)
        .filter(index => !state.answeredQuestions.includes(index));

    if (availableQuestions.length === 0) {

        if (questionElement) {
            questionElement.textContent =
                "Congratulations! You've completed all available questions.";
        }

        if (answersElement) {
            answersElement.innerHTML = `
                <p>You have completed the current question bank.</p>
            `;
        }

        if (categoryElement) {
            categoryElement.textContent = "Completed";
        }

        const questionNumber = document.getElementById("questionNumber");

        if (questionNumber) {
            questionNumber.textContent = "All done!";
        }

        if (feedbackElement) {
            feedbackElement.textContent =
                "Add more questions to continue your coding journey.";
        }

        if (nextButton) {
            nextButton.disabled = true;
        }

        return;
    }

    const randomIndex = Math.floor(
        Math.random() * availableQuestions.length
    );

    currentQuestion = availableQuestions[randomIndex];

    selectedAnswer = null;
    questionAnswered = false;

    displayQuestion();
}


// =============================================
// 8. DISPLAY QUESTION
// =============================================

function displayQuestion() {

    if (
        currentQuestion === null ||
        !questionElement ||
        !answersElement
    ) {
        return;
    }

    const question = questions[currentQuestion];

    questionElement.textContent = question.question;

    if (categoryElement) {
        categoryElement.textContent = question.category;
    }

    const questionNumber = document.getElementById("questionNumber");

    if (questionNumber) {
        questionNumber.textContent =
            `Challenge ${state.completed + 1}`;
    }

    answersElement.innerHTML = "";

    if (feedbackElement) {
        feedbackElement.textContent = "";
        feedbackElement.className = "feedback";
    }

    if (nextButton) {
        nextButton.disabled = true;
    }

    question.answers.forEach((answer, index) => {

        const button = document.createElement("button");

        button.className = "answer-option";

        button.textContent =
            `${String.fromCharCode(65 + index)}. ${answer}`;

        button.addEventListener("click", () => {
            selectAnswer(index);
        });

        answersElement.appendChild(button);
    });

    if (window.lucide) {
        lucide.createIcons();
    }
}


// =============================================
// 9. ANSWER SELECTION
// =============================================

function selectAnswer(index) {

    if (questionAnswered) return;

    selectedAnswer = index;

    const buttons = document.querySelectorAll(".answer-option");

    buttons.forEach((button, buttonIndex) => {

        button.classList.toggle(
            "selected",
            buttonIndex === index
        );

    });

    checkAnswer();
}


// =============================================
// 10. VALIDATE ANSWER
// =============================================

function checkAnswer() {

    if (
        selectedAnswer === null ||
        questionAnswered ||
        currentQuestion === null
    ) {
        return;
    }

    questionAnswered = true;

    const question = questions[currentQuestion];

    const buttons = document.querySelectorAll(".answer-option");

    buttons.forEach((button, index) => {

        button.disabled = true;

        if (index === question.correct) {
            button.classList.add("correct");
        }

        if (
            index === selectedAnswer &&
            selectedAnswer !== question.correct
        ) {
            button.classList.add("incorrect");
        }

    });

    state.completed++;

    state.answeredQuestions.push(currentQuestion);

    if (selectedAnswer === question.correct) {

        state.xp += 50;

        if (feedbackElement) {
            feedbackElement.textContent =
                `Correct! +50 XP. ${question.explanation}`;

            feedbackElement.classList.add("success");
        }

    } else {

        if (feedbackElement) {
            feedbackElement.textContent =
                `Not quite! ${question.explanation}`;

            feedbackElement.classList.add("error");
        }

    }

    updateStreak();
    updateDashboard();
    saveProgress();

    if (nextButton) {
        nextButton.disabled = false;
    }
}


// =============================================
// 11. ACHIEVEMENTS
// =============================================

function unlockAchievement(id) {

    const achievement = document.getElementById(id);

    if (!achievement) return;

    if (!state.achievements.includes(id)) {
        state.achievements.push(id);
    }

    achievement.classList.add("unlocked");

    const status = achievement.querySelector(".locked");

    if (status) {
        status.textContent = "Unlocked!";
    }
}

function updateAchievements() {

    if (state.completed >= 1) {
        unlockAchievement("firstAchievement");
    }

    if (state.xp >= 100) {
        unlockAchievement("xpAchievement");
    }

    if (state.completed >= 10) {
        unlockAchievement("masterAchievement");
    }

    saveProgress();
}


// =============================================
// 12. RESTORE ACHIEVEMENTS
// =============================================

function restoreAchievements() {

    state.achievements.forEach(id => {

        const achievement = document.getElementById(id);

        if (achievement) {

            achievement.classList.add("unlocked");

            const status = achievement.querySelector(".locked");

            if (status) {
                status.textContent = "Unlocked!";
            }

        }

    });

}


// =============================================
// 13. NEXT QUESTION BUTTON
// =============================================

if (nextButton) {

    nextButton.addEventListener("click", () => {

        if (!questionAnswered) return;

        getNextQuestion();

    });

}


// =============================================
// 14. THEME SWITCHER
// =============================================

if (themeToggle) {

    themeToggle.addEventListener("click", () => {

        document.body.classList.toggle("light-theme");

        const isLight = document.body.classList.contains("light-theme");

        try {
            localStorage.setItem(
                "devquestTheme",
                isLight ? "light" : "dark"
            );
        } catch (error) {
            console.warn("Could not save theme preference:", error);
        }

    });

}


// =============================================
// 15. RESTORE THEME
// =============================================

try {

    const savedTheme = localStorage.getItem("devquestTheme");

    if (savedTheme === "light") {
        document.body.classList.add("light-theme");
    }

} catch (error) {
    console.warn("Could not restore theme:", error);
}


// =============================================
// 16. INITIALISE APPLICATION
// =============================================

function init() {

    restoreAchievements();

    updateDashboard();

    getNextQuestion();

    if (window.lucide) {
        lucide.createIcons();
    }

    console.log("DevQuest successfully initialised!");

}

init();


// =============================================
// 17. DEVQUEST CODE PLAYGROUND
// =============================================

const codeEditor = document.getElementById("codeEditor");
const runCodeButton = document.getElementById("runCode");
const consoleOutput = document.getElementById("consoleOutput");
const clearConsoleButton = document.getElementById("clearConsole");
const lineNumbers = document.getElementById("lineNumbers");
const editorStatus = document.getElementById("editorStatus");

let activeIframe = null;
let executionTimer = null;


// =============================================
// 18. UPDATE LINE NUMBERS
// =============================================

function updateLineNumbers() {

    if (!codeEditor || !lineNumbers) return;

    const totalLines = codeEditor.value.split("\n").length;

    lineNumbers.textContent = Array.from({ length: totalLines },
        (_, index) => index + 1
    ).join("\n");

}

if (codeEditor) {

    codeEditor.addEventListener("input", updateLineNumbers);

    codeEditor.addEventListener("scroll", () => {

        if (lineNumbers) {
            lineNumbers.scrollTop = codeEditor.scrollTop;
        }

    });

}


// =============================================
// 19. SUPPORT TAB INDENTATION
// =============================================

if (codeEditor) {

    codeEditor.addEventListener("keydown", (event) => {

        if (event.key === "Tab") {

            event.preventDefault();

            const start = codeEditor.selectionStart;
            const end = codeEditor.selectionEnd;

            codeEditor.setRangeText(
                "    ",
                start,
                end,
                "end"
            );

            updateLineNumbers();

        }

        if (
            (event.ctrlKey || event.metaKey) &&
            event.key === "Enter"
        ) {

            runCode();

        }

    });

}


// =============================================
// 20. FORMAT CONSOLE OUTPUT
// =============================================

function formatConsoleValue(value) {

    if (typeof value === "string") {
        return value;
    }

    if (value === undefined) {
        return "undefined";
    }

    if (typeof value === "function") {
        return value.toString();
    }

    try {

        const result = JSON.stringify(value, null, 2);

        return result === undefined ? String(value) : result;

    } catch (error) {

        return String(value);

    }

}


// =============================================
// 21. DISPLAY CONSOLE MESSAGE
// =============================================

function displayConsoleMessage(type, values) {

    if (!consoleOutput) return;

    const output = document.createElement("div");

    if (type === "runtime-error" || type === "console-error") {
        output.className = "console-error";
    } else {
        output.className = "console-line";
    }

    output.textContent = values.join(" ");

    consoleOutput.appendChild(output);

}


// =============================================
// 22. RUN JAVASCRIPT IN SANDBOXED IFRAME
// =============================================

function runCode() {

    if (!codeEditor || !consoleOutput || !editorStatus) {
        console.error("Code Playground HTML elements are missing.");
        return;
    }

    const userCode = codeEditor.value;

    // Remove any previous execution.
    if (activeIframe) {
        activeIframe.remove();
        activeIframe = null;
    }

    if (executionTimer) {
        clearTimeout(executionTimer);
        executionTimer = null;
    }

    consoleOutput.innerHTML = "";

    editorStatus.textContent = "Running...";

    const iframe = document.createElement("iframe");

    iframe.setAttribute("sandbox", "allow-scripts");

    iframe.style.display = "none";

    activeIframe = iframe;

    // Encode the code safely before placing it in the iframe.
    const encodedCode = JSON.stringify(userCode).replace(
        /</g,
        "\\u003c"
    );

    iframe.srcdoc = `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
        </head>
        <body>

            <script>

                const userCode = ${encodedCode};

                const sendOutput = (type, values) => {

                    parent.postMessage({
                        source: "devquest",
                        type: type,
                        values: values
                    }, "*");

                };

                console.log = (...values) => {

                    sendOutput(
                        "log",
                        values.map(value => {

                            if (typeof value === "string") {
                                return value;
                            }

                            try {
                                const result = JSON.stringify(value, null, 2);

                                return result === undefined
                                    ? String(value)
                                    : result;

                            } catch (error) {
                                return String(value);
                            }

                        })
                    );

                };

                console.error = (...values) => {

                    sendOutput(
                        "console-error",
                        values.map(value => String(value))
                    );

                };

                console.warn = (...values) => {

                    sendOutput(
                        "console-error",
                        values.map(value => String(value))
                    );

                };

                window.onerror = (message) => {

                    sendOutput(
                        "runtime-error",
                        [String(message)]
                    );

                };

                try {

                    (0, eval)(userCode);

                    sendOutput("complete", []);

                } catch (error) {

                    sendOutput(
                        "runtime-error",
                        [error.message]
                    );

                }

            <\/script>

        </body>
        </html>
    `;

    // Listen for messages from this specific iframe.
    const handleMessage = (event) => {

        if (event.source !== iframe.contentWindow) return;

        if (!event.data ||
            event.data.source !== "devquest"
        ) {
            return;
        }

        const { type, values } = event.data;

        if (
            type === "log" ||
            type === "console-error" ||
            type === "runtime-error"
        ) {

            displayConsoleMessage(
                type,
                Array.isArray(values) ? values : []
            );

        }

        if (type === "complete" || type === "runtime-error") {

            if (type === "complete") {
                editorStatus.textContent = "Execution complete";
            } else {
                editorStatus.textContent = "Error";
            }

            window.removeEventListener("message", handleMessage);

            if (executionTimer) {
                clearTimeout(executionTimer);
                executionTimer = null;
            }

            iframe.remove();

            if (activeIframe === iframe) {
                activeIframe = null;
            }

        }

    };

    window.addEventListener("message", handleMessage);

    // Add the iframe to the page so it can execute.
    document.body.appendChild(iframe);

    // Basic timeout for executions that do not finish.
    executionTimer = setTimeout(() => {

        window.removeEventListener("message", handleMessage);

        iframe.remove();

        if (activeIframe === iframe) {
            activeIframe = null;
        }

        editorStatus.textContent = "Execution timed out";

        displayConsoleMessage(
            "runtime-error", ["Execution timed out. Check your code."]
        );

        executionTimer = null;

    }, 3000);

}


// =============================================
// 23. RUN BUTTON
// =============================================

if (runCodeButton) {

    runCodeButton.addEventListener("click", runCode);

}


// =============================================
// 24. CLEAR CONSOLE
// =============================================

if (clearConsoleButton) {

    clearConsoleButton.addEventListener("click", () => {

        if (consoleOutput) {

            consoleOutput.innerHTML = `
                <p class="console-placeholder">
                    Console cleared. Run your code to see output.
                </p>
            `;

        }

        if (editorStatus) {
            editorStatus.textContent = "Ready";
        }

    });

}


// =============================================
// 25. INITIALISE PLAYGROUND
// =============================================

updateLineNumbers();

console.log("DevQuest Code Playground initialised!");