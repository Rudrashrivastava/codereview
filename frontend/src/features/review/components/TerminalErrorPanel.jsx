import { CheckCircle2, Eye, FileDown, Play, Terminal, Trash2, X, XCircle } from "lucide-react";

const INPUT_PATTERNS =
    /\bcin\s*>>|\bgetline\s*\(|\bscanf\s*\(|\binput\s*\(|Scanner\s*\(|BufferedReader|\bprompt\s*\(|\breadline\s*\(/;

export default function TerminalErrorPanel({
    error,
    runOutput,
    code = "",
    language = "javascript",
    stdin = "",
    onChangeStdin,
    onRunWithStdin,
    running = false,
    onClear,
    onClose,
    onOpenExport,
}) {
    const needsInputHint = INPUT_PATTERNS.test(code) && !stdin.trim();
    const supportsStdin = ["javascript", "typescript", "python", "cpp", "java", "sql"].includes(
        language
    );

    function handleStdinKeyDown(e) {
        if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
            e.preventDefault();
            onRunWithStdin?.();
        }
    }

    return (
        <div className="space-y-4">
            {/* Interactive Terminal Input (stdin) */}
            {supportsStdin && onChangeStdin && (
                <div className="overflow-hidden rounded-xl border border-slate-700/80 bg-[#0b0f17] shadow-md">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-[#121826] px-3.5 py-2">
                        <div className="flex items-center gap-2 text-xs">
                            <span className="font-semibold text-slate-200">
                                Terminal Input (stdin)
                            </span>
                            {needsInputHint ? (
                                <span className="rounded-full border border-amber-400/35 bg-amber-500/15 px-2 py-0.5 text-[10px] font-medium text-amber-300">
                                    Input detected in code
                                </span>
                            ) : (
                                <span className="text-[11px] text-slate-400">
                                    Optional — one value per line
                                </span>
                            )}
                        </div>

                        {onRunWithStdin && (
                            <button
                                type="button"
                                onClick={() => onRunWithStdin()}
                                disabled={running || !code.trim()}
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 transition hover:bg-emerald-500/25 disabled:cursor-not-allowed disabled:opacity-50"
                                title="Run program with this terminal input (Ctrl+Enter)"
                            >
                                <Play className="h-3 w-3 fill-current" />
                                <span>{running ? "Running..." : "Run with Input"}</span>
                            </button>
                        )}
                    </div>

                    <div className="p-3">
                        <textarea
                            rows={2}
                            value={stdin}
                            onChange={(e) => onChangeStdin(e.target.value)}
                            onKeyDown={handleStdinKeyDown}
                            placeholder="Type input values for cin / input() / Scanner / prompt() (e.g. 10↵20)..."
                            className="w-full resize-y rounded-lg border border-slate-800 bg-[#060911] px-3 py-2 font-mono text-xs text-slate-100 placeholder-slate-500 outline-none transition focus:border-emerald-500/60"
                        />
                    </div>
                </div>
            )}

            {/* Live Sandbox Execution Output */}
            {runOutput ? (
                <div className="overflow-hidden rounded-xl border border-slate-700/80 bg-[#0b0f17] shadow-lg">
                    <div className="flex items-center justify-between border-b border-slate-800 bg-[#121826] px-3.5 py-2">
                        <div className="flex items-center gap-3 text-xs">
                            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-200">
                                <Terminal className="h-3.5 w-3.5 text-emerald-400" />
                                Live Console Output
                            </span>

                            {runOutput.ok ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                                    <CheckCircle2 className="h-3 w-3" />
                                    Executed in {runOutput.durationMs} ms
                                </span>
                            ) : (
                                <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-semibold text-rose-300">
                                    <XCircle className="h-3 w-3" />
                                    Runtime Error ({runOutput.durationMs} ms)
                                </span>
                            )}
                        </div>

                        <div className="flex items-center gap-1.5">
                            {runOutput.ok && onOpenExport && (
                                <button
                                    type="button"
                                    onClick={onOpenExport}
                                    className="inline-flex items-center gap-1 rounded-md border border-amber-400/35 bg-amber-400/10 px-2 py-1 text-[11px] font-medium text-amber-300 transition hover:bg-amber-400/20"
                                    title="Export Code + Output as PDF or PNG"
                                >
                                    <FileDown className="h-3 w-3" />
                                    <span>PDF / PNG</span>
                                </button>
                            )}
                            {onClear && (
                                <button
                                    type="button"
                                    onClick={onClear}
                                    className="rounded p-1 text-slate-400 transition hover:bg-slate-800 hover:text-rose-300"
                                    title="Clear Terminal"
                                >
                                    <Trash2 className="h-3.5 w-3.5" />
                                </button>
                            )}
                            {onClose && (
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="rounded p-1 text-slate-400 transition hover:bg-slate-800 hover:text-slate-200"
                                    title="Close Terminal Tab"
                                >
                                    <X className="h-3.5 w-3.5" />
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="space-y-1.5 p-4 font-mono text-xs leading-relaxed">
                        {runOutput.stdinEcho && (
                            <div className="mb-2 rounded-lg border border-slate-800 bg-[#060911] px-3 py-2 text-[11px] text-slate-400">
                                <span className="font-semibold text-indigo-300">stdin: </span>
                                <span className="whitespace-pre-wrap text-slate-200">
                                    {runOutput.stdinEcho}
                                </span>
                            </div>
                        )}

                        {runOutput.logs?.length > 0 ? (
                            runOutput.logs.map((entry, idx) => {
                                const color =
                                    entry.level === "error"
                                        ? "text-rose-300"
                                        : entry.level === "warn"
                                        ? "text-amber-300"
                                        : entry.level === "info"
                                        ? "text-cyan-300"
                                        : entry.level === "return"
                                        ? "text-indigo-300"
                                        : "text-emerald-200";
                                return (
                                    <div key={idx} className={`whitespace-pre-wrap ${color}`}>
                                        <span className="mr-2 text-slate-500">&gt;</span>
                                        {entry.text}
                                    </div>
                                );
                            })
                        ) : !runOutput.error ? (
                            <div className="text-slate-400">
                                <span className="mr-2 text-slate-500">&gt;</span>
                                Code ran cleanly with no console output.
                            </div>
                        ) : null}

                        {runOutput.error && (
                            <pre className="mt-2 overflow-x-auto whitespace-pre-wrap rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-rose-200">
                                {runOutput.error}
                            </pre>
                        )}

                        {runOutput.previewHtml && (
                            <div className="mt-3 overflow-hidden rounded-lg border border-slate-700/80">
                                <div className="flex items-center gap-1.5 border-b border-slate-800 bg-[#121826] px-3 py-1.5 text-[11px] font-medium text-slate-300">
                                    <Eye className="h-3.5 w-3.5 text-cyan-400" />
                                    <span>Live Rendered Preview</span>
                                </div>
                                <iframe
                                    title="Live HTML/CSS Preview"
                                    sandbox="allow-scripts"
                                    srcDoc={runOutput.previewHtml}
                                    className="h-56 w-full bg-white"
                                />
                            </div>
                        )}
                    </div>
                </div>
            ) : !error ? (
                <div className="rounded-xl border border-dashed border-slate-700/80 bg-[#0b0f17]/60 p-5 text-center font-mono text-xs text-slate-400">
                    Click <span className="font-semibold text-emerald-300">Run</span> or{" "}
                    <span className="font-semibold text-emerald-300">Run with Input</span> to see
                    live terminal output for{" "}
                    <span className="font-semibold text-slate-200">{language.toUpperCase()}</span>.
                </div>
            ) : null}

            {/* Static / AI Syntax Error Diagnostics */}
            {error && (
                <div className="overflow-hidden rounded-xl border border-rose-500/35 bg-[#0b0f17] shadow-lg">
                    <div className="flex items-center justify-between border-b border-rose-500/20 bg-[#121826] px-3.5 py-2">
                        <div className="flex items-center gap-4 text-xs">
                            <span className="inline-flex items-center gap-1.5 border-b-2 border-rose-400 pb-0.5 font-semibold text-rose-300">
                                <Terminal className="h-3.5 w-3.5" />
                                Static Diagnostics
                            </span>
                            <span className="hidden text-slate-500 sm:inline">Problems</span>
                            <span className="hidden text-slate-500 sm:inline">Output</span>
                        </div>

                        {!runOutput && (
                            <div className="flex items-center gap-1.5">
                                {onClear && (
                                    <button
                                        type="button"
                                        onClick={onClear}
                                        className="rounded p-1 text-slate-400 transition hover:bg-slate-800 hover:text-rose-300"
                                        title="Clear Terminal"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                )}
                                {onClose && (
                                    <button
                                        type="button"
                                        onClick={onClose}
                                        className="rounded p-1 text-slate-400 transition hover:bg-slate-800 hover:text-slate-200"
                                        title="Close Terminal Tab"
                                    >
                                        <X className="h-3.5 w-3.5" />
                                    </button>
                                )}
                            </div>
                        )}
                    </div>

                    <div className="p-4 font-mono text-xs leading-relaxed text-rose-200">
                        <pre className="overflow-x-auto whitespace-pre-wrap">{error}</pre>
                        <span className="mt-1 inline-block h-3.5 w-2 animate-pulse bg-rose-400/80" />
                    </div>
                </div>
            )}
        </div>
    );
}
