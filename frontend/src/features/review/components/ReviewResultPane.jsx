import { useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import {
    Activity,
    AlertCircle,
    AlertTriangle,
    ArrowUpRight,
    Brain,
    Check,
    CheckCircle2,
    Code,
    Copy,
    Cpu,
    Download,
    FileText,
    Gauge,
    GitCompare,
    Lightbulb,
    Play,
    Sparkles,
    Terminal,
} from "lucide-react";
import TerminalErrorPanel from "./TerminalErrorPanel";
import { parseReviewData } from "../utils/parseReviewData";
import { highlightCode } from "../utils/prismConfig";
import { computeLineDiff } from "../utils/lineDiff";

const LOADER_STEPS = [
    "Reading input buffer...",
    "Querying AI Mentor...",
    "Tracing logic & dry run...",
    "Structuring report & fixes...",
];

export default function ReviewResultPane({
    originalCode,
    review,
    terminalError,
    runOutput,
    stdin = "",
    onChangeStdin,
    onRunWithStdin,
    runningCode = false,
    onClearTerminal,
    language,
    meta,
    apiError,
    loading,
    loaderStep,
    activeTab,
    onChangeTab,
    onApplyRefactored,
    onApplyAndRun,
    onOpenExport,
}) {
    const [copiedType, setCopiedType] = useState(null);
    const [diffView, setDiffView] = useState(false);

    const reviewStats = useMemo(
        () => parseReviewData(review, Boolean(terminalError)),
        [review, terminalError]
    );
    const diffLines = useMemo(
        () =>
            diffView && reviewStats.refactoredCode
                ? computeLineDiff(originalCode, reviewStats.refactoredCode)
                : [],
        [diffView, originalCode, reviewStats.refactoredCode]
    );

    const issueBadgeCount = reviewStats.issues.filter((i) => i.type !== "success").length;
    const hasTerminalContent = Boolean(terminalError || runOutput);

    const radius = 45;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (reviewStats.score / 100) * circumference;

    const scoreColor =
        reviewStats.score >= 80 ? "#10b981" : reviewStats.score >= 50 ? "#f59e0b" : "#ef4444";

    async function handleCopy(text, type) {
        if (!text) return;
        try {
            await navigator.clipboard.writeText(text);
            setCopiedType(type);
            setTimeout(() => setCopiedType(null), 1800);
        } catch {
            // Clipboard unavailable
        }
    }

    function handleDownloadReport() {
        if (!review) return;
        const content = `# CodeReview AI Mentor Report (${language.toUpperCase()})\n\n## Source Code\n\`\`\`${language}\n${originalCode}\n\`\`\`\n\n${review}\n`;
        const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `codereview-${language}-report.md`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
    }

    const tabs = [
        ...(review ? [{ id: "overview", label: "Overview", icon: Activity }] : []),
        ...(review && reviewStats.logicSection
            ? [{ id: "logic", label: "Logic & Dry Run", icon: Brain }]
            : []),
        ...(review ? [{ id: "issues", label: `Issues (${issueBadgeCount})`, icon: AlertTriangle }] : []),
        { id: "terminal", label: "Terminal", icon: Terminal },
        ...(review && reviewStats.refactoredCode
            ? [{ id: "refactored", label: "Refactored", icon: Code }]
            : []),
        ...(review ? [{ id: "markdown", label: "Full Guide", icon: FileText }] : []),
    ];

    const resolvedTab =
        activeTab === "terminal"
            ? "terminal"
            : tabs.some((t) => t.id === activeTab)
            ? activeTab
            : review
            ? tabs[0]?.id || "overview"
            : hasTerminalContent
            ? "terminal"
            : "overview";

    return (
        <section
            className="flex min-h-[340px] flex-1 flex-col"
            style={{
                backgroundColor: "var(--cr-surface)",
                color: "var(--cr-text)",
            }}
        >
            {/* Header + Tabs */}
            <div
                className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2"
                style={{
                    backgroundColor: "var(--cr-surface-alt)",
                    borderColor: "var(--cr-border)",
                }}
            >
                <div className="flex flex-wrap items-center gap-1.5">
                    {tabs.length > 0 && !loading ? (
                        tabs.map((tab) => {
                            const Icon = tab.icon;
                            const isActive = resolvedTab === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => onChangeTab(tab.id)}
                                    className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition"
                                    style={{
                                        backgroundColor: isActive ? "var(--cr-accent-soft)" : "transparent",
                                        borderColor: isActive ? "var(--cr-accent-border)" : "transparent",
                                        color: isActive ? "var(--cr-accent)" : "var(--cr-muted)",
                                    }}
                                >
                                    <Icon className="h-3.5 w-3.5" />
                                    <span>{tab.label}</span>
                                </button>
                            );
                        })
                    ) : (
                        <div className="flex items-center gap-2 py-0.5">
                            <Sparkles className="h-4 w-4" style={{ color: "var(--cr-accent)" }} />
                            <h2
                                className="text-xs font-semibold tracking-wider uppercase"
                                style={{ color: "var(--cr-muted)" }}
                            >
                                Analysis Output
                            </h2>
                        </div>
                    )}
                </div>

                {meta?.model && !loading && (
                    <span
                        className="inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-medium"
                        style={{
                            backgroundColor: "var(--cr-accent-soft)",
                            borderColor: "var(--cr-accent-border)",
                            color: "var(--cr-accent)",
                        }}
                    >
                        <Cpu className="h-3 w-3" />
                        {meta.provider ? `${meta.provider}: ` : ""}
                        {meta.model}
                    </span>
                )}
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5">
                {apiError && (
                    <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                        <span>{apiError}</span>
                    </div>
                )}

                {loading ? (
                    <div className="flex h-full min-h-[260px] flex-col items-center justify-center py-8 text-center">
                        <div className="relative flex h-20 w-20 items-center justify-center">
                            <div
                                className="absolute inset-0 animate-spin rounded-full border-2 border-transparent"
                                style={{ borderTopColor: "var(--cr-accent)", borderRightColor: "var(--cr-accent)" }}
                            />
                            <Sparkles className="h-7 w-7 animate-pulse" style={{ color: "var(--cr-accent)" }} />
                        </div>

                        <h3 className="mt-5 text-sm font-semibold">Analyzing Architecture</h3>
                        <div className="mt-4 w-64 space-y-2 text-left">
                            {LOADER_STEPS.map((stepLabel, idx) => {
                                const done = loaderStep > idx;
                                const active = loaderStep === idx;
                                return (
                                    <div
                                        key={stepLabel}
                                        className="flex items-center gap-2.5 text-xs transition-opacity"
                                        style={{
                                            opacity: done || active ? 1 : 0.4,
                                            color: done ? "#10b981" : active ? "var(--cr-text)" : "var(--cr-muted)",
                                        }}
                                    >
                                        <span
                                            className={`h-2 w-2 rounded-full ${active ? "animate-ping" : ""}`}
                                            style={{
                                                backgroundColor: done
                                                    ? "#10b981"
                                                    : active
                                                    ? "var(--cr-accent)"
                                                    : "var(--cr-muted)",
                                            }}
                                        />
                                        <span>{stepLabel}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ) : !review && !hasTerminalContent && resolvedTab !== "terminal" ? (
                    <div
                        className="flex h-64 flex-col items-center justify-center rounded-2xl border border-dashed p-8 text-center"
                        style={{ borderColor: "var(--cr-border)" }}
                    >
                        <div
                            className="flex h-12 w-12 items-center justify-center rounded-2xl border"
                            style={{
                                backgroundColor: "var(--cr-accent-soft)",
                                borderColor: "var(--cr-accent-border)",
                                color: "var(--cr-accent)",
                            }}
                        >
                            <Sparkles className="h-6 w-6" />
                        </div>
                        <h3 className="mt-4 text-sm font-semibold">No Active Scan</h3>
                        <p className="mt-1.5 max-w-sm text-xs leading-relaxed" style={{ color: "var(--cr-muted)" }}>
                            Click <span className="font-semibold text-emerald-400">Run</span> to execute
                            your code, open{" "}
                            <button
                                type="button"
                                onClick={() => onChangeTab("terminal")}
                                className="font-semibold text-emerald-400 underline"
                            >
                                Terminal
                            </button>{" "}
                            for stdin input, or click{" "}
                            <span className="font-semibold" style={{ color: "var(--cr-accent)" }}>
                                Analyze
                            </span>{" "}
                            for AI Teacher dry run &amp; fixes.
                        </p>
                    </div>
                ) : (
                    <>
                        {/* Overview Tab */}
                        {resolvedTab === "overview" && review && (
                            <div className="space-y-4">
                                {hasTerminalContent && (
                                    <TerminalErrorPanel
                                        error={terminalError}
                                        runOutput={runOutput}
                                        code={originalCode}
                                        language={language}
                                        stdin={stdin}
                                        onChangeStdin={onChangeStdin}
                                        onRunWithStdin={onRunWithStdin}
                                        running={runningCode}
                                        onClear={onClearTerminal}
                                        onOpenExport={onOpenExport}
                                    />
                                )}

                                <div
                                    className="flex flex-col items-center gap-5 rounded-2xl border p-5 sm:flex-row"
                                    style={{
                                        backgroundColor: "var(--cr-surface-alt)",
                                        borderColor: "var(--cr-border)",
                                    }}
                                >
                                    <div className="relative flex h-[110px] w-[110px] shrink-0 items-center justify-center">
                                        <svg className="h-[110px] w-[110px] -rotate-90">
                                            <circle
                                                cx="55"
                                                cy="55"
                                                r={radius}
                                                fill="transparent"
                                                stroke="var(--cr-border)"
                                                strokeWidth="8"
                                            />
                                            <circle
                                                cx="55"
                                                cy="55"
                                                r={radius}
                                                fill="transparent"
                                                stroke={scoreColor}
                                                strokeWidth="8"
                                                strokeLinecap="round"
                                                strokeDasharray={circumference}
                                                strokeDashoffset={strokeDashoffset}
                                                style={{ transition: "stroke-dashoffset 0.6s ease" }}
                                            />
                                        </svg>
                                        <div className="absolute flex flex-col items-center">
                                            <span className="text-2xl font-bold" style={{ color: scoreColor }}>
                                                {reviewStats.score}
                                            </span>
                                            <span
                                                className="text-[10px] tracking-wider uppercase"
                                                style={{ color: "var(--cr-muted)" }}
                                            >
                                                Score
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex-1">
                                        <h3 className="text-base font-semibold">
                                            {reviewStats.score >= 80
                                                ? "Healthy Code Base"
                                                : reviewStats.score >= 50
                                                ? "Refactoring Advised"
                                                : "Critical Fixes Required"}
                                        </h3>
                                        <p className="mt-1 text-xs leading-relaxed" style={{ color: "var(--cr-muted)" }}>
                                            Scanned code structure for bugs, resource leaks, security vulnerabilities,
                                            and logic flow.
                                        </p>

                                        {reviewStats.complexity && (
                                            <div className="mt-3 flex flex-wrap gap-2">
                                                <span
                                                    className="inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-mono"
                                                    style={{
                                                        backgroundColor: "var(--cr-surface)",
                                                        borderColor: "var(--cr-border)",
                                                    }}
                                                >
                                                    <Gauge className="h-3 w-3" style={{ color: "var(--cr-accent)" }} />
                                                    Time: {reviewStats.complexity.time}
                                                </span>
                                                <span
                                                    className="inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-mono"
                                                    style={{
                                                        backgroundColor: "var(--cr-surface)",
                                                        borderColor: "var(--cr-border)",
                                                    }}
                                                >
                                                    Space: {reviewStats.complexity.space}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="grid grid-cols-3 gap-3">
                                    <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-center">
                                        <div className="text-xl font-bold text-rose-400">
                                            {reviewStats.issues.filter((i) => i.type === "error").length}
                                        </div>
                                        <div className="text-[11px] font-medium text-rose-300">Critical</div>
                                    </div>
                                    <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-center">
                                        <div className="text-xl font-bold text-amber-400">
                                            {reviewStats.issues.filter((i) => i.type === "warning").length}
                                        </div>
                                        <div className="text-[11px] font-medium text-amber-300">Warnings</div>
                                    </div>
                                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-center">
                                        <div className="text-xl font-bold text-emerald-400">
                                            {
                                                reviewStats.issues.filter(
                                                    (i) => i.type === "success" || i.type === "info"
                                                ).length
                                            }
                                        </div>
                                        <div className="text-[11px] font-medium text-emerald-300">Info / Safe</div>
                                    </div>
                                </div>

                                <div
                                    className="rounded-2xl border p-4"
                                    style={{
                                        backgroundColor: "var(--cr-surface-alt)",
                                        borderColor: "var(--cr-border)",
                                    }}
                                >
                                    <div className="mb-3 flex items-center justify-between">
                                        <h4
                                            className="text-xs font-semibold tracking-wider uppercase"
                                            style={{ color: "var(--cr-muted)" }}
                                        >
                                            Scanned Feedback
                                        </h4>
                                        {reviewStats.logicSection && (
                                            <button
                                                type="button"
                                                onClick={() => onChangeTab("logic")}
                                                className="inline-flex items-center gap-1 text-xs font-medium hover:underline"
                                                style={{ color: "var(--cr-accent)" }}
                                            >
                                                <Brain className="h-3.5 w-3.5" />
                                                <span>See Step-by-Step Dry Run →</span>
                                            </button>
                                        )}
                                    </div>
                                    <ul className="space-y-2.5 text-xs leading-relaxed">
                                        {reviewStats.issues.slice(0, 5).map((issue, idx) => (
                                            <li key={idx} className="flex items-start gap-2.5">
                                                {issue.type === "error" ? (
                                                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                                                ) : issue.type === "warning" ? (
                                                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                                                ) : (
                                                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                                                )}
                                                <span>{issue.text}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        )}

                        {/* Logic & Dry Run Tab */}
                        {resolvedTab === "logic" && reviewStats.logicSection && (
                            <div className="space-y-4">
                                <div
                                    className="rounded-2xl border p-5"
                                    style={{
                                        backgroundColor: "var(--cr-surface-alt)",
                                        borderColor: "var(--cr-border)",
                                    }}
                                >
                                    <div className="mb-3 flex items-center gap-2">
                                        <Brain className="h-4 w-4" style={{ color: "var(--cr-accent)" }} />
                                        <h3 className="text-sm font-semibold">
                                            Logic &amp; Step-by-Step Dry Run
                                        </h3>
                                    </div>
                                    <div className="review-markdown">
                                        <ReactMarkdown
                                            remarkPlugins={[remarkGfm]}
                                            rehypePlugins={[rehypeHighlight]}
                                        >
                                            {reviewStats.logicSection}
                                        </ReactMarkdown>
                                    </div>
                                </div>

                                {reviewStats.tipsSection && (
                                    <div
                                        className="rounded-2xl border p-5"
                                        style={{
                                            backgroundColor: "var(--cr-accent-soft)",
                                            borderColor: "var(--cr-accent-border)",
                                        }}
                                    >
                                        <div className="mb-2.5 flex items-center gap-2">
                                            <Lightbulb className="h-4 w-4" style={{ color: "var(--cr-accent)" }} />
                                            <h3 className="text-sm font-semibold">
                                                Teacher Tips &amp; Mini Challenge
                                            </h3>
                                        </div>
                                        <div className="review-markdown">
                                            <ReactMarkdown
                                                remarkPlugins={[remarkGfm]}
                                                rehypePlugins={[rehypeHighlight]}
                                            >
                                                {reviewStats.tipsSection}
                                            </ReactMarkdown>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Issues Tab */}
                        {resolvedTab === "issues" && review && (
                            <div className="space-y-3">
                                {reviewStats.issues.map((issue, idx) => {
                                    const badgeStyles =
                                        issue.type === "error"
                                            ? "border-rose-500/30 bg-rose-500/10 text-rose-400"
                                            : issue.type === "warning"
                                            ? "border-amber-500/30 bg-amber-500/10 text-amber-400"
                                            : "border-emerald-500/30 bg-emerald-500/10 text-emerald-400";

                                    return (
                                        <div
                                            key={idx}
                                            className="rounded-xl border p-4"
                                            style={{
                                                backgroundColor: "var(--cr-surface-alt)",
                                                borderColor: "var(--cr-border)",
                                            }}
                                        >
                                            <div className="mb-2 flex items-center gap-2">
                                                <span
                                                    className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase ${badgeStyles}`}
                                                >
                                                    {issue.type}
                                                </span>
                                                <span className="text-xs font-semibold">
                                                    {issue.text.split(":")[0]}
                                                </span>
                                            </div>
                                            <p className="text-xs leading-relaxed" style={{ color: "var(--cr-muted)" }}>
                                                {issue.text}
                                            </p>
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        {/* Terminal Tab */}
                        {resolvedTab === "terminal" && (
                            <TerminalErrorPanel
                                error={terminalError}
                                runOutput={runOutput}
                                code={originalCode}
                                language={language}
                                stdin={stdin}
                                onChangeStdin={onChangeStdin}
                                onRunWithStdin={onRunWithStdin}
                                running={runningCode}
                                onClear={onClearTerminal}
                                onClose={review ? () => onChangeTab("overview") : null}
                                onOpenExport={onOpenExport}
                            />
                        )}

                        {/* Refactored Code & Diff Compare Tab */}
                        {resolvedTab === "refactored" && reviewStats.refactoredCode && (
                            <div className="space-y-3">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex items-center gap-1.5">
                                        <button
                                            type="button"
                                            onClick={() => setDiffView(false)}
                                            className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition"
                                            style={{
                                                backgroundColor: !diffView ? "var(--cr-accent-soft)" : "var(--cr-surface-alt)",
                                                borderColor: !diffView ? "var(--cr-accent-border)" : "var(--cr-border)",
                                                color: !diffView ? "var(--cr-accent)" : "var(--cr-muted)",
                                            }}
                                        >
                                            <Code className="h-3.5 w-3.5" />
                                            <span>Clean Code</span>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => setDiffView(true)}
                                            className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition"
                                            style={{
                                                backgroundColor: diffView ? "var(--cr-accent-soft)" : "var(--cr-surface-alt)",
                                                borderColor: diffView ? "var(--cr-accent-border)" : "var(--cr-border)",
                                                color: diffView ? "var(--cr-accent)" : "var(--cr-muted)",
                                            }}
                                        >
                                            <GitCompare className="h-3.5 w-3.5" />
                                            <span>Compare Diff</span>
                                        </button>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2">
                                        {onApplyRefactored && (
                                            <button
                                                type="button"
                                                onClick={() => onApplyRefactored(reviewStats.refactoredCode)}
                                                className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition hover:opacity-85"
                                                style={{
                                                    backgroundColor: "var(--cr-surface-alt)",
                                                    borderColor: "var(--cr-border)",
                                                }}
                                            >
                                                <ArrowUpRight className="h-3.5 w-3.5" />
                                                <span>Apply</span>
                                            </button>
                                        )}

                                        {onApplyAndRun && (
                                            <button
                                                type="button"
                                                onClick={() => onApplyAndRun(reviewStats.refactoredCode)}
                                                className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
                                            >
                                                <Play className="h-3 w-3 fill-current" />
                                                <span>Apply &amp; Run</span>
                                            </button>
                                        )}

                                        <button
                                            type="button"
                                            onClick={() => handleCopy(reviewStats.refactoredCode, "refactored")}
                                            className="inline-flex items-center gap-1 rounded-lg px-3 py-1 text-xs font-medium text-white transition hover:opacity-90"
                                            style={{ backgroundColor: "var(--cr-accent)" }}
                                        >
                                            {copiedType === "refactored" ? (
                                                <>
                                                    <Check className="h-3.5 w-3.5" />
                                                    <span>Copied!</span>
                                                </>
                                            ) : (
                                                <>
                                                    <Copy className="h-3.5 w-3.5" />
                                                    <span>Copy</span>
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>

                                {diffView ? (
                                    <div
                                        className="overflow-x-auto rounded-xl border bg-[#0b0f19] font-mono text-xs leading-relaxed"
                                        style={{ borderColor: "var(--cr-border)" }}
                                    >
                                        {diffLines.map((row, idx) => {
                                            const bg =
                                                row.type === "added"
                                                    ? "bg-emerald-500/15 text-emerald-200"
                                                    : row.type === "removed"
                                                    ? "bg-rose-500/15 text-rose-200"
                                                    : "text-slate-300";
                                            const symbol =
                                                row.type === "added" ? "+" : row.type === "removed" ? "-" : " ";
                                            return (
                                                <div key={idx} className={`flex px-3 py-0.5 ${bg}`}>
                                                    <span className="w-8 shrink-0 select-none text-slate-500">
                                                        {row.oldNum ?? ""}
                                                    </span>
                                                    <span className="w-8 shrink-0 select-none text-slate-500">
                                                        {row.newNum ?? ""}
                                                    </span>
                                                    <span className="w-4 shrink-0 select-none font-bold">{symbol}</span>
                                                    <span className="whitespace-pre">{row.line}</span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <div
                                        className="overflow-x-auto rounded-xl border bg-[#0b0f19] p-4"
                                        style={{ borderColor: "var(--cr-border)" }}
                                    >
                                        <pre className="m-0 font-mono text-xs leading-relaxed text-slate-100">
                                            <code
                                                dangerouslySetInnerHTML={{
                                                    __html: highlightCode(reviewStats.refactoredCode, language),
                                                }}
                                            />
                                        </pre>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Full Markdown Guide Tab */}
                        {resolvedTab === "markdown" && review && (
                            <div className="space-y-3">
                                <div className="flex justify-end gap-2">
                                    <button
                                        type="button"
                                        onClick={handleDownloadReport}
                                        className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition hover:opacity-85"
                                        style={{
                                            backgroundColor: "var(--cr-surface-alt)",
                                            borderColor: "var(--cr-border)",
                                        }}
                                    >
                                        <Download className="h-3.5 w-3.5" />
                                        <span>Export .md</span>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => handleCopy(review, "markdown")}
                                        className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition hover:opacity-85"
                                        style={{
                                            backgroundColor: "var(--cr-surface-alt)",
                                            borderColor: "var(--cr-border)",
                                        }}
                                    >
                                        {copiedType === "markdown" ? (
                                            <>
                                                <Check className="h-3.5 w-3.5 text-emerald-400" />
                                                <span>Copied</span>
                                            </>
                                        ) : (
                                            <>
                                                <Copy className="h-3.5 w-3.5" />
                                                <span>Copy Markdown</span>
                                            </>
                                        )}
                                    </button>
                                </div>

                                <div className="review-markdown">
                                    <ReactMarkdown
                                        remarkPlugins={[remarkGfm]}
                                        rehypePlugins={[rehypeHighlight]}
                                    >
                                        {review}
                                    </ReactMarkdown>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </section>
    );
}
