import { AlertTriangle, Bug, Clock, FileCode2, Trash2 } from "lucide-react";
import Spinner from "../../../shared/components/Spinner";
import { BUG_PRESETS, getCodePreview, getLangShort } from "../utils/presets";

export default function HistorySidebar({
    language,
    history,
    loading,
    activeId,
    onSelectPreset,
    onSelectHistory,
    onDelete,
    onClearAll,
}) {
    const presets = BUG_PRESETS[language] || [];

    return (
        <aside
            className="flex h-full w-72 shrink-0 flex-col border-r"
            style={{
                backgroundColor: "var(--cr-surface)",
                borderColor: "var(--cr-border)",
                color: "var(--cr-text)",
            }}
        >
            {/* Bug Templates / Presets */}
            <div className="border-b p-3.5" style={{ borderColor: "var(--cr-border)" }}>
                <div className="mb-2.5 flex items-center gap-1.5">
                    <Bug className="h-3.5 w-3.5" style={{ color: "var(--cr-accent)" }} />
                    <span
                        className="text-[11px] font-semibold tracking-wider uppercase"
                        style={{ color: "var(--cr-muted)" }}
                    >
                        Bug Templates ({getLangShort(language)})
                    </span>
                </div>

                {presets.length === 0 ? (
                    <p className="text-[11px]" style={{ color: "var(--cr-muted)" }}>
                        No preset templates for {getLangShort(language)}.
                    </p>
                ) : (
                    <div className="flex flex-wrap gap-1.5">
                        {presets.map((preset, idx) => (
                            <button
                                key={idx}
                                type="button"
                                onClick={() => onSelectPreset(preset.code)}
                                className="rounded-lg border px-2.5 py-1.5 text-left text-[11px] font-medium transition hover:opacity-90"
                                style={{
                                    backgroundColor: "var(--cr-surface-alt)",
                                    borderColor: "var(--cr-border)",
                                    color: "var(--cr-text)",
                                }}
                            >
                                {preset.name}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Review Logs Header */}
            <div className="flex items-center justify-between border-b px-4 py-3" style={{ borderColor: "var(--cr-border)" }}>
                <div className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5" style={{ color: "var(--cr-muted)" }} />
                    <h2
                        className="text-[11px] font-semibold tracking-wider uppercase"
                        style={{ color: "var(--cr-muted)" }}
                    >
                        Review Logs ({history.length})
                    </h2>
                </div>

                {history.length > 0 && (
                    <button
                        type="button"
                        onClick={onClearAll}
                        className="text-[11px] font-medium transition hover:text-rose-400"
                        style={{ color: "var(--cr-muted)" }}
                    >
                        Clear all
                    </button>
                )}
            </div>

            {/* History List */}
            <div className="flex-1 overflow-y-auto p-2.5">
                {loading ? (
                    <div className="flex h-32 items-center justify-center">
                        <Spinner size="sm" label="Loading logs..." />
                    </div>
                ) : history.length === 0 ? (
                    <div
                        className="rounded-xl border border-dashed p-6 text-center"
                        style={{ borderColor: "var(--cr-border)" }}
                    >
                        <p className="text-xs font-medium" style={{ color: "var(--cr-muted)" }}>
                            No review logs yet
                        </p>
                        <p className="mt-1 text-[11px]" style={{ color: "var(--cr-muted)" }}>
                            Analyze a snippet or template to save history.
                        </p>
                    </div>
                ) : (
                    <ul className="space-y-1.5">
                        {history.map((item) => {
                            const isActive = activeId === item.id;
                            return (
                                <li
                                    key={item.id}
                                    className="group relative rounded-xl border p-2.5 transition"
                                    style={{
                                        backgroundColor: isActive ? "var(--cr-accent-soft)" : "var(--cr-surface-alt)",
                                        borderColor: isActive ? "var(--cr-accent-border)" : "var(--cr-border)",
                                    }}
                                >
                                    <button
                                        type="button"
                                        onClick={() => onSelectHistory(item)}
                                        className="w-full pr-6 text-left"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span
                                                className="rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase"
                                                style={{
                                                    backgroundColor: "var(--cr-accent-soft)",
                                                    color: "var(--cr-accent)",
                                                }}
                                            >
                                                {getLangShort(item.language)}
                                            </span>
                                            <div className="flex items-center gap-1.5">
                                                {item.error && (
                                                    <span
                                                        className="inline-flex items-center gap-0.5 rounded bg-rose-500/15 px-1.5 py-0.5 text-[10px] font-medium text-rose-400"
                                                        title="Contains terminal error"
                                                    >
                                                        <AlertTriangle className="h-2.5 w-2.5" />
                                                        Err
                                                    </span>
                                                )}
                                                {item.date && (
                                                    <span className="text-[10px]" style={{ color: "var(--cr-muted)" }}>
                                                        {item.date}
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        <div className="mt-1.5 flex items-center gap-1.5">
                                            <FileCode2 className="h-3 w-3 shrink-0" style={{ color: "var(--cr-muted)" }} />
                                            <span className="truncate font-mono text-[11.5px]">
                                                {getCodePreview(item.code)}
                                            </span>
                                        </div>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onDelete(item.id);
                                        }}
                                        aria-label="Delete review item"
                                        className="absolute top-2.5 right-2 rounded p-1 opacity-0 transition group-hover:opacity-100 hover:bg-rose-500/15 hover:text-rose-400"
                                        style={{ color: "var(--cr-muted)" }}
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </div>
        </aside>
    );
}
