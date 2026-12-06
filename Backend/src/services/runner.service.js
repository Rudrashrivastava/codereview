import { simulateCodeExecution } from "./ai.service.js";

const GODBOLT_COMPILERS = {
    cpp: "g141",
    python: "python312",
    java: "java2100",
};

function normalizeSourceForGodbolt(code, language) {
    if (language === "java") {
        // Compiler Explorer saves source as example.java, so `public class X` triggers filename mismatch.
        return code.replace(/\bpublic\s+(class|interface|enum|record)\b/g, "$1");
    }
    return code;
}

function linesToLogs(lines = [], level = "log") {
    const out = [];
    for (const item of lines) {
        const text = typeof item === "string" ? item : item?.text ?? "";
        for (const subLine of text.split(/\r?\n/)) {
            if (subLine.length > 0) {
                out.push({ level, text: subLine });
            }
        }
    }
    return out;
}

async function runWithGodbolt(code, language, stdin = "") {
    const compilerId = GODBOLT_COMPILERS[language];
    if (!compilerId) return null;

    const start = Date.now();
    const response = await fetch(`https://godbolt.org/api/compiler/${compilerId}/compile`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
        },
        body: JSON.stringify({
            source: normalizeSourceForGodbolt(code, language),
            options: {
                executeParameters: { args: "", stdin },
                compilerOptions: { executorRequest: true },
            },
        }),
        signal: AbortSignal.timeout(12000),
    });

    if (!response.ok) {
        throw new Error(`Godbolt HTTP ${response.status}`);
    }

    const data = await response.json();
    const buildFailed = data.buildResult && Number(data.buildResult.code) !== 0;

    if (buildFailed) {
        const errLines = [
            ...(data.buildResult.stderr || []),
            ...(data.buildResult.stdout || []),
        ]
            .map((entry) => entry?.text || "")
            .filter(Boolean);

        return {
            ok: false,
            logs: [],
            durationMs: Number(data.buildResult.execTime) || Date.now() - start,
            error: errLines.join("\n") || "Compilation failed.",
            engine: "compiler-explorer",
        };
    }

    const stdoutLogs = linesToLogs(data.stdout, "log");
    const stderrText = (data.stderr || [])
        .map((entry) => entry?.text || "")
        .filter(Boolean)
        .join("\n");

    if (data.timedOut) {
        return {
            ok: false,
            logs: stdoutLogs,
            durationMs: Number(data.execTime) || Date.now() - start,
            error: "TimeoutError: Execution timed out.",
            engine: "compiler-explorer",
        };
    }

    const exitCode = Number(data.code ?? 0);
    if (exitCode !== 0) {
        return {
            ok: false,
            logs: stdoutLogs,
            durationMs: Number(data.execTime) || Date.now() - start,
            error: stderrText || `Process exited with code ${exitCode}.`,
            engine: "compiler-explorer",
        };
    }

    const logs = stderrText
        ? [...stdoutLogs, ...linesToLogs([stderrText], "warn")]
        : stdoutLogs;

    return {
        ok: true,
        logs,
        durationMs: Number(data.execTime) || Date.now() - start,
        error: null,
        engine: "compiler-explorer",
    };
}

/**
 * Executes non-JS languages via Compiler Explorer (C++, Python, Java)
 * with AI execution simulation fallback (and for SQL).
 */
export async function executeRemoteCode(code, language, stdin = "") {
    const lang = String(language || "").toLowerCase();

    if (GODBOLT_COMPILERS[lang]) {
        try {
            const result = await runWithGodbolt(code, lang, stdin);
            if (result) return result;
        } catch (err) {
            console.warn(`[Runner] Godbolt execution failed for ${lang}, using AI fallback:`, err.message);
        }
    }

    const start = Date.now();
    const sim = await simulateCodeExecution(code, lang, stdin);
    return {
        ok: sim.ok,
        logs: linesToLogs(sim.stdout, "log"),
        durationMs: Date.now() - start,
        error: sim.error,
        engine: `ai-simulator:${sim.provider}`,
    };
}
