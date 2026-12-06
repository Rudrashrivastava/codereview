import { useEffect, useRef, useState } from "react";
import {
    CheckCircle2,
    CornerDownLeft,
    Eye,
    FileDown,
    Terminal,
    Trash2,
    X,
    XCircle,
} from "lucide-react";

export default function TerminalErrorPanel({
    error,
    runOutput,
    language = "javascript",
    onSubmitInput,
    running = false,
    onClear,
    onClose,
    onOpenExport,
}) {
    const [inlineInput, setInlineInput] = useState("");
    const inputRef = useRef(null);

    const isWaitingForInput = Boolean(runOutput?.waitingForInput);

    useEffect(() => {
        if (isWaitingForInput && !running) {
            inputRef.current?.focus();
        }
    }, [isWaitingForInput, running, runOutput?.transcript]);

    function handleInputSubmit(e) {
        e.preventDefault();
        if (running) return;
        const value = inlineInput;
        setInlineInput("");
        onSubmitInput?.(value);
    }

    const transcript = typeof runOutput?.transcript === "string" ? runOutput.transcript : "";
    const hasTranscript = transcript.length > 0;
    const rawLines = hasTranscript ? transcript.split("\n") : [];
    const lastLine = isWaitingForInput && rawLines.length > 0 ? rawLines[rawLines.length - 1] : "";
    const completedLines = isWaitingForInput ? rawLines.slice(0, -1) : rawLines;

    return (
        <div className="space-y-4">
            {/* Unified Interactive Compiler Terminal */}
            {runOutput ? (
                <div className="overflow-hidden rounded-xl border border-slate-700/80 bg-[#0b0f17] shadow-lg">
                    <div className="flex items-center justify-between border-b border-slate-800 bg-[#121826] px-3.5 py-2">
                        <div className="flex items-center gap-3 text-xs">
                            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-200">
                                <Terminal className="h-3.5 w-3.5 text-emerald-400" />
                                Interactive Terminal
                            </span>

                            {running ? (
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/15 px-2 py-0.5 text-[10px] font-semibold text-cyan-300">
                                    <span className="h-1.5 w-1.5 animate-ping rounded-full bg-cyan-400" />
                                    Running...
                                </span>
                            ) : isWaitingForInput ? (
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-400" />
                                    Waiting for input...
                                </span>
                            ) : runOutput.ok ? (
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
                            {runOutput.ok && !isWaitingForInput && onOpenExport && (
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

                    <div
                        onClick={() => isWaitingForInput && inputRef.current?.focus()}
                        className="min-h-[150px] space-y-1 p-4 font-mono text-xs leading-relaxed"
                    >
                        {hasTranscript ? (
                            <>
                                {completedLines.map((line, idx) =>
                                    line.length === 0 && idx === completedLines.length - 1 && !isWaitingForInput ? null : (
                                        <div key={idx} className="min-h-[1.25rem] whitespace-pre-wrap text-slate-100">
                                            {line}
                                        </div>
                                    )
                                )}

                                {isWaitingForInput && (
                                    <form
                                        onSubmit={handleInputSubmit}
                                        className="flex flex-wrap items-center gap-1.5 pt-0.5"
                                    >
                                        {lastLine && (
                                            <span className="whitespace-pre-wrap text-slate-100">
                                                {lastLine}
                                            </span>
                                        )}
                                        <div className="flex min-w-[160px] flex-1 items-center gap-1.5">
                                            <input
                                                ref={inputRef}
                                                type="text"
                                                value={inlineInput}
                                                onChange={(e) => setInlineInput(e.target.value)}
                                                placeholder="Type input & press Enter..."
                                                disabled={running}
                                                className="w-full border-b border-emerald-400/70 bg-emerald-500/10 px-2 py-0.5 font-mono text-xs text-emerald-200 placeholder-slate-500 outline-none focus:border-emerald-400"
                                            />
                                            <button
                                                type="submit"
                                                disabled={running}
                                                className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
                                                title="Send input (Enter)"
                                            >
                                                <span>Enter</span>
                                                <CornerDownLeft className="h-3 w-3" />
                                            </button>
                                        </div>
                                    </form>
                                )}
                            </>
                        ) : runOutput.logs?.length > 0 ? (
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
                                        {entry.text}
                                    </div>
                                );
                            })
                        ) : !runOutput.error && !running ? (
                            <div className="text-slate-400">
                                Code ran cleanly with no console output.
                            </div>
                        ) : null}

                        {runOutput.ok && !isWaitingForInput && !running && !runOutput.previewHtml && (
                            <div className="pt-3 text-[11px] text-emerald-400/70">
                                === Code Execution Successful ===
                            </div>
                        )}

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
                <div className="rounded-xl border border-dashed border-slate-700/80 bg-[#0b0f17]/60 p-6 text-center font-mono text-xs text-slate-400">
                    Click <span className="font-semibold text-emerald-300">Run</span> to execute{" "}
                    <span className="font-semibold text-slate-200">{language.toUpperCase()}</span>.
                    If your program asks for input (<code className="text-emerald-300">cin</code>,{" "}
                    <code className="text-emerald-300">input()</code>,{" "}
                    <code className="text-emerald-300">Scanner</code>,{" "}
                    <code className="text-emerald-300">prompt()</code>), an inline prompt will
                    appear right here automatically.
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
