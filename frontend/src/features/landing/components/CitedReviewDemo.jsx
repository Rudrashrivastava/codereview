import { useCallback, useEffect, useRef, useState } from "react";
import { SCRIPTED_DEMOS } from "../data/landingContent";

export default function CitedReviewDemo({ externalTrigger, onPointerMoveLit }) {
    const sectionRef = useRef(null);
    const runIdRef = useRef(0);
    const hasAutoStartedRef = useRef(false);

    const [selectedId, setSelectedId] = useState(SCRIPTED_DEMOS[0].id);
    const [phase, setPhase] = useState("idle"); // "idle" | "reading" | "streaming" | "done"
    const [visibleCount, setVisibleCount] = useState(0);
    const [reachedCitations, setReachedCitations] = useState([]);
    const [activeCite, setActiveCite] = useState(null);

    const activeDemo = SCRIPTED_DEMOS.find((d) => d.id === selectedId) || SCRIPTED_DEMOS[0];

    // Flatten segments into individual word tokens & citation markers
    const tokens = [];
    for (const seg of activeDemo.segments) {
        if (seg.cite) {
            tokens.push({ type: "cite", cite: seg.cite });
        } else if (seg.text) {
            const parts = seg.text.split(/(\s+)/);
            for (const part of parts) {
                if (part) {
                    tokens.push({ type: part.trim() ? "word" : "space", value: part });
                }
            }
        }
    }

    const playDemo = useCallback((demoId) => {
        const demo = SCRIPTED_DEMOS.find((d) => d.id === demoId) || SCRIPTED_DEMOS[0];
        const runId = ++runIdRef.current;

        setSelectedId(demo.id);
        setActiveCite(null);

        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        // Build tokens for target demo
        const demoTokens = [];
        for (const seg of demo.segments) {
            if (seg.cite) demoTokens.push({ type: "cite", cite: seg.cite });
            else if (seg.text) {
                for (const p of seg.text.split(/(\s+)/)) {
                    if (p) demoTokens.push({ type: p.trim() ? "word" : "space", value: p });
                }
            }
        }

        if (reducedMotion) {
            setPhase("done");
            setVisibleCount(demoTokens.length);
            setReachedCitations(demo.sources.map((s) => s.id));
            return;
        }

        setPhase("reading");
        setVisibleCount(0);
        setReachedCitations([]);

        const readingDelay = 700 + demo.sources.length * 140;

        setTimeout(() => {
            if (runIdRef.current !== runId) return;
            setPhase("streaming");

            let idx = 0;
            function step() {
                if (runIdRef.current !== runId) return;
                idx++;
                const tok = demoTokens[idx - 1];
                setVisibleCount(idx);

                if (tok?.type === "cite") {
                    setReachedCitations((prev) =>
                        prev.includes(tok.cite) ? prev : [...prev, tok.cite]
                    );
                    setActiveCite(tok.cite);
                }

                if (idx >= demoTokens.length) {
                    setPhase("done");
                    setTimeout(() => {
                        if (runIdRef.current === runId) setActiveCite(null);
                    }, 900);
                    return;
                }

                const delay = tok?.type === "space" ? 8 : 35 + Math.floor(Math.random() * 30);
                setTimeout(step, delay);
            }

            step();
        }, readingDelay);
    }, []);

    // Trigger demo when user clicks Hero Ask button
    useEffect(() => {
        if (!externalTrigger) return;
        hasAutoStartedRef.current = true;
        const t = setTimeout(() => playDemo(externalTrigger.demoId), 0);
        return () => clearTimeout(t);
    }, [externalTrigger, playDemo]);

    // Auto-start first demo once when 35% visible
    useEffect(() => {
        const el = sectionRef.current;
        if (!el) return;

        const io = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting && !hasAutoStartedRef.current) {
                    hasAutoStartedRef.current = true;
                    playDemo(SCRIPTED_DEMOS[0].id);
                    io.disconnect();
                }
            },
            { threshold: 0.35 }
        );
        io.observe(el);
        return () => io.disconnect();
    }, [playDemo]);

    const statusMessage =
        phase === "reading"
            ? `Reading ${activeDemo.sources.length} sources`
            : phase === "streaming"
            ? `Streaming explanation from ${activeDemo.sources.length} sources...`
            : phase === "done"
            ? `Answered in ${activeDemo.summaryTime} from ${activeDemo.sources.length} sources.`
            : "Select a question to inspect live citations.";

    return (
        <section
            id="demo"
            ref={sectionRef}
            className="kaleid-reveal relative z-10 mx-auto max-w-[1240px] px-6 py-28 md:px-8"
        >
            <div className="grid items-start gap-12 lg:grid-cols-12">
                {/* Left Column */}
                <div className="lg:col-span-5">
                    <h2 className="kaleid-heading">It shows its work.</h2>
                    <p className="mt-5 max-w-md text-[17px] leading-relaxed text-[#F3F0EA]/62">
                        Every explanation links straight back to the exact line, loop condition, and
                        dry-run step that triggered it.
                    </p>

                    <div className="mt-8 space-y-3">
                        {SCRIPTED_DEMOS.map((demo) => {
                            const selected = demo.id === selectedId;
                            return (
                                <button
                                    key={demo.id}
                                    type="button"
                                    onClick={() => playDemo(demo.id)}
                                    className="flex w-full items-center justify-between rounded-2xl border px-5 py-4 text-left text-[15px] font-medium transition duration-300"
                                    style={{
                                        borderColor: selected
                                            ? "rgba(255, 192, 138, 0.5)"
                                            : "rgba(243, 240, 234, 0.11)",
                                        background: selected
                                            ? "rgba(255, 192, 138, 0.08)"
                                            : "rgba(21, 21, 28, 0.42)",
                                        color: selected ? "#F3F0EA" : "rgba(243, 240, 234, 0.72)",
                                    }}
                                >
                                    <span>{demo.label}</span>
                                    <span
                                        className="text-xs font-mono"
                                        style={{ color: selected ? "#FFC08A" : "rgba(243,240,234,0.4)" }}
                                    >
                                        {demo.sources.length} sources
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Right Column: Two-column Glass Chat Panel */}
                <div
                    data-lit="true"
                    onPointerMove={onPointerMoveLit}
                    className="kaleid-glass kaleid-lit p-6 sm:p-8 lg:col-span-7"
                >
                    <div className="grid gap-6 md:grid-cols-12">
                        {/* Left sub-col: Question Bubble + Streaming Answer */}
                        <div className="flex flex-col justify-between md:col-span-7">
                            <div>
                                {/* Question Bubble */}
                                <div className="inline-block rounded-2xl rounded-tr-sm border border-[#F3F0EA]/15 bg-[#F3F0EA]/8 px-4 py-3 text-[15px] text-[#F3F0EA]">
                                    {activeDemo.question}
                                </div>

                                {/* Live Status Region (not streaming text) */}
                                <div
                                    role="status"
                                    aria-live="polite"
                                    className="mt-5 text-xs font-medium tracking-wide"
                                >
                                    {phase === "reading" || phase === "streaming" ? (
                                        <span className="kaleid-shimmer">{statusMessage}</span>
                                    ) : (
                                        <span className="text-[#F3F0EA]/55">{statusMessage}</span>
                                    )}
                                </div>

                                {/* Streaming Answer */}
                                <p className="mt-4 text-[16px] leading-[1.68] text-[#F3F0EA]/90">
                                    {tokens.slice(0, visibleCount).map((tok, idx) => {
                                        if (tok.type === "space") {
                                            return <span key={idx}>{tok.value}</span>;
                                        }
                                        if (tok.type === "cite") {
                                            const src = activeDemo.sources.find((s) => s.id === tok.cite);
                                            const isLit = activeCite === tok.cite;
                                            return (
                                                <button
                                                    key={idx}
                                                    type="button"
                                                    aria-label={`Source ${tok.cite}: ${src?.title || "Citation"}`}
                                                    onMouseEnter={() => setActiveCite(tok.cite)}
                                                    onMouseLeave={() => setActiveCite(null)}
                                                    onFocus={() => setActiveCite(tok.cite)}
                                                    onBlur={() => setActiveCite(null)}
                                                    className="kaleid-cite-chip mx-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full border px-1.5 align-baseline font-mono text-[11px] font-semibold transition"
                                                    style={{
                                                        borderColor: isLit
                                                            ? "#FFC08A"
                                                            : "rgba(255, 192, 138, 0.45)",
                                                        backgroundColor: isLit
                                                            ? "#FFC08A"
                                                            : "rgba(255, 192, 138, 0.14)",
                                                        color: isLit ? "#060609" : "#FFC08A",
                                                    }}
                                                >
                                                    {tok.cite}
                                                </button>
                                            );
                                        }
                                        return (
                                            <span key={idx} className="kaleid-word">
                                                {tok.value}
                                            </span>
                                        );
                                    })}
                                </p>
                            </div>
                        </div>

                        {/* Right sub-col: Source Cards */}
                        <div className="space-y-3 md:col-span-5">
                            <div className="text-[11px] font-medium tracking-wider text-[#F3F0EA]/45 uppercase">
                                Cited Sources
                            </div>

                            {activeDemo.sources.map((src, idx) => {
                                const citedYet = reachedCitations.includes(src.id);
                                const isHighlighted = activeCite === src.id;
                                const slidePx = isHighlighted ? 8 : 0;

                                return (
                                    <div
                                        key={`${activeDemo.id}-${src.id}`}
                                        tabIndex={0}
                                        onMouseEnter={() => setActiveCite(src.id)}
                                        onMouseLeave={() => setActiveCite(null)}
                                        onFocus={() => setActiveCite(src.id)}
                                        onBlur={() => setActiveCite(null)}
                                        className="kaleid-source-card cursor-pointer rounded-2xl border p-3.5 outline-none transition-all duration-300"
                                        style={{
                                            animationDelay: `${idx * 140}ms`,
                                            transform: `translateX(${slidePx}px)`,
                                            borderColor: isHighlighted
                                                ? "rgba(255, 192, 138, 0.85)"
                                                : citedYet
                                                ? "rgba(255, 192, 138, 0.35)"
                                                : "rgba(243, 240, 234, 0.11)",
                                            background: isHighlighted
                                                ? "rgba(255, 192, 138, 0.12)"
                                                : "rgba(6, 6, 9, 0.52)",
                                            boxShadow: isHighlighted
                                                ? "0 0 24px rgba(255, 192, 138, 0.18)"
                                                : "none",
                                        }}
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="font-mono text-[11px] font-semibold text-[#FFC08A]">
                                                [{src.id}] {src.tag}
                                            </span>
                                            <span className="text-[10px] text-[#F3F0EA]/45">{src.title}</span>
                                        </div>
                                        <p className="mt-2 font-mono text-[11.5px] leading-relaxed text-[#F3F0EA]/80">
                                            <span className={citedYet || isHighlighted ? "kaleid-quote-active" : ""}>
                                                {src.quote}
                                            </span>
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
