import { useEffect, useState } from "react";
import {
    MULTILINGUAL_SAMPLES,
    ORBIT_APPS,
    PERMISSION_PROFILES,
} from "../data/landingContent";

export default function FeatureTilesGrid({ onPointerMoveLit }) {
    const [role, setRole] = useState("student");
    const [bars, setBars] = useState(() =>
        Array.from({ length: 26 }, (_, i) => 28 + ((i * 19) % 52))
    );
    const [langIdx, setLangIdx] = useState(0);
    const [langFading, setLangFading] = useState(false);

    const activeProfile =
        PERMISSION_PROFILES.find((p) => p.id === role) || PERMISSION_PROFILES[0];

    // Live latency bars update every 1.1s
    useEffect(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const interval = setInterval(() => {
            setBars((prev) => [...prev.slice(1), 24 + Math.floor(Math.random() * 62)]);
        }, 1100);
        return () => clearInterval(interval);
    }, []);

    // Language rotation every 3.2s
    useEffect(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const interval = setInterval(() => {
            setLangFading(true);
            setTimeout(() => {
                setLangIdx((prev) => (prev + 1) % MULTILINGUAL_SAMPLES.length);
                setLangFading(false);
            }, 260);
        }, 3200);
        return () => clearInterval(interval);
    }, []);

    const activeLangSample = MULTILINGUAL_SAMPLES[langIdx];

    return (
        <section
            id="features"
            className="kaleid-reveal relative z-10 mx-auto max-w-[1240px] px-6 py-24 md:px-8"
        >
            <div className="mb-14 max-w-2xl">
                <h2 className="kaleid-heading">Four reasons it gets used.</h2>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-6">
                {/* Tile 1: Permissions (:has() 3-way switch) */}
                <div
                    data-lit="true"
                    onPointerMove={onPointerMoveLit}
                    className="kaleid-glass kaleid-lit p-7 md:col-span-3"
                >
                    <h3 className="text-xl font-semibold tracking-tight text-[#F3F0EA]">
                        It only knows what you may know.
                    </h3>

                    <div className="kaleid-role-switch mt-6">
                        <div className="kaleid-role-thumb" />
                        {PERMISSION_PROFILES.map((prof) => {
                            const checked = role === prof.id;
                            return (
                                <label
                                    key={prof.id}
                                    className="relative z-10 cursor-pointer py-2 text-center text-xs font-medium transition-colors"
                                    style={{ color: checked ? "#060609" : "rgba(243,240,234,0.68)" }}
                                >
                                    <input
                                        type="radio"
                                        name="kaleid-role"
                                        value={prof.id}
                                        checked={checked}
                                        onChange={() => setRole(prof.id)}
                                        className="sr-only"
                                    />
                                    <span>{prof.label}</span>
                                </label>
                            );
                        })}
                    </div>

                    <div className="mt-6 space-y-3">
                        {activeProfile.sentences.map((s, idx) => (
                            <p
                                key={idx}
                                className="rounded-xl border border-[#F3F0EA]/10 bg-[#060609]/45 px-3.5 py-2.5 text-sm transition-all duration-400"
                                style={{
                                    filter: s.allowed ? "blur(0px)" : "blur(5px)",
                                    opacity: s.allowed ? 1 : 0.45,
                                    userSelect: s.allowed ? "auto" : "none",
                                }}
                            >
                                {s.text}
                            </p>
                        ))}
                    </div>

                    <p className="mt-4 text-xs text-[#FFC08A]/85">{activeProfile.note}</p>
                </div>

                {/* Tile 2: Elliptical Offset-Path Orbits */}
                <div
                    data-lit="true"
                    onPointerMove={onPointerMoveLit}
                    className="kaleid-glass kaleid-lit flex flex-col justify-between p-7 md:col-span-3"
                >
                    <h3 className="text-xl font-semibold tracking-tight text-[#F3F0EA]">
                        Reads where the work already lives.
                    </h3>

                    <div className="relative mx-auto my-6 h-[160px] w-[320px] max-w-full overflow-hidden">
                        {/* Subtle Orbit Guides */}
                        <svg
                            viewBox="0 0 320 160"
                            className="pointer-events-none absolute inset-0 h-full w-full"
                            aria-hidden="true"
                        >
                            <ellipse
                                cx="160"
                                cy="78"
                                rx="138"
                                ry="56"
                                fill="none"
                                stroke="rgba(243,240,234,0.09)"
                                strokeDasharray="3 4"
                            />
                            <ellipse
                                cx="160"
                                cy="78"
                                rx="90"
                                ry="38"
                                fill="none"
                                stroke="rgba(255,192,138,0.16)"
                            />
                        </svg>

                        {/* Center Crystal Mark */}
                        <div className="absolute top-1/2 left-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-2xl border border-[#FFC08A]/40 bg-[#FFC08A]/10 shadow-[0_0_28px_rgba(255,192,138,0.25)]">
                            <svg width="20" height="24" viewBox="0 0 20 24" fill="none" aria-hidden="true">
                                <polygon
                                    points="10,1 18,6 18,18 10,23 2,18 2,6"
                                    stroke="#FFC08A"
                                    strokeWidth="1.4"
                                    fill="rgba(255,192,138,0.14)"
                                />
                                <line x1="10" y1="1" x2="10" y2="23" stroke="rgba(243,240,234,0.35)" strokeWidth="1" />
                            </svg>
                        </div>

                        {/* 7 Orbiting App/Language Tiles */}
                        {ORBIT_APPS.map((app) => (
                            <div
                                key={app.label}
                                className={`absolute top-0 left-0 flex h-8 w-11 items-center justify-center rounded-lg border border-[#F3F0EA]/18 bg-[#15151C]/90 font-mono text-[10px] font-semibold text-[#F3F0EA] shadow-md ${
                                    app.orbit === "outer" ? "kaleid-orbit-outer" : "kaleid-orbit-inner"
                                }`}
                                style={{ animationDelay: app.delay }}
                            >
                                {app.label}
                            </div>
                        ))}
                    </div>

                    <p className="text-sm text-[#F3F0EA]/62">
                        Upload files or paste snippets in 8+ languages with syntax-aware error tracing.
                    </p>
                </div>

                {/* Tile 3: Fast Enough to Interrupt (26 live bars) */}
                <div
                    data-lit="true"
                    onPointerMove={onPointerMoveLit}
                    className="kaleid-glass kaleid-lit flex flex-col justify-between p-7 md:col-span-2"
                >
                    <div>
                        <h3 className="text-xl font-semibold tracking-tight text-[#F3F0EA]">
                            Fast enough to interrupt.
                        </h3>
                        <div className="mt-4 text-3xl font-semibold tracking-tight text-[#FFC08A]">
                            1.8 s median
                        </div>
                    </div>

                    <div className="my-6 flex h-24 items-end gap-1" aria-hidden="true">
                        {bars.map((heightPct, idx) => (
                            <div
                                key={idx}
                                className="flex-1 rounded-t-sm transition-all duration-500"
                                style={{
                                    height: `${heightPct}%`,
                                    backgroundColor:
                                        idx === bars.length - 1
                                            ? "#FFC08A"
                                            : "rgba(243, 240, 234, 0.22)",
                                }}
                            />
                        ))}
                    </div>

                    <p className="text-xs text-[#F3F0EA]/62">
                        Gemini primary + Mistral fast backup keeps reviews flowing.
                    </p>
                </div>

                {/* Tile 4: Answers in the Language of the Question */}
                <div
                    data-lit="true"
                    onPointerMove={onPointerMoveLit}
                    className="kaleid-glass kaleid-lit flex flex-col justify-between p-7 md:col-span-4"
                >
                    <div className="flex items-center justify-between gap-2">
                        <h3 className="text-xl font-semibold tracking-tight text-[#F3F0EA]">
                            Answers in the language of the question.
                        </h3>
                        <span className="rounded-full border border-[#FFC08A]/35 bg-[#FFC08A]/10 px-3 py-1 font-mono text-xs text-[#FFC08A]">
                            {activeLangSample.lang}
                        </span>
                    </div>

                    <div
                        className="my-6 space-y-3 transition-all duration-300"
                        style={{
                            opacity: langFading ? 0 : 1,
                            filter: langFading ? "blur(6px)" : "blur(0px)",
                        }}
                    >
                        <div className="rounded-2xl border border-[#F3F0EA]/12 bg-[#060609]/55 px-4 py-3 text-sm text-[#F3F0EA]">
                            {activeLangSample.question}
                        </div>
                        <div className="rounded-2xl border border-[#FFC08A]/25 bg-[#FFC08A]/8 px-4 py-3 text-sm text-[#F3F0EA]/85">
                            {activeLangSample.answer}
                        </div>
                    </div>

                    <p className="text-sm text-[#F3F0EA]/62">
                        English, Français, Deutsch, and 日本語 explanations with consistent logic clarity.
                    </p>
                </div>
            </div>
        </section>
    );
}
