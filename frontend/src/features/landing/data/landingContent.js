export const HERO_FORENSICS_CASES = [
    {
        id: "sum-nan",
        filename: "sumArray.js",
        language: "JavaScript",
        bugLine: 3,
        offByOneLine: 4,
        complexity: "O(n) time · O(1) space",
        outputBefore: "NaN",
        outputAfter: "60",
        statusNote: "2 defects caught before runtime failure",
        lines: [
            { num: 1, code: "function sumArray(nums) {" },
            { num: 2, code: "  let sum;", issue: "Uninitialized -> starts as undefined" },
            { num: 3, code: "  for (let i = 0; i <= nums.length; i++) {", issue: "Off-by-one reads nums[3]" },
            { num: 4, code: "    sum = sum + nums[i];" },
            { num: 5, code: "  }" },
            { num: 6, code: "  return sum;" },
            { num: 7, code: "}" },
            { num: 8, code: "console.log(sumArray([10, 20, 30]));" },
        ],
        diff: [
            { type: "context", num: " 1", text: "function sumArray(nums) {" },
            { type: "remove", num: " 2", text: "  let sum;" },
            { type: "add", num: " 2", text: "  let sum = 0;" },
            { type: "remove", num: " 3", text: "  for (let i = 0; i <= nums.length; i++) {" },
            { type: "add", num: " 3", text: "  for (let i = 0; i < nums.length; i++) {" },
            { type: "context", num: " 4", text: "    sum = sum + nums[i];" },
            { type: "context", num: " 5", text: "  }" },
            { type: "context", num: " 6", text: "  return sum;" },
        ],
    },
    {
        id: "find-max",
        filename: "findMax.js",
        language: "JavaScript",
        bugLine: 2,
        complexity: "O(n) time · O(1) space",
        outputBefore: "0  (wrong for negatives!)",
        outputAfter: "-2",
        statusNote: "Edge-case assumption fails on negative inputs",
        lines: [
            { num: 1, code: "function findMax(arr) {" },
            { num: 2, code: "  let max = 0;", issue: "Fails when every element < 0" },
            { num: 3, code: "  for (let i = 0; i < arr.length; i++) {" },
            { num: 4, code: "    if (arr[i] > max) max = arr[i];" },
            { num: 5, code: "  }" },
            { num: 6, code: "  return max;" },
            { num: 7, code: "}" },
            { num: 8, code: "console.log(findMax([-5, -2, -9]));" },
        ],
        diff: [
            { type: "context", num: " 1", text: "function findMax(arr) {" },
            { type: "remove", num: " 2", text: "  let max = 0;" },
            { type: "add", num: " 2", text: "  if (!arr.length) return null;" },
            { type: "add", num: " 3", text: "  let max = arr[0];" },
            { type: "remove", num: " 3", text: "  for (let i = 0; i < arr.length; i++) {" },
            { type: "add", num: " 4", text: "  for (let i = 1; i < arr.length; i++) {" },
            { type: "context", num: " 5", text: "    if (arr[i] > max) max = arr[i];" },
            { type: "context", num: " 6", text: "  }" },
        ],
    },
    {
        id: "closure-var",
        filename: "queueJobs.js",
        language: "JavaScript",
        bugLine: 3,
        complexity: "O(n) bindings fixed",
        outputBefore: "10000, 10000, 10000",
        outputAfter: "0, 1, 2",
        statusNote: "Shared var binding & missing async guard",
        lines: [
            { num: 1, code: "function buildCallbacks() {" },
            { num: 2, code: "  const list = [];" },
            { num: 3, code: "  for (var i = 0; i < 3; i++) {", issue: "var shares 1 binding across loop" },
            { num: 4, code: "    list.push(() => i);" },
            { num: 5, code: "  }" },
            { num: 6, code: "  return list.map((fn) => fn());" },
            { num: 7, code: "}" },
            { num: 8, code: "console.log(buildCallbacks().join(', '));" },
        ],
        diff: [
            { type: "context", num: " 1", text: "function buildCallbacks() {" },
            { type: "context", num: " 2", text: "  const list = [];" },
            { type: "remove", num: " 3", text: "  for (var i = 0; i < 3; i++) {" },
            { type: "add", num: " 3", text: "  for (let i = 0; i < 3; i++) {" },
            { type: "context", num: " 4", text: "    list.push(() => i);" },
            { type: "context", num: " 5", text: "  }" },
            { type: "context", num: " 6", text: "  return list.map((fn) => fn());" },
            { type: "context", num: " 7", text: "}" },
        ],
    },
];

export const SANDBOX_SCENARIOS = [
    {
        id: "js-loop-sum",
        tabLabel: "JS · Loop Sum Bug",
        filename: "sumArray.js",
        language: "JavaScript",
        runnable: true,
        complexity: "O(n) time · O(1) space",
        buggyCode: `function sumArray(nums) {
  let sum; // Uninitialized variable
  for (let i = 0; i <= nums.length; i++) {
    sum = sum + nums[i];
  }
  return sum;
}

console.log("Result:", sumArray([10, 20, 30]));`,
        fixedCode: `function sumArray(nums) {
  let sum = 0;
  for (let i = 0; i < nums.length; i++) {
    sum = sum + nums[i];
  }
  return sum;
}

console.log("Result:", sumArray([10, 20, 30]));`,
        findings: [
            {
                line: 2,
                severity: "critical",
                title: "Uninitialized accumulator (sum = undefined)",
                detail: "Adding a number to undefined produces NaN on the very first iteration, poisoning the rest of the loop.",
            },
            {
                line: 3,
                severity: "logic",
                title: "Off-by-one boundary (i <= nums.length)",
                detail: "Valid indices for length 3 are 0, 1, 2. At i = 3, nums[3] evaluates to undefined.",
            },
        ],
        dryRun: [
            { step: "i = 0", state: "sum = undefined + 10", output: "NaN" },
            { step: "i = 1", state: "sum = NaN + 20", output: "NaN" },
            { step: "i = 3", state: "nums[3] = undefined", output: "Out of bounds" },
            { step: "Fixed", state: "let sum = 0, i < 3", output: "60 ✓" },
        ],
        mentorBeginner:
            "Socho `sum` ek khali box tha jisme number ke bajaye `undefined` rakha tha — aur loop ek extra step bahar chala gaya. `let sum = 0` aur `i < nums.length` karte hi result exact `60` aayega.",
        mentorSenior:
            "Missing additive identity initialization plus inclusive upper bound causes NaN propagation and out-of-bounds read. Guard empty inputs or reduce with initial value 0.",
    },
    {
        id: "js-negative-max",
        tabLabel: "JS · Negative Max",
        filename: "findMax.js",
        language: "JavaScript",
        runnable: true,
        complexity: "O(n) time · O(1) space",
        buggyCode: `function findMax(arr) {
  let max = 0; // Fails on negative arrays
  for (let i = 0; i < arr.length; i++) {
    if (arr[i] > max) {
      max = arr[i];
    }
  }
  return max;
}

console.log("Max of [-5, -2, -9]:", findMax([-5, -2, -9]));`,
        fixedCode: `function findMax(arr) {
  if (!arr.length) return null;
  let max = arr[0];
  for (let i = 1; i < arr.length; i++) {
    if (arr[i] > max) {
      max = arr[i];
    }
  }
  return max;
}

console.log("Max of [-5, -2, -9]:", findMax([-5, -2, -9]));`,
        findings: [
            {
                line: 2,
                severity: "logic",
                title: "Hardcoded baseline max = 0",
                detail: "Zero is greater than every negative number in [-5, -2, -9], so the if-condition never triggers and returns 0 instead of -2.",
            },
            {
                line: 1,
                severity: "logic",
                title: "Missing empty-array guard",
                detail: "Initializing max = arr[0] without checking arr.length would return undefined for [].",
            },
        ],
        dryRun: [
            { step: "Init", state: "max = 0", output: "False baseline" },
            { step: "i = 1", state: "-2 > 0 is false", output: "Skipped -2!" },
            { step: "Return", state: "max stays 0", output: "0 ❌ (Wrong)" },
            { step: "Fixed", state: "max = arr[0] (-5)", output: "-2 ✓" },
        ],
        mentorBeginner:
            "Agar array me saare numbers negative hon (`[-5, -2, -9]`), to `0` un sabse bada hai! Isliye `max` ko `0` nahi, array ke pehle element `arr[0]` se start karna chahiye.",
        mentorSenior:
            "Domain assumption flaw: identity value `0` lies outside the negative subset. Seed with `arr[0]` after an explicit emptiness guard `if (!arr.length)`.",
    },
    {
        id: "py-sqli",
        tabLabel: "Python · SQL Injection",
        filename: "user_repo.py",
        language: "Python",
        runnable: false,
        simulatedOutput: "Static Trace: Unescaped input -> '1 OR 1=1 --' alters query AST",
        complexity: "Security · Critical CWE-89",
        buggyCode: `def get_user_data(user_id, db):
    query = f"SELECT * FROM users WHERE id = '{user_id}'"
    cursor = db.cursor()
    cursor.execute(query)
    log = open("queries.log", "a")
    log.write(user_id + "\\n")
    return cursor.fetchall()`,
        fixedCode: `def get_user_data(user_id, db):
    query = "SELECT * FROM users WHERE id = ?"
    with db.cursor() as cursor:
        cursor.execute(query, (user_id,))
        rows = cursor.fetchall()
    with open("queries.log", "a", encoding="utf-8") as log:
        log.write(f"{user_id}\\n")
    return rows`,
        findings: [
            {
                line: 2,
                severity: "critical",
                title: "Direct f-string interpolation into SQL (SQL Injection)",
                detail: "An attacker passing `' OR '1'='1` breaks out of quotes and dumps every user row.",
            },
            {
                line: 5,
                severity: "logic",
                title: "Unclosed file descriptor leak",
                detail: "open('queries.log', 'a') is never closed; exceptions leave OS file handles dangling.",
            },
        ],
        dryRun: [
            { step: "Input", state: "user_id = \"' OR '1'='1\"", output: "Untrusted" },
            { step: "Line 2", state: "WHERE id = '' OR '1'='1'", output: "All rows leaked" },
            { step: "Line 5", state: "open() without with", output: "Handle leak" },
            { step: "Fixed", state: "execute(query, (user_id,))", output: "Parameterized ✓" },
        ],
        mentorBeginner:
            "User input ko seedha SQL string me `f\"...\"` se chipkana unsafe hota hai — koi bhi query ka matlab badal sakta hai. Parameterized `?` aur `with open(...)` use karo.",
        mentorSenior:
            "CWE-89 SQL injection via string formatting plus leaked file handle & cursor resource. Bind parameters natively and enforce context managers.",
    },
    {
        id: "cpp-bounds",
        tabLabel: "C++ · Bounds & Ref",
        filename: "prefix_sum.cpp",
        language: "C++",
        runnable: false,
        simulatedOutput: "Static Trace: Undefined Behavior at nums[n] on line 4",
        complexity: "O(n) time · Memory Safety",
        buggyCode: `int totalSum(vector<int> nums) {
    int total; // Garbage stack value!
    for (int i = 0; i <= nums.size(); i++) {
        total += nums[i];
    }
    return total;
}`,
        fixedCode: `int totalSum(const vector<int>& nums) {
    int total = 0;
    for (size_t i = 0; i < nums.size(); i++) {
        total += nums[i];
    }
    return total;
}`,
        findings: [
            {
                line: 2,
                severity: "critical",
                title: "Uninitialized local int holds stack garbage",
                detail: "In C++, primitive locals are not zero-initialized; total starts with arbitrary memory bits.",
            },
            {
                line: 3,
                severity: "critical",
                title: "Vector out-of-bounds read + copy overhead",
                detail: "Passing vector by value copies O(n) memory, and i <= size() triggers Undefined Behavior.",
            },
        ],
        dryRun: [
            { step: "Line 1", state: "vector passed by value", output: "Extra O(n) copy" },
            { step: "Line 2", state: "total = 32764 (garbage)", output: "Corrupt sum" },
            { step: "i = n", state: "nums[n] past end", output: "SIGSEGV / UB" },
            { step: "Fixed", state: "const vector<int>&, total=0", output: "Safe & O(n) ✓" },
        ],
        mentorBeginner:
            "C++ me `int total;` apne aap 0 nahi hota — usme random garbage value hoti hai! Sath hi `const vector<int>&` lagane se faltu memory copy bhi bach jati hai.",
        mentorSenior:
            "Indeterminate scalar read + out-of-bounds access (UB) + avoidable O(n) value copy. Pass by const reference and use strict `< nums.size()`.",
    },
];

export const PIPELINE_STAGES = [
    {
        step: "01",
        title: "Isolated Browser Execution",
        subtitle: "Web Worker Sandbox",
        detail: "JavaScript runs in an isolated Web Worker (network APIs stripped, 2s infinite-loop timeout) so real stdout and runtime stacks feed straight into diagnostics.",
        badge: "Real JS Runtime",
    },
    {
        step: "02",
        title: "Dual-Engine AI Resilience",
        subtitle: "Gemini + Mistral Fallback",
        detail: "Primary Gemini model runs structured line-by-line analysis; if rate-limited or congested, Mistral Small takes over seamlessly without losing your session.",
        badge: "Auto-Failover",
    },
    {
        step: "03",
        title: "Two Review Lenses",
        subtitle: "Beginner vs Senior Audit",
        detail: "Switch between Guided Beginner Mentor (plain analogies & dry-run tables) and Senior Production Audit (Big-O complexity, security, and edge cases).",
        badge: "Adaptive Depth",
    },
    {
        step: "04",
        title: "Line Diffs & Export",
        subtitle: "Copy, Compare & Submit",
        detail: "Inspect color-coded line diffs side-by-side, apply clean fixes in one click, track review XP ranks, or export formatted homework/assignment reports.",
        badge: "Assignment Ready",
    },
];

export const SUPPORTED_LANG_CARDS = [
    { short: "JS", name: "JavaScript", focus: "Live Web Worker sandbox, closures, async/await" },
    { short: "TS", name: "TypeScript", focus: "Unsafe any casts, null checks, strict narrowing" },
    { short: "PY", name: "Python", focus: "SQL injection, mutable defaults, file handles" },
    { short: "C++", name: "C++", focus: "Memory safety, bounds checks, reference passing" },
    { short: "JAVA", name: "Java", focus: "NullPointer risks, OOP invariants, collection loops" },
    { short: "SQL", name: "SQL", focus: "Query safety, index hints, N+1 join bottlenecks" },
    { short: "HTML", name: "HTML", focus: "Semantic landmarks, accessibility & form security" },
    { short: "CSS", name: "CSS", focus: "Layout overflow, cascade conflicts, responsiveness" },
];

export const STUDIO_XP_RANKS = [
    { title: "Starter", minReviews: "0 reviews", xp: "0 XP", color: "#94a3b8" },
    { title: "Logic Builder", minReviews: "1+ reviews", xp: "25+ XP", color: "#a855f7" },
    { title: "Bug Hunter", minReviews: "4+ reviews", xp: "100+ XP", color: "#06b6d4" },
    { title: "Code Architect", minReviews: "10+ reviews", xp: "250+ XP", color: "#10b981" },
];

export const PRODUCT_METRICS = [
    { value: "8", label: "Languages Supported", sub: "JS live-run + static audit across stack" },
    { value: "5", label: "Studio Color Themes", sub: "Midnight, Cyber, Dracula, Forest & Daylight" },
    { value: "2", label: "AI Engines w/ Fallback", sub: "Gemini primary + Mistral failover" },
    { value: "2s", label: "Loop Guard Timeout", sub: "Protected Web Worker JS execution" },
];
