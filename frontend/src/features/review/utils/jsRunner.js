import { transform } from "sucrase";

const WORKER_BOOTSTRAP = `
self.onmessage = function (e) {
  const payload = e.data || {};
  const userCode = typeof payload === "string" ? payload : (payload.code || "");
  const stdinRaw = typeof payload === "object" && payload.stdin ? String(payload.stdin) : "";
  const stdinLines = stdinRaw.length > 0 ? stdinRaw.replace(/\\n$/, "").split(/\\r?\\n/) : [];
  let stdinCursor = 0;

  const logs = [];
  const rawParts = [];
  const formatArg = (arg) => {
    if (typeof arg === "string") return arg;
    if (arg === undefined) return "undefined";
    if (arg === null) return "null";
    if (typeof arg === "number" && Number.isNaN(arg)) return "NaN";
    try {
      return JSON.stringify(arg, null, 2);
    } catch {
      return String(arg);
    }
  };

  const capture = (level) => (...args) => {
    const line = args.map(formatArg).join(" ");
    logs.push({ level, text: line });
    rawParts.push(line + "\\n");
  };

  self.console = {
    log: capture("log"),
    info: capture("info"),
    warn: capture("warn"),
    error: capture("error"),
  };

  const start = performance.now();

  const readLine = (message) => {
    if (message !== undefined && message !== null && String(message).length > 0) {
      const promptStr = String(message).endsWith(" ") ? String(message) : String(message) + " ";
      logs.push({ level: "info", text: promptStr });
      rawParts.push(promptStr);
    }
    if (stdinCursor < stdinLines.length) {
      return stdinLines[stdinCursor++];
    }
    const durationMs = +(performance.now() - start).toFixed(2);
    self.postMessage({
      ok: true,
      waitingForInput: true,
      rawOutput: rawParts.join(""),
      logs,
      durationMs,
    });
    throw "__CR_WAIT_INPUT__";
  };

  self.prompt = readLine;
  self.readline = () => readLine(null);

  // Block network/worker imports inside sandbox
  self.fetch = undefined;
  self.XMLHttpRequest = undefined;
  self.importScripts = undefined;

  try {
    const fn = new Function(userCode);
    const returnVal = fn();
    if (returnVal !== undefined && logs.length === 0) {
      const retText = "→ " + formatArg(returnVal);
      logs.push({ level: "return", text: retText });
      rawParts.push(retText + "\\n");
    }
    const durationMs = +(performance.now() - start).toFixed(2);
    self.postMessage({
      ok: true,
      waitingForInput: false,
      rawOutput: rawParts.join(""),
      logs,
      durationMs,
    });
  } catch (err) {
    if (err === "__CR_WAIT_INPUT__") return;
    const durationMs = +(performance.now() - start).toFixed(2);
    self.postMessage({
      ok: false,
      waitingForInput: false,
      rawOutput: rawParts.join(""),
      logs,
      durationMs,
      error: (err && (err.stack || err.message)) || String(err),
    });
  }
};
`;

/**
 * Executes JavaScript code safely inside an isolated Web Worker with a 2s timeout.
 */
export function runJavaScriptInSandbox(code, timeoutMs = 2000, stdin = "") {
    return new Promise((resolve) => {
        if (typeof Worker === "undefined") {
            resolve({
                ok: false,
                waitingForInput: false,
                rawOutput: "",
                logs: [],
                durationMs: 0,
                error: "Web Worker sandbox is not supported in this browser.",
            });
            return;
        }

        const blob = new Blob([WORKER_BOOTSTRAP], { type: "application/javascript" });
        const url = URL.createObjectURL(blob);
        const worker = new Worker(url);

        let settled = false;
        const cleanup = () => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            worker.terminate();
            URL.revokeObjectURL(url);
        };

        const timer = setTimeout(() => {
            cleanup();
            resolve({
                ok: false,
                waitingForInput: false,
                rawOutput: "",
                logs: [],
                durationMs: timeoutMs,
                error: `TimeoutError: Execution stopped after ${timeoutMs}ms (possible infinite loop).`,
            });
        }, timeoutMs);

        worker.onmessage = (event) => {
            cleanup();
            resolve(event.data);
        };

        worker.onerror = (event) => {
            cleanup();
            resolve({
                ok: false,
                waitingForInput: false,
                rawOutput: "",
                logs: [],
                durationMs: 0,
                error: event.message || "Runtime error during execution.",
            });
        };

        worker.postMessage({ code, stdin });
    });
}

/**
 * Transpiles TypeScript in-browser via Sucrase and runs it in the isolated Web Worker sandbox.
 */
export async function runTypeScriptInSandbox(tsCode, timeoutMs = 2000, stdin = "") {
    try {
        const compiled = transform(tsCode, { transforms: ["typescript"] }).code;
        return runJavaScriptInSandbox(compiled, timeoutMs, stdin);
    } catch (err) {
        return {
            ok: false,
            waitingForInput: false,
            rawOutput: "",
            logs: [],
            durationMs: 0,
            error: err?.message || "TypeScript syntax error.",
        };
    }
}

/**
 * Builds a sandboxed live HTML/CSS preview and extracts plain-text summary for Terminal & Export.
 */
export function runHtmlCssPreview(code, language) {
    const start = performance.now();

    if (language === "css") {
        const firstClassMatch = code.match(/\.([a-zA-Z_-][a-zA-Z0-9_-]*)/);
        const customClass = firstClassMatch ? firstClassMatch[1] : "preview-card";
        const previewHtml = `<!doctype html>
<html>
<head>
<style>
  body { margin: 0; padding: 20px; font-family: system-ui, sans-serif; background: #0f172a; color: #f8fafc; }
  ${code}
</style>
</head>
<body>
  <div class="${customClass} preview-card main-card">
    <h2>CSS Preview (.${customClass})</h2>
    <p>Live rendered preview using your stylesheet rules.</p>
    <button type="button" style="margin-top:10px;padding:6px 12px;border-radius:8px;border:none;cursor:pointer;">Sample Button</button>
  </div>
</body>
</html>`;

        return {
            ok: true,
            waitingForInput: false,
            language: "css",
            durationMs: +(performance.now() - start).toFixed(2),
            logs: [
                {
                    level: "log",
                    text: `CSS compiled and rendered in Live Preview (target selector: .${customClass}).`,
                },
            ],
            previewHtml,
            error: null,
            engine: "browser-preview",
        };
    }

    const previewHtml = `<!doctype html>
<html>
<head>
<style>
  body { margin: 0; padding: 16px; font-family: system-ui, sans-serif; background: #ffffff; color: #0f172a; }
</style>
</head>
<body>
${code}
</body>
</html>`;

    const strippedText = code
        .replace(/<script[\s\S]*?<\/script>/gi, "")
        .replace(/<style[\s\S]*?<\/style>/gi, "")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim();

    return {
        ok: true,
        waitingForInput: false,
        language: "html",
        durationMs: +(performance.now() - start).toFixed(2),
        logs: [
            {
                level: "log",
                text: strippedText
                    ? `Rendered output: ${strippedText}`
                    : "HTML document rendered in Live Preview.",
            },
        ],
        previewHtml,
        error: null,
        engine: "browser-preview",
    };
}
