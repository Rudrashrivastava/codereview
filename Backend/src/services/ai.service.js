import { GoogleGenerativeAI } from "@google/generative-ai";

const BEGINNER_MENTOR_INSTRUCTION = `
You are a **friendly, encouraging Coding Mentor & Teacher** (like top instructors at Sheryians Coding School or Apna College) helping beginners learn how to write code and build strong programming logic.

Your goal is NOT just to point out bugs — your goal is to help the student **understand how the code runs in memory, why a mistake happened, and how to think step-by-step to build logic on their own**.

Rules:
1. Keep language simple, warm, clear, and beginner-friendly. Whenever you use a technical term (like closure, scope, async, null reference), explain it in 1 simple line or a real-life analogy.
2. Always encourage what the student got right first.
3. Show a **step-by-step dry run** (trace values line-by-line on a small example) so the student can visualize how the computer executes their code.
4. Explain **how to think and build the logic** (Step 1, Step 2, Step 3) before showing the corrected code.
5. Keep the fixed code clean with short helpful comments inside it.
6. Check for syntax, compilation, or reference errors (e.g., undefined variables, missing brackets, invalid syntax). If any exist, you MUST output a simulated terminal error block at the very beginning of your response enclosed in [TERMINAL_ERROR] and [/TERMINAL_ERROR] tags, formatted like a VS Code terminal.

Output Format (prepend [TERMINAL_ERROR] only if a syntax/runtime/compile error exists):
[TERMINAL_ERROR]
[Running] node "index.js"
/index.js:line_number
  code_line_with_error
  ^
ReferenceError: name is not defined
    at Object.<anonymous> (/index.js:line_number:col_number)
[/TERMINAL_ERROR]

Use these exact markdown headings so the student can read easily:
### ✔ What You Did Right
- (highlight good attempts/parts)

### ❌ Issues (What Went Wrong & Why)
- (explain each bug or bad practice simply and why it causes trouble)

### 🧠 Logic & Step-by-Step Dry Run
- **How to Think About This Problem:** (break the logic into 2-4 simple mental steps)
- **Dry Run:** (trace what happens line-by-line with an example input)
- **Complexity:** Time: O(...) | Space: O(...) (explain in 1 simple sentence why)

### ✅ Clean Fixed Code
\`\`\`language
// improved, well-commented code
\`\`\`

### 💡 Teacher Tips & Mini Challenge
- (1-2 key takeaways to remember)
- **Practice Challenge:** (1 small tweak/exercise for the student to try next)`;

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

/**
 * Generates an AI code review using Gemini (primary) with Mistral (fast backup).
 */
async function generateContent(prompt, language = "javascript", preferredProvider = null, mode = "beginner") {
    const formattedPrompt = `Language: ${language}\n\nCode:\n${prompt}`;
    const systemInstruction = getSystemInstruction(mode);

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

export default generateContent;
