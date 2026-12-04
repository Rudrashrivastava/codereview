export const HERO_QUESTIONS = [
    "Why does sumArray return NaN on [10, 20]?",
    "Which line leaks memory in this closure?",
    "How do I fix this off-by-one loop bug?",
];

export const SCRIPTED_DEMOS = [
    {
        id: "sum-nan",
        label: "Why sumArray returns NaN",
        question: "Why does sumArray return NaN on [10, 20, 30]?",
        summaryTime: "1.5 s",
        sources: [
            {
                id: 1,
                title: "sumArray.js · Line 3",
                tag: "Initialization",
                quote: "let sum; // undefined + number becomes NaN",
            },
            {
                id: 2,
                title: "sumArray.js · Line 4",
                tag: "Loop Boundary",
                quote: "for (let i = 0; i <= nums.length; i++)",
            },
            {
                id: 3,
                title: "Dry Run Trace · Step 4",
                tag: "Memory State",
                quote: "nums[3] reads undefined past the last index",
            },
        ],
        segments: [
            { text: "Your loop fails for two concrete reasons." },
            { text: "First, " },
            { text: "sum" },
            { text: " starts uninitialized as " },
            { text: "undefined," },
            { text: " so adding the first element immediately evaluates to " },
            { text: "NaN" },
            { cite: 1 },
            { text: ". Second, using " },
            { text: "<=" },
            { text: " instead of " },
            { text: "<" },
            { text: " steps one index past the array end" },
            { cite: 2 },
            { text: ", reading " },
            { text: "nums[3]" },
            { text: " as " },
            { text: "undefined" },
            { cite: 3 },
            { text: ". Initialize " },
            { text: "let sum = 0" },
            { text: " and stop at " },
            { text: "i < nums.length." },
        ],
    },
    {
        id: "closure-leak",
        label: "Closure & var scope leak",
        question: "Which line causes every callback in fetchData to print 10000?",
        summaryTime: "1.4 s",
        sources: [
            {
                id: 1,
                title: "fetchData.js · Line 4",
                tag: "Function Scope",
                quote: "for (var i = 0; i < 10000; i++)",
            },
            {
                id: 2,
                title: "fetchData.js · Line 6",
                tag: "Shared Closure",
                quote: "list.push(function() { return i; })",
            },
            {
                id: 3,
                title: "fetchData.js · Line 12",
                tag: "Promise Chain",
                quote: "fetch(...).then(res => res.json()) // no catch",
            },
        ],
        segments: [
            { text: "Because " },
            { text: "var" },
            { text: " is function-scoped rather than block-scoped, all 10,000 closures share one binding for " },
            { text: "i" },
            { cite: 1 },
            { text: ". By the time any function runs, the loop has finished and " },
            { text: "i" },
            { text: " equals 10000" },
            { cite: 2 },
            { text: ". Switch to " },
            { text: "let i" },
            { text: " and attach a " },
            { text: ".catch()" },
            { text: " handler to the fetch chain" },
            { cite: 3 },
            { text: "." },
        ],
    },
    {
        id: "sql-injection",
        label: "SQL injection & file leak",
        question: "Is get_user_data safe to run in production?",
        summaryTime: "1.6 s",
        sources: [
            {
                id: 1,
                title: "user_repo.py · Line 4",
                tag: "Security Risk",
                quote: "query = f\"SELECT * FROM users WHERE id = '{user_id}'\"",
            },
            {
                id: 2,
                title: "user_repo.py · Line 8",
                tag: "Resource Handle",
                quote: "log_file = open('query_logs.txt', 'a')",
            },
        ],
        segments: [
            { text: "No — interpolating " },
            { text: "user_id" },
            { text: " directly into an f-string lets attackers alter the SQL query" },
            { cite: 1 },
            { text: ". Use parameterized placeholders instead. Also wrap file writes inside a " },
            { text: "with open(...)" },
            { text: " block so the file descriptor always closes even on exceptions" },
            { cite: 2 },
            { text: "." },
        ],
    },
];

export const PERMISSION_PROFILES = [
    {
        id: "student",
        label: "Aarav, Student",
        note: "Students only view their own code reviews and personal practice logs.",
        sentences: [
            { text: "Saved review: sumArray() loop dry run and O(n) complexity trace.", allowed: true },
            { text: "Peer submission #42 from Batch B Java evaluation queue.", allowed: false },
            { text: "Instructor rubric overrides and global workspace API keys.", allowed: false },
        ],
    },
    {
        id: "mentor",
        label: "Priya, Mentor",
        note: "Mentors access assigned cohort reviews while system keys remain hidden.",
        sentences: [
            { text: "Saved review: sumArray() loop dry run and O(n) complexity trace.", allowed: true },
            { text: "Peer submission #42 from Batch B Java evaluation queue.", allowed: true },
            { text: "Instructor rubric overrides and global workspace API keys.", allowed: false },
        ],
    },
    {
        id: "admin",
        label: "Kabir, Admin",
        note: "Workspace leads inspect full diagnostics, rubrics, and provider health.",
        sentences: [
            { text: "Saved review: sumArray() loop dry run and O(n) complexity trace.", allowed: true },
            { text: "Peer submission #42 from Batch B Java evaluation queue.", allowed: true },
            { text: "Instructor rubric overrides and global workspace API keys.", allowed: true },
        ],
    },
];

export const ORBIT_APPS = [
    { label: "JS", orbit: "outer", delay: "0s" },
    { label: "PY", orbit: "outer", delay: "-5s" },
    { label: "TS", orbit: "outer", delay: "-10s" },
    { label: "C++", orbit: "outer", delay: "-15s" },
    { label: "JAVA", orbit: "inner", delay: "0s" },
    { label: "SQL", orbit: "inner", delay: "-4.6s" },
    { label: "HTML", orbit: "inner", delay: "-9.3s" },
];

export const MULTILINGUAL_SAMPLES = [
    {
        lang: "English",
        question: "Why did my loop skip the last item?",
        answer: "Use i < arr.length so the index stops at the final element cleanly.",
    },
    {
        lang: "Français",
        question: "Pourquoi ma boucle a-t-elle sauté le dernier élément ?",
        answer: "Utilisez i < arr.length pour parcourir exactement jusqu'au dernier indice.",
    },
    {
        lang: "Deutsch",
        question: "Warum hat meine Schleife das letzte Element übersprungen?",
        answer: "Verwende i < arr.length, damit der Index exakt beim letzten Element endet.",
    },
    {
        lang: "日本語",
        question: "なぜループの最後の要素がスキップされたのですか？",
        answer: "i < arr.length を使うと最後の要素まで正確に処理できます。",
    },
];

export const RESULT_METRICS = [
    {
        target: 92,
        suffix: "%",
        decimals: 0,
        label: "First-try bug clarity reported by beginner learners",
    },
    {
        target: 1.8,
        suffix: " s",
        decimals: 1,
        label: "Median analysis & dry-run generation time",
    },
    {
        target: 14,
        suffix: " h",
        decimals: 0,
        label: "Saved per student each week debugging syntax errors",
    },
];
