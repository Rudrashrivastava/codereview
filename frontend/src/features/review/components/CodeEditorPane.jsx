import { useRef } from "react";
import RawEditor from "react-simple-code-editor";
import { Eraser, FileCode, Play, Sparkles, Terminal, Upload } from "lucide-react";
import Spinner from "../../../shared/components/Spinner";
import { detectLanguageFromFilename, LANGUAGES } from "../utils/presets";
import { highlightCode } from "../utils/prismConfig";

const Editor = RawEditor?.default || RawEditor;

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
    onRun,
    onSubmit,
}) {
    const fileInputRef = useRef(null);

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

    return (
        <section
            className="flex min-h-[340px] flex-1 flex-col border-b lg:border-r lg:border-b-0"
            style={{
                backgroundColor: "var(--cr-bg)",
                borderColor: "var(--cr-border)",
                color: "var(--cr-text)",
            }}
        >
            {/* Toolbar */}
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
                        className="rounded-lg border px-2 py-1 text-xs font-medium outline-none"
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
                        className="rounded-lg border px-2 py-1 text-xs font-medium outline-none"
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
                        className="hidden rounded-lg border px-2 py-1 text-xs font-medium outline-none sm:block"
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
                        className="inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-xs font-medium transition hover:opacity-85"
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
                        className="inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-xs font-medium transition hover:opacity-85"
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
                        className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25 disabled:cursor-not-allowed disabled:opacity-50"
                        title="Execute JavaScript in live sandbox"
                    >
                        <Terminal className="h-3.5 w-3.5" />
                        <span>{running ? "Running..." : "Run"}</span>
                    </button>

                    <button
                        type="button"
                        onClick={onSubmit}
                        disabled={loading || !code.trim()}
                        className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white shadow-md transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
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
                </div>
            </div>

            {/* Syntax Highlighted Editor */}
            <div className="prism-editor-wrap flex-1 overflow-y-auto" onKeyDown={handleKeyDown}>
                <Editor
                    value={code}
                    onValueChange={onChangeCode}
                    highlight={(val) => highlightCode(val, language)}
                    padding={18}
                    placeholder="// Paste code, upload a file, or pick a practice template..."
                    style={{
                        fontFamily: '"JetBrains Mono", monospace',
                        fontSize: "var(--cr-editor-size)",
                        lineHeight: 1.65,
                        minHeight: "100%",
                    }}
                />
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
                    <kbd className="rounded border px-1 py-0.5 text-[10px]" style={{ borderColor: "var(--cr-border)" }}>
                        Ctrl
                    </kbd>{" "}
                    +{" "}
                    <kbd className="rounded border px-1 py-0.5 text-[10px]" style={{ borderColor: "var(--cr-border)" }}>
                        Enter
                    </kbd>{" "}
                    to analyze
                </span>
                <span>
                    {code.split("\n").length} Lines | {code.length} Characters
                </span>
            </div>
        </section>
    );
}
