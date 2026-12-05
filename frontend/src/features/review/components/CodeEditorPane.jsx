import { useMemo, useRef, useState } from "react";
import RawEditor from "react-simple-code-editor";
import { Check, Copy, Eraser, FileCode, FileDown, Play, Sparkles, Terminal, Upload } from "lucide-react";
import Spinner from "../../../shared/components/Spinner";
import { detectLanguageFromFilename, LANGUAGES } from "../utils/presets";
import { highlightCode } from "../utils/prismConfig";

const Editor = RawEditor?.default || RawEditor;

const FILE_NAMES = {
    javascript: "index.js",
    typescript: "index.ts",
    python: "main.py",
    cpp: "main.cpp",
    java: "Main.java",
    css: "styles.css",
    html: "index.html",
    sql: "query.sql",
};

export default function CodeEditorPane({
    code,
    onChangeCode,
    language,
    onChangeLanguage,
    provider,
    onChangeProvider,
    mode,
    onChangeMode,
    loading,
    running,
    canExportAssignment,
    onRun,
    onSubmit,
    onOpenExport,
}) {
    const fileInputRef = useRef(null);
    const [copiedCode, setCopiedCode] = useState(false);

    const lineCount = useMemo(() => Math.max(1, code.split("\n").length), [code]);
    const lineNumbers = useMemo(
        () => Array.from({ length: lineCount }, (_, idx) => idx + 1),
        [lineCount]
    );

    function handleFileUpload(e) {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const content = typeof event.target?.result === "string" ? event.target.result : "";
            onChangeCode(content);
            const detected = detectLanguageFromFilename(file.name);
            if (detected) {
                onChangeLanguage(detected);
            }
        };
        reader.readAsText(file);
        e.target.value = "";
    }

    function handleKeyDown(e) {
        if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
            e.preventDefault();
            if (!loading && code.trim()) onSubmit();
        }
    }

    async function handleCopyEditor() {
        if (!code) return;
        try {
            await navigator.clipboard.writeText(code);
            setCopiedCode(true);
            setTimeout(() => setCopiedCode(false), 1600);
        } catch {
            // Ignore clipboard errors
        }
    }

    const activeFileName = FILE_NAMES[language] || "snippet.txt";

    return (
        <section
            className="flex min-h-[340px] flex-1 flex-col border-b lg:border-r lg:border-b-0"
            style={{
                backgroundColor: "var(--cr-bg)",
                borderColor: "var(--cr-border)",
                color: "var(--cr-text)",
            }}
        >
            {/* Top Controls Bar */}
            <div
                className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5"
                style={{
                    backgroundColor: "var(--cr-surface-alt)",
                    borderColor: "var(--cr-border)",
                }}
            >
                <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                        <FileCode className="h-3.5 w-3.5" style={{ color: "var(--cr-accent)" }} />
                        Source
                    </span>

                    <select
                        value={language}
                        onChange={(e) => onChangeLanguage(e.target.value)}
                        aria-label="Programming language"
                        className="cursor-pointer rounded-lg border px-2 py-1 text-xs font-medium outline-none"
                        style={{
                            backgroundColor: "var(--cr-surface)",
                            borderColor: "var(--cr-border)",
                            color: "var(--cr-text)",
                        }}
                    >
                        {LANGUAGES.map((lang) => (
                            <option key={lang.value} value={lang.value}>
                                {lang.label}
                            </option>
                        ))}
                    </select>

                    <select
                        value={mode}
                        onChange={(e) => onChangeMode(e.target.value)}
                        aria-label="Review Style"
                        className="cursor-pointer rounded-lg border px-2 py-1 text-xs font-medium outline-none"
                        style={{
                            backgroundColor: "var(--cr-surface)",
                            borderColor: "var(--cr-border)",
                            color: "var(--cr-accent)",
                        }}
                    >
                        <option value="beginner">Teacher Mode</option>
                        <option value="senior">Senior Pro</option>
                    </select>

                    <select
                        value={provider}
                        onChange={(e) => onChangeProvider(e.target.value)}
                        aria-label="AI Engine"
                        className="hidden cursor-pointer rounded-lg border px-2 py-1 text-xs font-medium outline-none sm:block"
                        style={{
                            backgroundColor: "var(--cr-surface)",
                            borderColor: "var(--cr-border)",
                            color: "var(--cr-muted)",
                        }}
                    >
                        <option value="auto">Auto AI</option>
                        <option value="gemini">Gemini</option>
                        <option value="mistral">Mistral</option>
                    </select>
                </div>

                <div className="flex items-center gap-1.5">
                    <input
                        ref={fileInputRef}
                        type="file"
                        onChange={handleFileUpload}
                        className="hidden"
                        accept=".js,.jsx,.mjs,.ts,.tsx,.py,.cpp,.cc,.cxx,.c,.h,.java,.css,.html,.htm,.sql,.txt"
                    />

                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2 py-1.5 text-xs font-medium transition hover:opacity-85"
                        style={{
                            backgroundColor: "var(--cr-surface)",
                            borderColor: "var(--cr-border)",
                            color: "var(--cr-text)",
                        }}
                        title="Upload source file"
                    >
                        <Upload className="h-3.5 w-3.5" />
                    </button>

                    <button
                        type="button"
                        onClick={() => onChangeCode("")}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2 py-1.5 text-xs font-medium transition hover:opacity-85"
                        style={{
                            backgroundColor: "var(--cr-surface)",
                            borderColor: "var(--cr-border)",
                            color: "var(--cr-muted)",
                        }}
                        title="Clear code"
                    >
                        <Eraser className="h-3.5 w-3.5" />
                    </button>

                    <button
                        type="button"
                        onClick={() => onRun()}
                        disabled={running || !code.trim()}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25 disabled:cursor-not-allowed disabled:opacity-50"
                        title="Execute JavaScript in live sandbox"
                    >
                        <Terminal className="h-3.5 w-3.5" />
                        <span>{running ? "Running..." : "Run"}</span>
                    </button>

                    <button
                        type="button"
                        onClick={onSubmit}
                        disabled={loading || !code.trim()}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white shadow-md transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                        style={{ backgroundColor: "var(--cr-accent)" }}
                    >
                        {loading ? (
                            <Spinner size="sm" label="Analyzing..." />
                        ) : (
                            <>
                                <Play className="h-3.5 w-3.5 fill-current" />
                                <span>Analyze</span>
                            </>
                        )}
                    </button>

                    {canExportAssignment && (
                        <button
                            type="button"
                            onClick={onOpenExport}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-400/10 px-2.5 py-1.5 text-xs font-semibold text-amber-300 transition hover:bg-amber-400/20"
                            title="Export error-free Code + Output as PDF or Screenshot"
                        >
                            <FileDown className="h-3.5 w-3.5" />
                            <span className="hidden xl:inline">Assignment PDF/PNG</span>
                        </button>
                    )}
                </div>
            </div>

            {/* IDE File Tab Strip */}
            <div
                className="flex items-center justify-between border-b px-3 py-1.5 text-[11px]"
                style={{
                    backgroundColor: "var(--cr-surface)",
                    borderColor: "var(--cr-border)",
                    color: "var(--cr-muted)",
                }}
            >
                <div className="flex items-center gap-2">
                    <div
                        className="inline-flex items-center gap-2 rounded-md border px-2.5 py-1 font-mono text-[11px] font-medium"
                        style={{
                            backgroundColor: "var(--cr-bg)",
                            borderColor: "var(--cr-border)",
                            color: "var(--cr-text)",
                        }}
                    >
                        <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: "var(--cr-accent)" }}
                        />
                        <span>{activeFileName}</span>
                    </div>
                    <span className="hidden text-[10px] opacity-75 sm:inline">
                        {mode === "beginner" ? "Mentor Guide Active" : "Senior Pro Active"}
                    </span>
                </div>

                <button
                    type="button"
                    onClick={handleCopyEditor}
                    disabled={!code.trim()}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[11px] transition hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-40"
                    style={{ color: "var(--cr-muted)" }}
                    title="Copy editor code"
                >
                    {copiedCode ? (
                        <>
                            <Check className="h-3 w-3 text-emerald-400" />
                            <span className="text-emerald-400">Copied</span>
                        </>
                    ) : (
                        <>
                            <Copy className="h-3 w-3" />
                            <span>Copy</span>
                        </>
                    )}
                </button>
            </div>

            {/* IDE Editor Surface with Subtle Dot Grid + Line Numbers Gutter */}
            <div
                className="prism-editor-wrap relative flex-1 overflow-y-auto"
                onKeyDown={handleKeyDown}
                style={{
                    backgroundImage:
                        "radial-gradient(rgba(148, 163, 184, 0.08) 1px, transparent 1px)",
                    backgroundSize: "20px 20px",
                }}
            >
                <div className="flex min-h-full">
                    {/* Line Number Gutter */}
                    <div
                        aria-hidden="true"
                        className="shrink-0 select-none border-r px-3 py-[18px] text-right font-mono opacity-55"
                        style={{
                            backgroundColor: "var(--cr-surface-alt)",
                            borderColor: "var(--cr-border)",
                            color: "var(--cr-muted)",
                            fontSize: "var(--cr-editor-size)",
                            lineHeight: 1.65,
                            minWidth: "46px",
                        }}
                    >
                        {lineNumbers.map((num) => (
                            <div key={num}>{num}</div>
                        ))}
                    </div>

                    {/* Code Input */}
                    <div className="relative min-w-0 flex-1 overflow-x-auto">
                        <Editor
                            value={code}
                            onValueChange={onChangeCode}
                            highlight={(val) => highlightCode(val, language)}
                            padding={18}
                            placeholder="// Start typing your code, upload a file, or pick a template..."
                            style={{
                                fontFamily: '"JetBrains Mono", monospace',
                                fontSize: "var(--cr-editor-size)",
                                lineHeight: 1.65,
                                minHeight: "100%",
                                minWidth: "100%",
                                width: "max-content",
                            }}
                        />
                    </div>
                </div>
            </div>

            {/* Footer */}
            <div
                className="flex items-center justify-between border-t px-4 py-1.5 text-[11px]"
                style={{
                    backgroundColor: "var(--cr-surface-alt)",
                    borderColor: "var(--cr-border)",
                    color: "var(--cr-muted)",
                }}
            >
                <span className="inline-flex items-center gap-1">
                    <Sparkles className="h-3 w-3" style={{ color: "var(--cr-accent)" }} />
                    Press{" "}
                    <kbd
                        className="rounded border px-1 py-0.5 text-[10px]"
                        style={{ borderColor: "var(--cr-border)" }}
                    >
                        Ctrl
                    </kbd>{" "}
                    +{" "}
                    <kbd
                        className="rounded border px-1 py-0.5 text-[10px]"
                        style={{ borderColor: "var(--cr-border)" }}
                    >
                        Enter
                    </kbd>{" "}
                    to analyze
                </span>
                <span className="font-mono">
                    {lineCount} Lines · {code.length} Chars · UTF-8
                </span>
            </div>
        </section>
    );
}
