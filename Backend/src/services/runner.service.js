import { simulateCodeExecution } from "./ai.service.js";

const GODBOLT_COMPILERS = {
    cpp: "g141",
    python: "python312",
    java: "java2100",
};

const WAIT_MARKER = "__CR_WAIT_INPUT__";

const CPP_INTERACTIVE_HOOK = `#include <iostream>
#include <streambuf>
#include <string>
#include <cstdlib>
namespace __cr_io {
  struct InteractiveBuf : std::streambuf {
    std::string data;
    size_t pos = 0;
    InteractiveBuf() {
      char buf[4096];
      std::streambuf* orig = std::cin.rdbuf();
      if (orig) {
        std::streamsize n;
        while ((n = orig->sgetn(buf, sizeof(buf))) > 0) data.append(buf, n);
      }
    }
    int_type underflow() override {
      if (pos < data.size()) {
        return traits_type::to_int_type(data[pos]);
      }
      std::cout << std::flush << "\\n${WAIT_MARKER}\\n" << std::flush;
      std::_Exit(0);
      return traits_type::eof();
    }
    int_type uflow() override {
      int_type c = underflow();
      if (c != traits_type::eof()) pos++;
      return c;
    }
  };
  __attribute__((constructor)) static void init_cr_stdin() {
    static InteractiveBuf buf;
    std::cin.rdbuf(&buf);
  }
}
#line 1 "main.cpp"
`;

const PYTHON_INTERACTIVE_HOOK = `import builtins as __cr_b, sys as __cr_s, os as __cr_o
def __cr_input(__prompt=""):
    if __prompt:
        __cr_s.stdout.write(str(__prompt))
        __cr_s.stdout.flush()
    __line = __cr_s.stdin.readline()
    if __line == "":
        __cr_s.stdout.write("\\n${WAIT_MARKER}\\n")
        __cr_s.stdout.flush()
        __cr_o._exit(0)
    return __line.rstrip("\\r\\n")
__cr_b.input = __cr_input
`;

const JAVA_STATIC_HOOK = `
    static {
        try {
            final byte[] __crData = System.in.readAllBytes();
            System.setIn(new java.io.InputStream() {
                int pos = 0;
                public int read() {
                    if (pos < __crData.length) return __crData[pos++] & 0xff;
                    System.out.flush();
                    System.out.println("\\n${WAIT_MARKER}");
                    System.out.flush();
                    System.exit(0);
                    return -1;
                }
                public int read(byte[] b, int off, int len) {
                    if (len <= 0) return 0;
                    if (pos < __crData.length) {
                        int n = Math.min(len, __crData.length - pos);
                        System.arraycopy(__crData, pos, b, off, n);
                        pos += n;
                        return n;
                    }
                    System.out.flush();
                    System.out.println("\\n${WAIT_MARKER}");
                    System.out.flush();
                    System.exit(0);
                    return -1;
                }
            });
        } catch (Exception ignored) {}
    }
`;

function prepareSourceForGodbolt(code, language) {
    if (language === "cpp" && /\b(cin|getline)\b/.test(code)) {
        return `${CPP_INTERACTIVE_HOOK}${code}`;
    }

    if (language === "python" && /\binput\s*\(/.test(code)) {
        return `${PYTHON_INTERACTIVE_HOOK}${code}`;
    }

    if (language === "java") {
        // Compiler Explorer saves source as example.java, so `public class X` triggers filename mismatch.
        let normalized = code.replace(/\bpublic\s+(class|interface|enum|record)\b/g, "$1");
        if (/\b(System\.in|Scanner|BufferedReader)\b/.test(normalized)) {
            normalized = normalized.replace(/(class\s+\w+[^{]*\{)/, `$1${JAVA_STATIC_HOOK}`);
        }
        return normalized;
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
            source: prepareSourceForGodbolt(code, language),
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
            waitingForInput: false,
            rawOutput: "",
            logs: [],
            durationMs: Number(data.buildResult.execTime) || Date.now() - start,
            error: errLines.join("\n") || "Compilation failed.",
            engine: "compiler-explorer",
        };
    }

    const rawEntries = (data.stdout || []).map((entry) => entry?.text || "");
    const waitingForInput = rawEntries.some((line) => line.includes(WAIT_MARKER));
    const cleanEntries = rawEntries
        .filter((line) => line !== WAIT_MARKER)
        .map((line) => line.replaceAll(WAIT_MARKER, ""));

    const rawOutput = cleanEntries.join("\n");
    const stdoutLogs = linesToLogs(cleanEntries, "log");

    const stderrText = (data.stderr || [])
        .map((entry) => entry?.text || "")
        .filter(Boolean)
        .join("\n");

    if (data.timedOut) {
        return {
            ok: false,
            waitingForInput: false,
            rawOutput,
            logs: stdoutLogs,
            durationMs: Number(data.execTime) || Date.now() - start,
            error: "TimeoutError: Execution timed out.",
            engine: "compiler-explorer",
        };
    }

    const exitCode = Number(data.code ?? 0);
    if (exitCode !== 0 && !waitingForInput) {
        return {
            ok: false,
            waitingForInput: false,
            rawOutput,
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
        waitingForInput,
        rawOutput,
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
            console.warn(
                `[Runner] Godbolt execution failed for ${lang}, using AI fallback:`,
                err.message
            );
        }
    }

    const start = Date.now();
    const sim = await simulateCodeExecution(code, lang, stdin);
    return {
        ok: sim.ok,
        waitingForInput: Boolean(sim.waitingForInput),
        rawOutput: (sim.stdout || []).join("\n"),
        logs: linesToLogs(sim.stdout, "log"),
        durationMs: Date.now() - start,
        error: sim.error,
        engine: `ai-simulator:${sim.provider}`,
    };
}
