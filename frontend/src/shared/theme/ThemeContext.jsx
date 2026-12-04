import { useCallback, useEffect, useState } from "react";
import { ThemeContext } from "./themeContextInstance";
import { DEFAULT_THEME_SETTINGS, THEME_PRESETS } from "./themes";

const STORAGE_KEY = "codereview_theme_settings";

function hexToRgba(hex, alpha) {
    const cleaned = (hex || "").replace("#", "");
    if (cleaned.length !== 6) return `rgba(99, 102, 241, ${alpha})`;
    const r = parseInt(cleaned.slice(0, 2), 16);
    const g = parseInt(cleaned.slice(2, 4), 16);
    const b = parseInt(cleaned.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function loadSavedSettings() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return DEFAULT_THEME_SETTINGS;
        const parsed = JSON.parse(raw);
        return {
            presetId: THEME_PRESETS[parsed.presetId] ? parsed.presetId : "midnight",
            customAccent: typeof parsed.customAccent === "string" ? parsed.customAccent : "",
            editorFontSize: Number(parsed.editorFontSize) || 13.5,
        };
    } catch {
        return DEFAULT_THEME_SETTINGS;
    }
}

export function ThemeProvider({ children }) {
    const [settings, setSettings] = useState(loadSavedSettings);

    const activePreset = THEME_PRESETS[settings.presetId] || THEME_PRESETS.midnight;
    const accent = settings.customAccent || activePreset.accent;

    useEffect(() => {
        const root = document.documentElement;
        root.classList.toggle("dark", activePreset.mode === "dark");
        root.dataset.themeMode = activePreset.mode;

        root.style.setProperty("--cr-bg", activePreset.bg);
        root.style.setProperty("--cr-surface", activePreset.surface);
        root.style.setProperty("--cr-surface-alt", activePreset.surfaceAlt);
        root.style.setProperty("--cr-border", activePreset.border);
        root.style.setProperty("--cr-text", activePreset.text);
        root.style.setProperty("--cr-muted", activePreset.muted);
        root.style.setProperty("--cr-accent", accent);
        root.style.setProperty("--cr-accent-soft", hexToRgba(accent, 0.14));
        root.style.setProperty("--cr-accent-border", hexToRgba(accent, 0.35));
        root.style.setProperty("--cr-editor-size", `${settings.editorFontSize}px`);

        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
        } catch {
            // Ignore storage quota issues
        }
    }, [activePreset, accent, settings]);

    const setPreset = useCallback((presetId) => {
        if (!THEME_PRESETS[presetId]) return;
        setSettings((prev) => ({ ...prev, presetId, customAccent: "" }));
    }, []);

    const setCustomAccent = useCallback((hex) => {
        setSettings((prev) => ({ ...prev, customAccent: hex }));
    }, []);

    const setEditorFontSize = useCallback((size) => {
        setSettings((prev) => ({ ...prev, editorFontSize: size }));
    }, []);

    const resetTheme = useCallback(() => {
        setSettings(DEFAULT_THEME_SETTINGS);
    }, []);

    return (
        <ThemeContext.Provider
            value={{
                settings,
                activePreset,
                accent,
                presets: Object.values(THEME_PRESETS),
                setPreset,
                setCustomAccent,
                setEditorFontSize,
                resetTheme,
            }}
        >
            {children}
        </ThemeContext.Provider>
    );
}
