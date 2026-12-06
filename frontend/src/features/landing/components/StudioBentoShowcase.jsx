import { useState } from "react";
import { Award, Code2, FileCheck2, Palette, Sparkles } from "lucide-react";
import { THEME_PRESETS } from "../../../shared/theme/themes";
import { STUDIO_XP_RANKS, SUPPORTED_LANG_CARDS } from "../data/landingContent";

const THEME_LIST = Object.values(THEME_PRESETS);

export default function StudioBentoShowcase({ onSpotlightMove }) {
    const [mode, setMode] = useState("beginner"); // "beginner" | "pro"
    const [themeId, setThemeId] = useState("midnight");
    const [selectedLang, setSelectedLang] = useState(SUPPORTED_LANG_CARDS[0]);

    const activeTheme = THEME_PRESETS[themeId] || THEME_PRESETS.midnight;

    return (
        <section
            id="studio-features"
            className="cr-reveal relative z-10 mx-auto max-w-[1240px] px-6 py-20 md:px-8"
        >
            <div className="mb-12 max-w-2xl">
                <span className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-cyan-300">
                    Inside CodeReview Studio
                </span>
                <h2 className="cr-display-h2 mt-3">
                    Crafted for learners,{" "}
                    <span className="cr-serif-italic text-amber-200">tuned for speed.</span>
                </h2>
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                {/* Card 1: Adaptive Beginner vs Senior Mode */}
                <div
                    onPointerMove={onSpotlightMove}
                    className="cr-panel cr-spotlight flex flex-col justify-between p-7 lg:col-span-6"
                >
                    <div>
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-300">
                                <Sparkles className="h-3.5 w-3.5" />
                                Dual Explanation Lens
                            </span>

                            <div className="inline-flex rounded-full border border-white/10 bg-black/40 p-1 text-xs">
                                <button
                                    type="button"
                                    onClick={() => setMode("beginner")}
                                    className={`rounded-full px-3 py-1 font-medium transition ${
                                        mode === "beginner"
                                            ? "bg-indigo-500/30 text-indigo-100"
                                            : "text-slate-400 hover:text-slate-200"
                                    }`}
                                >
                                    Beginner Mentor
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setMode("pro")}
                                    className={`rounded-full px-3 py-1 font-medium transition ${
                                        mode === "pro"
                                            ? "bg-cyan-500/30 text-cyan-100"
                                            : "text-slate-400 hover:text-slate-200"
                                    }`}
                                >
                                    Senior Audit
                                </button>
                            </div>
                        </div>

                        <h3 className="mt-4 text-xl font-semibold text-[#F6F5F0]">
                            Same bug, two clarity depths.
                        </h3>

                        <div className="mt-5 rounded-2xl border border-white/[0.08] bg-black/35 p-4">
                            {mode === "beginner" ? (
                                <div className="space-y-3 text-sm">
                                    <div className="font-mono text-[11px] text-indigo-300">
                                        [Guided Mode · Plain Intuition + Trace]
                                    </div>
                                    <p className="leading-relaxed text-slate-300">
                                        Your loop ran <code className="text-amber-200">i &lt;= nums.length</code> instead of{" "}
                                        <code className="text-emerald-300">i &lt; nums.length</code>. On the final pass, JavaScript reads past the end and gets{" "}
                                        <code className="text-rose-300">undefined</code>.
                                    </p>
                                    <div className="grid grid-cols-3 gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] p-2.5 font-mono text-[11px]">
                                        <span className="text-slate-400">Pass 1: i=0</span>
                                        <span className="text-slate-300">nums[0]=10</span>
                                        <span className="text-emerald-300 text-right">valid</span>
                                        <span className="text-slate-400">Pass 4: i=3</span>
                                        <span className="text-rose-300">nums[3]=undef</span>
                                        <span className="text-rose-300 text-right">NaN bug</span>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-3 text-sm">
                                    <div className="font-mono text-[11px] text-cyan-300">
                                        [Pro Audit · Bounds, Complexity & Safety]
                                    </div>
                                    <p className="leading-relaxed text-slate-300">
                                        Off-by-one invariant violation on upper loop guard plus uninitialized accumulator. Prefer deterministic{" "}
                                        <code className="text-cyan-200">Array.prototype.reduce</code> with numeric coercion guard.
                                    </p>
                                    <div className="flex flex-wrap gap-2 font-mono text-[11px]">
                                        <span className="rounded-md border border-cyan-400/25 bg-cyan-500/10 px-2.5 py-1 text-cyan-200">
                                            Time: O(n)
                                        </span>
                                        <span className="rounded-md border border-emerald-400/25 bg-emerald-500/10 px-2.5 py-1 text-emerald-200">
                                            Space: O(1)
                                        </span>
                                        <span className="rounded-md border border-amber-400/25 bg-amber-500/10 px-2.5 py-1 text-amber-200">
                                            Fix: empty-array safe
                                        </span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Card 2: Real Interactive Theme Customizer Preview */}
                <div
                    onPointerMove={onSpotlightMove}
                    className="cr-panel cr-spotlight flex flex-col justify-between p-7 lg:col-span-6"
                >
                    <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-200">
                                <Palette className="h-3.5 w-3.5" />
                                5 Studio Themes Built-In
                            </span>
                            <span className="font-mono text-[11px] text-slate-400">
                                {activeTheme.name}
                            </span>
                        </div>

                        <h3 className="mt-4 text-xl font-semibold text-[#F6F5F0]">
                            Your editor, your palette.
                        </h3>

                        {/* Live Preview Mini-IDE colored by REAL themes.js values */}
                        <div
                            className="mt-5 rounded-2xl border p-4 transition-colors duration-300"
                            style={{
                                backgroundColor: activeTheme.bg,
                                borderColor: activeTheme.border,
                                color: activeTheme.text,
                            }}
                        >
                            <div
                                className="flex items-center justify-between rounded-xl border px-3 py-2 text-[11px]"
                                style={{
                                    backgroundColor: activeTheme.surface,
                                    borderColor: activeTheme.border,
                                }}
                            >
                                <span className="font-semibold">CodeReview Studio</span>
                                <span
                                    className="rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold"
                                    style={{
                                        backgroundColor: `${activeTheme.accent}24`,
                                        color: activeTheme.accent,
                                    }}
                                >
                                    {activeTheme.mode.toUpperCase()}
                                </span>
                            </div>

                            <div className="mt-3 grid grid-cols-2 gap-2.5 font-mono text-[11px]">
                                <div
                                    className="rounded-xl border p-2.5"
                                    style={{
                                        backgroundColor: activeTheme.surfaceAlt,
                                        borderColor: activeTheme.border,
                                    }}
                                >
                                    <div style={{ color: activeTheme.muted }}>sumArray.js</div>
                                    <div className="mt-1">
                                        <span style={{ color: activeTheme.accent }}>let</span> sum = 0;
                                    </div>
                                </div>
                                <div
                                    className="rounded-xl border p-2.5"
                                    style={{
                                        backgroundColor: activeTheme.surface,
                                        borderColor: activeTheme.border,
                                    }}
                                >
                                    <div style={{ color: activeTheme.accent }}>Verified Output</div>
                                    <div className="mt-1 font-semibold">Result: 60 ✓</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Theme Picker Buttons */}
                    <div className="mt-5 flex flex-wrap gap-2">
                        {THEME_LIST.map((theme) => {
                            const selected = theme.id === themeId;
                            return (
                                <button
                                    key={theme.id}
                                    type="button"
                                    onClick={() => setThemeId(theme.id)}
                                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs transition ${
                                        selected
                                            ? "border-white/40 bg-white/[0.12] text-[#F6F5F0]"
                                            : "border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/25 hover:text-slate-200"
                                    }`}
                                >
                                    <span
                                        className="h-2.5 w-2.5 rounded-full"
                                        style={{ backgroundColor: theme.accent }}
                                    />
                                    <span>{theme.name}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Card 3: 8 Supported Languages */}
                <div
                    onPointerMove={onSpotlightMove}
                    className="cr-panel cr-spotlight p-7 lg:col-span-7"
                >
                    <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                            <Code2 className="h-3.5 w-3.5" />
                            8 Languages &amp; Starter Presets
                        </span>
                        <span className="font-mono text-[11px] text-slate-400">
                            {selectedLang.name}
                        </span>
                    </div>

                    <h3 className="mt-3 text-xl font-semibold text-[#F6F5F0]">
                        Built for college labs, DSA &amp; full-stack code.
                    </h3>

                    <div className="mt-5 grid grid-cols-4 gap-2.5 sm:grid-cols-8">
                        {SUPPORTED_LANG_CARDS.map((lang) => {
                            const active = lang.short === selectedLang.short;
                            return (
                                <button
                                    key={lang.short}
                                    type="button"
                                    onClick={() => setSelectedLang(lang)}
                                    onMouseEnter={() => setSelectedLang(lang)}
                                    className={`rounded-xl border py-3 font-mono text-xs font-semibold transition ${
                                        active
                                            ? "border-emerald-400/45 bg-emerald-500/15 text-emerald-200"
                                            : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25"
                                    }`}
                                >
                                    {lang.short}
                                </button>
                            );
                        })}
                    </div>

                    <div className="mt-4 flex items-center justify-between rounded-xl border border-white/[0.07] bg-black/35 px-4 py-3 text-xs">
                        <span className="font-medium text-slate-200">
                            {selectedLang.name}:{" "}
                            <span className="text-slate-400">{selectedLang.focus}</span>
                        </span>
                    </div>
                </div>

                {/* Card 4: Student XP Ranks & Assignment Export */}
                <div
                    onPointerMove={onSpotlightMove}
                    className="cr-panel cr-spotlight flex flex-col justify-between p-7 lg:col-span-5"
                >
                    <div>
                        <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-purple-300">
                            <Award className="h-3.5 w-3.5" />
                            XP Ranks &amp; Assignment Export
                        </span>
                        <h3 className="mt-3 text-xl font-semibold text-[#F6F5F0]">
                            Every review builds mastery.
                        </h3>

                        <div className="mt-5 space-y-2">
                            {STUDIO_XP_RANKS.map((rank) => (
                                <div
                                    key={rank.title}
                                    className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-black/30 px-3.5 py-2 text-xs"
                                >
                                    <div className="flex items-center gap-2.5">
                                        <span
                                            className="h-2.5 w-2.5 rounded-full"
                                            style={{ backgroundColor: rank.color }}
                                        />
                                        <span className="font-medium text-slate-100">
                                            {rank.title}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 font-mono text-[11px]">
                                        <span className="text-slate-500">{rank.minReviews}</span>
                                        <span
                                            className="rounded px-2 py-0.5 font-semibold"
                                            style={{
                                                backgroundColor: `${rank.color}20`,
                                                color: rank.color,
                                            }}
                                        >
                                            {rank.xp}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
                        <FileCheck2 className="h-3.5 w-3.5 text-emerald-300" />
                        <span>Includes persistent review history &amp; 1-click assignment export.</span>
                    </div>
                </div>
            </div>
        </section>
    );
}
