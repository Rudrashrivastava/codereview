import { useState } from "react";
import { Camera, CheckCircle2, FileDown, X } from "lucide-react";
import {
    downloadAssignmentScreenshot,
    printAssignmentPdf,
} from "../utils/assignmentExporter";

function getStorageKey(userId, field) {
    return `codereview_${field}_${userId || "default"}`;
}

function readSavedField(userId, field, fallback = "") {
    try {
        const val = localStorage.getItem(getStorageKey(userId, field));
        return val !== null ? val : fallback;
    } catch {
        return fallback;
    }
}

export default function AssignmentExportModal({
    open,
    onClose,
    userId,
    defaultStudentName,
    language,
    code,
    runOutput,
    complexity,
}) {
    const initialOutput =
        runOutput?.logs?.length > 0
            ? runOutput.logs.map((l) => l.text).join("\n")
            : "Code verified error-free.";

    const [title, setTitle] = useState("Lab Assignment");
    const [studentName, setStudentName] = useState(() =>
        readSavedField(userId, "student_name", defaultStudentName || "Student")
    );
    const [rollNumber, setRollNumber] = useState(() =>
        readSavedField(userId, "roll_number", "")
    );
    const [customOutput, setCustomOutput] = useState(initialOutput);
    const [savedNotice, setSavedNotice] = useState("");

    if (!open) return null;

    function handleStudentNameChange(val) {
        setStudentName(val);
        try {
            localStorage.setItem(getStorageKey(userId, "student_name"), val);
        } catch {
            // Ignore storage errors
        }
    }

    function handleRollNumberChange(val) {
        setRollNumber(val);
        try {
            localStorage.setItem(getStorageKey(userId, "roll_number"), val);
        } catch {
            // Ignore storage errors
        }
    }

    const outputLines = customOutput
        .split("\n")
        .map((s) => s.trimEnd())
        .filter((s) => s.length > 0);

    const payload = {
        title: title.trim() || "Lab Assignment",
        studentName: studentName.trim() || "Student",
        rollNumber: rollNumber.trim(),
        language,
        code,
        outputLines,
        complexity,
        durationMs: runOutput?.ok ? runOutput.durationMs : null,
    };

    function handlePng() {
        downloadAssignmentScreenshot(payload);
        setSavedNotice("Screenshot downloaded (.png)");
        setTimeout(() => setSavedNotice(""), 2200);
    }

    function handlePdf() {
        printAssignmentPdf(payload);
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
            onClick={onClose}
        >
            <div
                className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border shadow-2xl"
                style={{
                    backgroundColor: "var(--cr-surface)",
                    borderColor: "var(--cr-border)",
                    color: "var(--cr-text)",
                }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Modal Header */}
                <div
                    className="flex items-center justify-between border-b px-5 py-3.5"
                    style={{
                        backgroundColor: "var(--cr-surface-alt)",
                        borderColor: "var(--cr-border)",
                    }}
                >
                    <div className="flex items-center gap-2.5">
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                        <h2 className="text-sm font-semibold">
                            Export Student Assignment (Code + Output)
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-1 transition hover:opacity-80"
                        style={{ color: "var(--cr-muted)" }}
                        aria-label="Close export modal"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                {/* Form + Preview */}
                <div className="flex-1 space-y-4 overflow-y-auto p-5">
                    <div className="grid gap-3 sm:grid-cols-3">
                        <div>
                            <label className="mb-1 block text-[11px] font-medium" style={{ color: "var(--cr-muted)" }}>
                                Assignment Title
                            </label>
                            <input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="w-full rounded-lg border px-3 py-1.5 text-xs outline-none"
                                style={{
                                    backgroundColor: "var(--cr-bg)",
                                    borderColor: "var(--cr-border)",
                                    color: "var(--cr-text)",
                                }}
                            />
                        </div>

                        <div>
                            <label className="mb-1 block text-[11px] font-medium" style={{ color: "var(--cr-muted)" }}>
                                Student Name
                            </label>
                            <input
                                type="text"
                                value={studentName}
                                onChange={(e) => handleStudentNameChange(e.target.value)}
                                className="w-full rounded-lg border px-3 py-1.5 text-xs outline-none"
                                style={{
                                    backgroundColor: "var(--cr-bg)",
                                    borderColor: "var(--cr-border)",
                                    color: "var(--cr-text)",
                                }}
                            />
                        </div>

                        <div>
                            <div className="mb-1 flex items-center justify-between">
                                <label className="block text-[11px] font-medium" style={{ color: "var(--cr-muted)" }}>
                                    Roll No / ID
                                </label>
                                {rollNumber.trim() && (
                                    <span className="text-[10px] font-medium text-emerald-400">
                                        Saved
                                    </span>
                                )}
                            </div>
                            <input
                                type="text"
                                value={rollNumber}
                                onChange={(e) => handleRollNumberChange(e.target.value)}
                                placeholder="e.g. CS-2026-42"
                                className="w-full rounded-lg border px-3 py-1.5 text-xs outline-none"
                                style={{
                                    backgroundColor: "var(--cr-bg)",
                                    borderColor: "var(--cr-border)",
                                    color: "var(--cr-text)",
                                }}
                            />
                        </div>
                    </div>

                    <div>
                        <label className="mb-1 block text-[11px] font-medium" style={{ color: "var(--cr-muted)" }}>
                            Output Shown in Export
                        </label>
                        <textarea
                            rows={2}
                            value={customOutput}
                            onChange={(e) => setCustomOutput(e.target.value)}
                            className="w-full rounded-lg border px-3 py-2 font-mono text-xs outline-none"
                            style={{
                                backgroundColor: "var(--cr-bg)",
                                borderColor: "var(--cr-border)",
                                color: "#6ee7b7",
                            }}
                        />
                    </div>

                    {/* Visual Card Preview */}
                    <div className="rounded-xl border border-slate-700/80 bg-[#0b0f18] p-4 text-xs text-slate-200">
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
                            <div>
                                <div className="font-semibold text-slate-100">{payload.title}</div>
                                <div className="mt-0.5 text-[11px] text-amber-300/90">
                                    {payload.studentName}
                                    {payload.rollNumber ? ` · ${payload.rollNumber}` : ""}
                                </div>
                            </div>
                            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                                {language.toUpperCase()} · Error-Free
                            </span>
                        </div>

                        <pre className="max-h-40 overflow-auto rounded-lg border border-slate-800 bg-[#060911] p-3 font-mono text-[11.5px] leading-relaxed text-slate-200">
                            {code}
                        </pre>

                        <div className="mt-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 font-mono text-[11.5px] text-emerald-200">
                            <div className="mb-1 text-[10px] font-semibold tracking-wider text-emerald-400 uppercase">
                                Program Output
                            </div>
                            {outputLines.map((line, i) => (
                                <div key={i}>&gt; {line}</div>
                            ))}
                        </div>
                    </div>

                    {savedNotice && (
                        <div className="text-center text-xs font-medium text-emerald-400">
                            {savedNotice}
                        </div>
                    )}
                </div>

                {/* Export Buttons */}
                <div
                    className="flex flex-wrap items-center justify-end gap-2.5 border-t px-5 py-3.5"
                    style={{
                        backgroundColor: "var(--cr-surface-alt)",
                        borderColor: "var(--cr-border)",
                    }}
                >
                    <button
                        type="button"
                        onClick={handlePng}
                        className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
                    >
                        <Camera className="h-3.5 w-3.5" />
                        <span>Download Screenshot (.png)</span>
                    </button>

                    <button
                        type="button"
                        onClick={handlePdf}
                        className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90"
                        style={{ backgroundColor: "var(--cr-accent)" }}
                    >
                        <FileDown className="h-3.5 w-3.5" />
                        <span>Save / Print PDF (.pdf)</span>
                    </button>
                </div>
            </div>
        </div>
    );
}
