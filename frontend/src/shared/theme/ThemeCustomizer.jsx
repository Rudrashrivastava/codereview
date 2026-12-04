import { useEffect, useRef, useState } from "react";
import { Check, Palette, RotateCcw } from "lucide-react";
import { ACCENT_SWATCHES } from "./themes";
import { useTheme } from "./useTheme";

export default function ThemeCustomizer() {
    const {
        settings,
        activePreset,
        accent,
        presets,
        setPreset,
        setCustomAccent,
        setEditorFontSize,
        resetTheme,
    } = useTheme();

    const [open, setOpen] = useState(false);
    const panelRef = useRef(null);

    useEffect(() => {
        function handleClickOutside(e) {
            if (panelRef.current && !panelRef.current.contains(e.target)) {
                setOpen(false);
            }
        }
        if (open) {
            document.addEventListener("mousedown", handleClickOutside);
        }
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [open]);

    return (
        <div className="relative" ref={panelRef}>
            <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition"
                style={{
                    backgroundColor: open ? "var(--cr-accent-soft)" : "var(--cr-surface-alt)",
                    borderColor: open ? "var(--cr-accent-border)" : "var(--cr-border)",
                    color: open ? "var(--cr-accent)" : "var(--cr-text)",
                }}
                title="Customize Theme"
            >
                <Palette className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Theme</span>
            </button>

            {open && (
                <div
                    className="absolute right-0 z-50 mt-2 w-72 rounded-2xl border p-4 shadow-2xl"
                    style={{
                        backgroundColor: "var(--cr-surface)",
                        borderColor: "var(--cr-border)",
                        color: "var(--cr-text)",
                    }}
                >
                    <div className="mb-3 flex items-center justify-between">
                        <span className="text-xs font-semibold tracking-wider uppercase" style={{ color: "var(--cr-muted)" }}>
                            Customize Theme
                        </span>
                        <button
                            type="button"
                            onClick={resetTheme}
                            className="inline-flex items-center gap-1 text-[11px] font-medium transition hover:opacity-80"
                            style={{ color: "var(--cr-muted)" }}
                        >
                            <RotateCcw className="h-3 w-3" />
                            Reset
                        </button>
                    </div>

                    {/* Theme Presets */}
                    <div className="space-y-1.5">
                        {presets.map((preset) => {
                            const selected = activePreset.id === preset.id;
                            return (
                                <button
                                    key={preset.id}
                                    type="button"
                                    onClick={() => setPreset(preset.id)}
                                    className="flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-xs font-medium transition"
                                    style={{
                                        backgroundColor: selected ? "var(--cr-accent-soft)" : "var(--cr-surface-alt)",
                                        borderColor: selected ? "var(--cr-accent-border)" : "var(--cr-border)",
                                        color: "var(--cr-text)",
                                    }}
                                >
                                    <div className="flex items-center gap-2.5">
                                        <div className="flex -space-x-1">
                                            {preset.preview.map((col, idx) => (
                                                <span
                                                    key={idx}
                                                    className="h-3.5 w-3.5 rounded-full border border-white/20"
                                                    style={{ backgroundColor: col }}
                                                />
                                            ))}
                                        </div>
                                        <span>{preset.name}</span>
                                    </div>
                                    {selected && <Check className="h-3.5 w-3.5" style={{ color: "var(--cr-accent)" }} />}
                                </button>
                            );
                        })}
                    </div>

                    {/* Accent Color Picker */}
                    <div className="mt-4 border-t pt-3" style={{ borderColor: "var(--cr-border)" }}>
                        <div className="mb-2 flex items-center justify-between">
                            <span className="text-[11px] font-medium" style={{ color: "var(--cr-muted)" }}>
                                Accent Color
                            </span>
                            <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-mono">
                                <input
                                    type="color"
                                    value={accent}
                                    onChange={(e) => setCustomAccent(e.target.value)}
                                    className="h-5 w-5 cursor-pointer rounded border-0 bg-transparent p-0"
                                />
                                <span>{accent}</span>
                            </label>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            {ACCENT_SWATCHES.map((swatch) => (
                                <button
                                    key={swatch}
                                    type="button"
                                    onClick={() => setCustomAccent(swatch)}
                                    aria-label={`Select accent ${swatch}`}
                                    className="h-5 w-5 rounded-full transition hover:scale-110"
                                    style={{
                                        backgroundColor: swatch,
                                        outline: accent.toLowerCase() === swatch.toLowerCase() ? "2px solid white" : "none",
                                        outlineOffset: "2px",
                                    }}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Editor Font Size */}
                    <div className="mt-4 border-t pt-3" style={{ borderColor: "var(--cr-border)" }}>
                        <div className="mb-1.5 flex items-center justify-between text-[11px]" style={{ color: "var(--cr-muted)" }}>
                            <span>Editor Font Size</span>
                            <span className="font-mono font-semibold" style={{ color: "var(--cr-text)" }}>
                                {settings.editorFontSize}px
                            </span>
                        </div>
                        <input
                            type="range"
                            min={12}
                            max={18}
                            step={0.5}
                            value={settings.editorFontSize}
                            onChange={(e) => setEditorFontSize(Number(e.target.value))}
                            className="w-full accent-indigo-500"
                            style={{ accentColor: accent }}
                        />
                    </div>
                </div>
            )}
        </div>
    );
}
