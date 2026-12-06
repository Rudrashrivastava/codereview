import { useState } from "react";
import { AlertTriangle, ArrowDownRight, CheckCircle2, GitCompare, Terminal } from "lucide-react";
import { HERO_FORENSICS_CASES } from "../data/landingContent";

export default function HeroForensicsCard({ onOpenInSandbox }) {
    const [caseId, setCaseId] = useState(HERO_FORENSICS_CASES[0].id);
    const [viewMode, setViewMode] = useState("xray"); // "xray" | "diff"

    const active =
        HERO_FORENSICS_CASES.find((c) => c.id === caseId) || HERO_FORENSICS_CASES[0];

    return (
        <div className="relative">
            {/* Subtle Ambient Optical Glow Behind IDE Card */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-6 rounded-[36px] opacity-60 blur-3xl"
                style={{
                    background:
                        viewMode === "diff"
                            ? "radial-gradient(circle at 60% 40%, rgba(52,211,153,0.2), rgba(99,102,241,0.12) 55%, transparent 80%)"
                            : "radial-gradient(circle at 60% 40%, rgba(129,140,248,0.24), rgba(34,211,238,0.14) 55%, transparent 80%)",
                }}
            />

            <div className="cr-panel relative overflow-hidden">
                {viewMode === "xray" && <div aria-hidden="true" className="cr-scan-beam" />}

                {/* IDE Header Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] bg-white/[0.02] px-4 py-3">
                    <div className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
                        <span className="h-2.5 w-2.5 rounded-full bg-amber-300/80" />
                        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                        <div className="ml-2 flex items-center gap-1">
                            {HERO_FORENSICS_CASES.map((item) => {
                                const selected = item.id === active.id;
                                return (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => setCaseId(item.id)}
                                        className={`rounded-lg px-2.5 py-1 font-mono text-[11px] transition ${
                                            selected
                                                ? "bg-white/[0.1] text-[#F6F5F0]"
                                                : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-200"
                                        }`}
                                    >
                                        {item.filename}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* X-Ray vs Patch Diff Switch */}
                    <div className="inline-flex rounded-full border border-white/10 bg-black/35 p-0.5 text-[11px] font-medium">
                        <button
                            type="button"
                            onClick={() => setViewMode("xray")}
                            className={`rounded-full px-3 py-1 transition ${
                                viewMode === "xray"
                                    ? "bg-indigo-500/25 text-indigo-200"
                                    : "text-slate-400 hover:text-slate-200"
                            }`}
                        >
                            Bug X-Ray
                        </button>
                        <button
                            type="button"
                            onClick={() => setViewMode("diff")}
                            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 transition ${
                                viewMode === "diff"
                                    ? "bg-emerald-500/25 text-emerald-200"
                                    : "text-slate-400 hover:text-slate-200"
                            }`}
                        >
                            <GitCompare className="h-3 w-3" />
                            Patch Diff
                        </button>
                    </div>
                </div>

                {/* Code Body */}
                <div className="divide-y divide-white/[0.04] px-3 py-3 font-mono text-[12px] leading-6 sm:px-4 sm:text-[12.5px]">
                    {viewMode === "xray" ? (
                        <div className="space-y-0.5">
                            {active.lines.map((line) => {
                                const hasIssue = Boolean(line.issue);
                                return (
                                    <div
                                        key={line.num}
                                        className={`group flex flex-wrap items-center justify-between gap-2 rounded-lg px-2 py-0.5 transition ${
                                            hasIssue
                                                ? "border-l-2 border-rose-400 bg-rose-500/[0.09]"
                                                : "border-l-2 border-transparent hover:bg-white/[0.03]"
                                        }`}
                                    >
                                        <div className="flex min-w-0 items-center gap-3 overflow-x-auto">
                                            <span className="w-4 shrink-0 select-none text-right text-[11px] text-slate-500">
                                                {line.num}
                                            </span>
                                            <code
                                                className={
                                                    hasIssue ? "text-rose-100" : "text-slate-200/90"
                                                }
                                            >
                                                {line.code}
                                            </code>
                                        </div>

                                        {hasIssue && (
                                            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-rose-400/30 bg-rose-500/15 px-2 py-0.5 text-[10px] font-medium text-rose-200">
                                                <AlertTriangle className="h-2.5 w-2.5" />
                                                {line.issue}
                                            </span>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="space-y-0.5">
                            {active.diff.map((row, idx) => (
                                <div
                                    key={idx}
                                    className={`flex items-center gap-3 rounded-lg px-2 py-0.5 ${
                                        row.type === "remove"
                                            ? "border-l-2 border-rose-400 bg-rose-500/[0.11] text-rose-200"
                                            : row.type === "add"
                                            ? "border-l-2 border-emerald-400 bg-emerald-500/[0.11] text-emerald-200"
                                            : "border-l-2 border-transparent text-slate-300/75"
                                    }`}
                                >
                                    <span className="w-4 shrink-0 select-none text-right text-[11px] text-slate-500">
                                        {row.num}
                                    </span>
                                    <span className="w-3 shrink-0 select-none font-bold">
                                        {row.type === "remove" ? "-" : row.type === "add" ? "+" : " "}
                                    </span>
                                    <code className="overflow-x-auto whitespace-pre">{row.text}</code>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Live Telemetry Console Strip */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] bg-[#07080d]/90 px-4 py-3 text-xs">
                    <div className="flex items-center gap-2.5">
                        <Terminal className="h-3.5 w-3.5 text-cyan-300" />
                        <span className="font-mono text-slate-400">stdout:</span>
                        {viewMode === "xray" ? (
                            <span className="rounded-md border border-rose-400/25 bg-rose-500/10 px-2 py-0.5 font-mono text-[11px] text-rose-200">
                                {active.outputBefore}
                            </span>
                        ) : (
                            <span className="inline-flex items-center gap-1 rounded-md border border-emerald-400/25 bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] text-emerald-200">
                                <CheckCircle2 className="h-3 w-3" />
                                {active.outputAfter} · verified
                            </span>
                        )}
                    </div>

                    <div className="flex items-center gap-3">
                        <span className="hidden font-mono text-[11px] text-slate-400 sm:inline">
                            {active.complexity}
                        </span>
                        <button
                            type="button"
                            onClick={onOpenInSandbox}
                            className="inline-flex items-center gap-1 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3 py-1 text-[11px] font-medium text-indigo-200 transition hover:bg-indigo-500/25"
                        >
                            <span>Run live</span>
                            <ArrowDownRight className="h-3 w-3" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
