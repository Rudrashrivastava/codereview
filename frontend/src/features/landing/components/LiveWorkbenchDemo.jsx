import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    AlertCircle,
    ArrowUpRight,
    CheckCircle2,
    GitCompare,
    Play,
    RotateCcw,
    Sparkles,
    Terminal,
    Wrench,
} from "lucide-react";
import { SANDBOX_SCENARIOS } from "../data/landingContent";
import { runJavaScriptInSandbox } from "../../review/utils/jsRunner";

function buildLineDiff(beforeCode, afterCode) {
    const a = beforeCode.split("\n");
    const b = afterCode.split("\n");
    const maxLen = Math.max(a.length, b.length);
    const rows = [];

    for (let i = 0; i < maxLen; i++) {
        const left = a[i];
        const right = b[i];
        if (left === right && left !== undefined) {
            rows.push({ type: "context", line: i + 1, text: left });
        } else {
            if (left !== undefined) {
                rows.push({ type: "remove", line: i + 1, text: left });
            }
            if (right !== undefined) {
                rows.push({ type: "add", line: i + 1, text: right });
            }
        }
    }
    return rows;
}

export default function LiveWorkbenchDemo({ onSpotlightMove }) {
    const [scenarioId, setScenarioId] = useState(SANDBOX_SCENARIOS[0].id);
    const scenario =
        SANDBOX_SCENARIOS.find((s) => s.id === scenarioId) || SANDBOX_SCENARIOS[0];

    const [code, setCode] = useState(scenario.buggyCode);
    const [activeTab, setActiveTab] = useState("trace"); // "trace" | "diff" | "mentor"
    const [mentorDepth, setMentorDepth] = useState("beginner");
    const [highlightedLine, setHighlightedLine] = useState(scenario.findings[0]?.line || null);
    const [isPatched, setIsPatched] = useState(false);

    const [running, setRunning] = useState(false);
    const [sandboxResult, setSandboxResult] = useState(null);

    const executeCurrent = useCallback(
        async (targetScenario, targetCode) => {
            if (!targetScenario.runnable) {
                setSandboxResult({
                    simulated: true,
                    ok: true,
                    durationMs: 0.9,
                    logs: [{ level: "info", text: targetScenario.simulatedOutput }],
                    error: null,
                });
                return;
            }
            setRunning(true);
            const res = await runJavaScriptInSandbox(targetCode, 2000);
            setSandboxResult({ ...res, simulated: false });
            setRunning(false);
        },
        []
    );

    useEffect(() => {
        const timer = setTimeout(() => {
            executeCurrent(scenario, scenario.buggyCode);
        }, 120);
        return () => clearTimeout(timer);
    }, [scenario, executeCurrent]);

    function handleSelectScenario(next) {
        setScenarioId(next.id);
        setCode(next.buggyCode);
        setIsPatched(false);
        setHighlightedLine(next.findings[0]?.line || null);
    }

    async function handleApplyFix() {
        setCode(scenario.fixedCode);
        setIsPatched(true);
        setHighlightedLine(null);
        await executeCurrent(scenario, scenario.fixedCode);
    }

    async function handleReset() {
        setCode(scenario.buggyCode);
        setIsPatched(false);
        setHighlightedLine(scenario.findings[0]?.line || null);
        await executeCurrent(scenario, scenario.buggyCode);
    }

    const codeLines = code.split("\n");
    const diffRows = buildLineDiff(scenario.buggyCode, scenario.fixedCode);

    return (
        <section
            id="sandbox"
            className="cr-reveal relative z-10 mx-auto max-w-[1240px] px-6 py-20 md:px-8"
        >
            <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
                <div>
                    <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-500/10 px-3 py-1 font-mono text-[11px] font-medium text-cyan-200">
                        <Terminal className="h-3 w-3" />
                        <span>INTERACTIVE BROWSER SANDBOX</span>
                    </div>
                    <h2 className="cr-display-h2 mt-4">
                        Don&apos;t just read claims.{" "}
                        <span className="cr-serif-italic text-indigo-300">Run a bug right here.</span>
                    </h2>
                </div>
                <p className="max-w-md text-sm leading-relaxed text-slate-400">
                    JavaScript snippets execute inside a real isolated Web Worker right in your browser.
                    Edit the code or click Apply Fix and watch stdout change instantly.
                </p>
            </div>

            <div
                onPointerMove={onSpotlightMove}
                className="cr-panel cr-spotlight overflow-hidden"
            >
                {/* Scenario Selector & Run Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-white/[0.02] px-4 py-3.5 sm:px-6">
                    <div className="flex flex-wrap items-center gap-2">
                        {SANDBOX_SCENARIOS.map((item) => {
                            const active = item.id === scenario.id;
                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => handleSelectScenario(item)}
                                    className={`rounded-full border px-3.5 py-1.5 font-mono text-xs transition ${
                                        active
                                            ? "border-indigo-400/45 bg-indigo-500/20 text-indigo-100"
                                            : "border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/20 hover:text-slate-200"
                                    }`}
                                >
                                    {item.tabLabel}
                                </button>
                            );
                        })}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {isPatched ? (
                            <button
                                type="button"
                                onClick={handleReset}
                                className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/[0.09]"
                            >
                                <RotateCcw className="h-3.5 w-3.5" />
                                Restore Bug
                            </button>
                        ) : (
                            <button
                                type="button"
                                onClick={handleApplyFix}
                                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3.5 py-1.5 text-xs font-medium text-emerald-200 transition hover:bg-emerald-500/25"
                            >
                                <Wrench className="h-3.5 w-3.5" />
                                Apply Fix
                            </button>
                        )}

                        <button
                            type="button"
                            onClick={() => executeCurrent(scenario, code)}
                            disabled={running}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#F6F5F0] px-4 py-1.5 text-xs font-semibold text-[#06070B] transition hover:scale-[1.03] disabled:opacity-60"
                        >
                            <Play className="h-3.5 w-3.5 fill-current" />
                            <span>
                                {running
                                    ? "Running..."
                                    : scenario.runnable
                                    ? "Run in Worker"
                                    : "Simulate Trace"}
                            </span>
                        </button>
                    </div>
                </div>

                {/* Split Editor + Diagnostics */}
                <div className="grid lg:grid-cols-12">
                    {/* Left: Editable Code Window */}
                    <div className="border-b border-white/[0.08] bg-[#080a10] lg:col-span-6 lg:border-r lg:border-b-0">
                        <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-2.5 text-xs text-slate-400">
                            <span className="font-mono text-slate-200">{scenario.filename}</span>
                            <div className="flex items-center gap-2">
                                {isPatched ? (
                                    <span className="inline-flex items-center gap-1 text-[11px] text-emerald-300">
                                        <CheckCircle2 className="h-3 w-3" /> Patched
                                    </span>
                                ) : (
                                    <span className="text-[11px] text-slate-400">
                                        {scenario.runnable ? "Editable JS Sandbox" : `${scenario.language} Static Sample`}
                                    </span>
                                )}
                            </div>
                        </div>

                        <div className="relative flex font-mono text-[12.5px] leading-6">
                            {/* Line Gutter */}
                            <div
                                aria-hidden="true"
                                className="select-none border-r border-white/[0.05] bg-white/[0.015] px-3 py-4 text-right text-[11px] text-slate-500"
                            >
                                {codeLines.map((_, i) => {
                                    const ln = i + 1;
                                    const isFocus = highlightedLine === ln && !isPatched;
                                    return (
                                        <div
                                            key={ln}
                                            className={`leading-6 ${
                                                isFocus ? "font-bold text-rose-300" : ""
                                            }`}
                                        >
                                            {ln}
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Editable Textarea */}
                            <textarea
                                value={code}
                                onChange={(e) => {
                                    setCode(e.target.value);
                                    setIsPatched(false);
                                }}
                                spellCheck={false}
                                aria-label="Interactive code snippet"
                                rows={Math.max(codeLines.length + 1, 9)}
                                className="w-full resize-none bg-transparent px-4 py-4 font-mono text-[12.5px] leading-6 text-slate-100 focus:outline-none"
                            />
                        </div>

                        {/* Live Console Bar */}
                        <div className="border-t border-white/[0.07] bg-black/45 px-4 py-3">
                            <div className="mb-1.5 flex items-center justify-between text-[11px]">
                                <span className="font-mono font-semibold uppercase tracking-wider text-slate-400">
                                    {scenario.runnable ? "Web Worker Stdout" : "Static Analyzer Output"}
                                </span>
                                {sandboxResult && (
                                    <span className="font-mono text-slate-500">
                                        {sandboxResult.durationMs} ms
                                    </span>
                                )}
                            </div>

                            {sandboxResult?.error ? (
                                <div className="rounded-lg border border-rose-400/25 bg-rose-500/10 px-3 py-2 font-mono text-xs text-rose-200">
                                    {sandboxResult.error}
                                </div>
                            ) : sandboxResult?.logs?.length ? (
                                <div className="space-y-1">
                                    {sandboxResult.logs.map((entry, idx) => (
                                        <div
                                            key={idx}
                                            className={`rounded-lg border px-3 py-2 font-mono text-xs ${
                                                isPatched
                                                    ? "border-emerald-400/25 bg-emerald-500/10 text-emerald-200"
                                                    : "border-amber-400/20 bg-amber-500/[0.08] text-amber-100"
                                            }`}
                                        >
                                            &gt; {entry.text}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="font-mono text-xs text-slate-500">
                                    Click Run in Worker to execute...
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right: Forensics / Diff / Mentor Notes */}
                    <div className="flex flex-col justify-between p-5 sm:p-6 lg:col-span-6">
                        <div>
                            {/* Sub-tabs */}
                            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] pb-4">
                                <div className="inline-flex rounded-xl border border-white/10 bg-black/35 p-1 text-xs">
                                    {[
                                        { id: "trace", label: "Bugs & Dry Run" },
                                        { id: "diff", label: "Line Diff", icon: GitCompare },
                                        { id: "mentor", label: "Mentor Mode", icon: Sparkles },
                                    ].map((tab) => (
                                        <button
                                            key={tab.id}
                                            type="button"
                                            onClick={() => setActiveTab(tab.id)}
                                            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition ${
                                                activeTab === tab.id
                                                    ? "bg-white/[0.11] text-[#F6F5F0]"
                                                    : "text-slate-400 hover:text-slate-200"
                                            }`}
                                        >
                                            {tab.label}
                                        </button>
                                    ))}
                                </div>

                                <span className="font-mono text-[11px] text-indigo-300">
                                    {scenario.complexity}
                                </span>
                            </div>

                            {/* Tab Body */}
                            {activeTab === "trace" && (
                                <div className="mt-5 space-y-5">
                                    <div className="space-y-2.5">
                                        {scenario.findings.map((finding, idx) => {
                                            const active = highlightedLine === finding.line && !isPatched;
                                            return (
                                                <button
                                                    key={idx}
                                                    type="button"
                                                    onClick={() => setHighlightedLine(finding.line)}
                                                    className={`w-full rounded-xl border p-3.5 text-left transition ${
                                                        active
                                                            ? "border-rose-400/40 bg-rose-500/[0.08]"
                                                            : "border-white/[0.08] bg-white/[0.02] hover:border-white/15"
                                                    }`}
                                                >
                                                    <div className="flex items-center justify-between gap-2">
                                                        <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#F6F5F0]">
                                                            <AlertCircle className="h-3.5 w-3.5 text-rose-300" />
                                                            {finding.title}
                                                        </span>
                                                        <span className="rounded bg-white/[0.07] px-2 py-0.5 font-mono text-[10px] text-amber-200">
                                                            Line {finding.line}
                                                        </span>
                                                    </div>
                                                    <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                                                        {finding.detail}
                                                    </p>
                                                </button>
                                            );
                                        })}
                                    </div>

                                    {/* Dry Run Trace Table */}
                                    <div className="overflow-hidden rounded-xl border border-white/[0.08]">
                                        <div className="bg-white/[0.03] px-3.5 py-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                                            Dry-Run Execution Trace
                                        </div>
                                        <div className="divide-y divide-white/[0.05] font-mono text-xs">
                                            {scenario.dryRun.map((row, idx) => (
                                                <div
                                                    key={idx}
                                                    className="grid grid-cols-12 items-center gap-2 px-3.5 py-2"
                                                >
                                                    <span className="col-span-3 text-indigo-300">
                                                        {row.step}
                                                    </span>
                                                    <span className="col-span-6 truncate text-slate-300">
                                                        {row.state}
                                                    </span>
                                                    <span
                                                        className={`col-span-3 text-right ${
                                                            row.output.includes("✓")
                                                                ? "text-emerald-300"
                                                                : "text-amber-200"
                                                        }`}
                                                    >
                                                        {row.output}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeTab === "diff" && (
                                <div className="mt-5 overflow-hidden rounded-xl border border-white/[0.08] bg-[#07090f] p-3 font-mono text-[12px] leading-6">
                                    {diffRows.map((row, idx) => (
                                        <div
                                            key={idx}
                                            className={`flex items-center gap-3 rounded px-2 ${
                                                row.type === "remove"
                                                    ? "bg-rose-500/[0.12] text-rose-200"
                                                    : row.type === "add"
                                                    ? "bg-emerald-500/[0.12] text-emerald-200"
                                                    : "text-slate-400"
                                            }`}
                                        >
                                            <span className="w-5 select-none text-right text-[10px] opacity-60">
                                                {row.line}
                                            </span>
                                            <span className="w-3 select-none font-bold">
                                                {row.type === "remove"
                                                    ? "-"
                                                    : row.type === "add"
                                                    ? "+"
                                                    : " "}
                                            </span>
                                            <span className="overflow-x-auto whitespace-pre">
                                                {row.text}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {activeTab === "mentor" && (
                                <div className="mt-5 space-y-4">
                                    <div className="inline-flex rounded-full border border-white/10 bg-black/40 p-1 text-xs">
                                        <button
                                            type="button"
                                            onClick={() => setMentorDepth("beginner")}
                                            className={`rounded-full px-3.5 py-1 transition ${
                                                mentorDepth === "beginner"
                                                    ? "bg-indigo-500/25 text-indigo-100"
                                                    : "text-slate-400"
                                            }`}
                                        >
                                            Beginner Mentor
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setMentorDepth("senior")}
                                            className={`rounded-full px-3.5 py-1 transition ${
                                                mentorDepth === "senior"
                                                    ? "bg-cyan-500/25 text-cyan-100"
                                                    : "text-slate-400"
                                            }`}
                                        >
                                            Senior Audit
                                        </button>
                                    </div>

                                    <div className="rounded-xl border border-indigo-400/25 bg-indigo-500/[0.07] p-4 text-sm leading-relaxed text-slate-200">
                                        {mentorDepth === "beginner"
                                            ? scenario.mentorBeginner
                                            : scenario.mentorSenior}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Bottom Studio CTA */}
                        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-4">
                            <span className="text-xs text-slate-400">
                                Full Studio connects this sandbox directly to Gemini + Mistral AI.
                            </span>
                            <Link
                                to="/workspace"
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-300 transition hover:text-indigo-200"
                            >
                                <span>Open full Studio</span>
                                <ArrowUpRight className="h-3.5 w-3.5" />
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
