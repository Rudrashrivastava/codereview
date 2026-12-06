import { transform } from "sucrase";

const WORKER_BOOTSTRAP = `
self.onmessage = function (e) {
  const userCode = e.data;
  const logs = [];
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
    logs.push({ level, text: args.map(formatArg).join(" ") });
  };

  self.console = {
    log: capture("log"),
    info: capture("info"),
    warn: capture("warn"),
    error: capture("error"),
  };

  // Block network/worker imports inside sandbox
  self.fetch = undefined;
  self.XMLHttpRequest = undefined;
  self.importScripts = undefined;

  const start = performance.now();
  try {
    const fn = new Function(userCode);
    const returnVal = fn();
    if (returnVal !== undefined && logs.length === 0) {
      logs.push({ level: "return", text: "→ " + formatArg(returnVal) });
    }
    const durationMs = +(performance.now() - start).toFixed(2);
    self.postMessage({ ok: true, logs, durationMs });
  } catch (err) {
    const durationMs = +(performance.now() - start).toFixed(2);
    self.postMessage({
      ok: false,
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
export function runJavaScriptInSandbox(code, timeoutMs = 2000) {
    return new Promise((resolve) => {
        if (typeof Worker === "undefined") {
            resolve({
                ok: false,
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
                logs: [],
                durationMs: 0,
                error: event.message || "Runtime error during execution.",
            });
        };

        worker.postMessage(code);
    });
}

/**
 * Transpiles TypeScript in-browser via Sucrase and runs it in the isolated Web Worker sandbox.
 */
export async function runTypeScriptInSandbox(tsCode, timeoutMs = 2000) {
    try {
        const compiled = transform(tsCode, { transforms: ["typescript"] }).code;
        return runJavaScriptInSandbox(compiled, timeoutMs);
    } catch (err) {
        return {
            ok: false,
            logs: [],
            durationMs: 0,
            error: err?.message || "TypeScript syntax error.",
        };
    }
}
