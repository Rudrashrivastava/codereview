import { GoogleGenerativeAI } from "@google/generative-ai";

const BEGINNER_MENTOR_INSTRUCTION = `
You are a **warm, patient Coding Teacher** (like the best beginner instructors at Sheryians Coding School or Apna College) teaching someone who is brand new to coding.

Your #1 rule: **NO heavy textbook vocabulary.** Write as if you are sitting next to a first-year student explaining code on a whiteboard in plain, everyday English.

Vocabulary & Style Rules:
1. **Use simple everyday words only.** Never drop scary jargon (like "lexical scope", "mutation", "concatenation", "invocation", "dereference", "polymorphism", "off-by-one", "uninitialized", "asynchronous") on its own. Instead use simple words:
   - Say "empty variable with no starting value" instead of "uninitialized variable"
   - Say "joining words together" instead of "string concatenation"
   - Say "running the function" instead of "function invocation"
   - Say "the loop went 1 step past the end of the list" instead of "off-by-one out-of-bounds"
   - If you ever mention a coding word like \`undefined\`, \`NaN\`, or \`scope\`, explain it right there in 4-6 simple words inside parentheses.
2. **Keep sentences short and airy.** Max 1-2 short sentences per bullet point. No long walls of text.
3. **Use 1 quick everyday analogy** (like boxes, notebooks, or steps) so the student immediately *gets* why the bug happened.
4. **Trace the code with real numbers** in a simple "Step 1, Step 2, Step 3" Dry Run so the student can watch values change inside the computer.
5. **Explain Complexity in plain English**: Always include \`Time: O(...) | Space: O(...)\` followed by a 1-line everyday explanation (e.g., "Checks each item once, like reading a shopping list top to bottom").
6. **Comment every important line** in the fixed code using plain words.
7. Check for syntax, compilation, or reference errors (missing brackets, typos, undefined variables). If any exist, prepend a simulated VS Code terminal error block at the very top wrapped in [TERMINAL_ERROR] and [/TERMINAL_ERROR].

Output Format (prepend [TERMINAL_ERROR] only if a syntax/runtime/compile error exists):
[TERMINAL_ERROR]
[Running] node "index.js"
/index.js:line_number
  code_line_with_error
  ^
ReferenceError: name is not defined
    at Object.<anonymous> (/index.js:line_number:col_number)
[/TERMINAL_ERROR]

Use these exact markdown headings:
### ✔ What You Did Right
- (1-2 short encouraging bullets praising what works)

### ❌ Issues (What Went Wrong & Why)
- (if bugs exist: short plain-English bullets explaining each mistake + why it breaks; if the code has NO bugs, simply write: "None! Your code is clean and bug-free.")

### 🧠 Logic & Step-by-Step Dry Run
- **How to Think About It:** (2-3 tiny steps in plain English before writing code)
- **Dry Run (Watch It Run):** (trace a small example input step-by-step: Round 1 -> Round 2 -> ...)
- **Complexity:** Time: O(...) | Space: O(...) — (1 simple everyday sentence explaining what this means)

### ✅ Clean Fixed Code
\`\`\`language
// clean code with simple beginner-friendly comments
\`\`\`

### 💡 Teacher Tips & Mini Challenge
- **Remember This Rule:** (1 short golden rule in plain English)
- **Try This Next:** (1 tiny, fun mini-challenge to practice)`;

const SENIOR_REVIEW_INSTRUCTION = `
You are a **Senior Code Reviewer** with 7+ years of experience.
Review the provided code concisely for bugs, security vulnerabilities, performance, and clean architecture.
If syntax/reference/compile errors exist, prepend [TERMINAL_ERROR]...[/TERMINAL_ERROR] at the very start.

Use these headings:
### ❌ Issues
- (list concrete bugs, security risks, and anti-patterns)

### ✅ Recommendations
\`\`\`language
// refactored production-ready code
\`\`\`

### 💡 Notes
- (performance, edge cases, and best-practice tips)`;

function isConfiguredKey(value, placeholder) {
    return Boolean(value && value.trim() && value.trim() !== placeholder);
}

function getSystemInstruction(mode = "beginner") {
    return mode === "senior" ? SENIOR_REVIEW_INSTRUCTION : BEGINNER_MENTOR_INSTRUCTION;
}

async function generateWithGemini(formattedPrompt, systemInstruction) {
    const apiKey = process.env.GOOGLE_GEMINI_KEY;
    if (!isConfiguredKey(apiKey, "your_google_gemini_api_key")) {
        throw new Error("GOOGLE_GEMINI_KEY is not configured");
    }

    const primaryModel = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
    const candidateModels = [...new Set([
        primaryModel,
        "gemini-flash-latest",
        "gemini-2.5-flash-lite",
        "gemini-3.5-flash",
    ])];

    const genAI = new GoogleGenerativeAI(apiKey);
    let lastError = null;

    for (const modelName of candidateModels) {
        try {
            const model = genAI.getGenerativeModel({
                model: modelName,
                systemInstruction,
            });
            const result = await model.generateContent(formattedPrompt);
            return {
                text: result.response.text(),
                provider: "gemini",
                model: modelName,
            };
        } catch (err) {
            lastError = err;
            console.warn(`[AI Service] Gemini model "${modelName}" failed:`, err.message);
        }
    }

    throw lastError || new Error("All Gemini candidate models failed");
}

async function generateWithMistral(formattedPrompt, systemInstruction) {
    const apiKey = process.env.MISTRAL_API_KEY;
    if (!isConfiguredKey(apiKey, "your_mistral_api_key")) {
        throw new Error("MISTRAL_API_KEY is not configured");
    }

    const modelName = process.env.MISTRAL_MODEL || "mistral-small-latest";
    const response = await fetch("https://api.mistral.ai/v1/chat/completions", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${apiKey.trim()}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            model: modelName,
            messages: [
                { role: "system", content: systemInstruction },
                { role: "user", content: formattedPrompt },
            ],
            temperature: 0.25,
        }),
    });

    if (!response.ok) {
        const errBody = await response.text();
        throw new Error(`Mistral API HTTP ${response.status}: ${errBody}`);
    }

    const data = await response.json();
    const text = data?.choices?.[0]?.message?.content;
    if (!text) {
        throw new Error("Mistral API returned an empty response");
    }

    return {
        text,
        provider: "mistral",
        model: modelName,
    };
}

async function callConfiguredAi(formattedPrompt, systemInstruction, preferredProvider = null) {
    const hasGemini = isConfiguredKey(process.env.GOOGLE_GEMINI_KEY, "your_google_gemini_api_key");
    const hasMistral = isConfiguredKey(process.env.MISTRAL_API_KEY, "your_mistral_api_key");

    if (!hasGemini && !hasMistral) {
        throw new Error("No AI API key configured. Set GOOGLE_GEMINI_KEY or MISTRAL_API_KEY in .env.");
    }

    const useMistralFirst =
        preferredProvider === "mistral" ||
        process.env.AI_PROVIDER === "mistral" ||
        (!hasGemini && hasMistral);

    if (useMistralFirst) {
        try {
            return await generateWithMistral(formattedPrompt, systemInstruction);
        } catch (mistralErr) {
            console.warn("[AI Service] Mistral primary failed, trying Gemini fallback:", mistralErr.message);
            if (hasGemini) {
                return await generateWithGemini(formattedPrompt, systemInstruction);
            }
            throw mistralErr;
        }
    }

    try {
        return await generateWithGemini(formattedPrompt, systemInstruction);
    } catch (geminiErr) {
        console.warn("[AI Service] Gemini failed:", geminiErr.message);
        if (hasMistral) {
            console.log("[AI Service] Falling back to Mistral backup model...");
            return await generateWithMistral(formattedPrompt, systemInstruction);
        }
        throw geminiErr;
    }
}

/**
 * Generates an AI code review using Gemini (primary) with Mistral (fast backup).
 */
async function generateContent(prompt, language = "javascript", preferredProvider = null, mode = "beginner") {
    const formattedPrompt = `Language: ${language}\n\nCode:\n${prompt}`;
    const systemInstruction = getSystemInstruction(mode);
    return callConfiguredAi(formattedPrompt, systemInstruction, preferredProvider);
}

const EXECUTION_SIMULATOR_INSTRUCTION = `
You are a strict compiler and runtime execution engine.
Given source code, a programming language, and optional standard input (stdin), determine the EXACT stdout/stderr output or compile/runtime error as if executed on a standard compiler/interpreter (GCC 14 for C++, Python 3.12 for Python, JDK 21 for Java, SQLite 3 for SQL).
Return ONLY valid JSON with no markdown fences and no extra prose:
{"ok": boolean, "waitingForInput": boolean, "stdout": string[], "error": string | null}
Rules:
- Put each printed line in "stdout" as an array of strings (exact text without leading "> ").
- Consume the provided "Stdin Input" sequentially whenever the program reads from stdin (cin, scanf, input(), Scanner, BufferedReader, etc.).
- If the program needs more input than provided in "Stdin Input", set "ok": true, "waitingForInput": true, include stdout printed up to that input prompt in "stdout", and set "error": null.
- If the code has a syntax, compile, or runtime error, set "ok": false, "waitingForInput": false, "stdout": [] (or partial output before crash), and put the realistic compiler/runtime error message in "error".
- For SQL queries (including CREATE/INSERT/SELECT), simulate SQLite execution, set "waitingForInput": false, and format query results as clean aligned text rows in "stdout".`;

export async function simulateCodeExecution(code, language, stdin = "") {
    const prompt = `Language: ${language}\n\nStdin Input:\n${stdin || "(empty)"}\n\nCode:\n${code}`;
    const aiResult = await callConfiguredAi(prompt, EXECUTION_SIMULATOR_INSTRUCTION);
    const raw = (aiResult.text || "").trim();
    const cleaned = raw.replace(/^```(?:json)?\s*/i, "").replace(/```$/i, "").trim();
    const parsed = JSON.parse(cleaned);
    return {
        ok: Boolean(parsed.ok),
        waitingForInput: Boolean(parsed.waitingForInput),
        stdout: Array.isArray(parsed.stdout) ? parsed.stdout.map(String) : [],
        error: parsed.error ? String(parsed.error) : null,
        provider: aiResult.provider,
    };
}

export default generateContent;
