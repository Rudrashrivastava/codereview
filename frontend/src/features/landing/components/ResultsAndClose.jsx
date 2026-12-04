import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { RESULT_METRICS } from "../data/landingContent";

function MagneticPill({ to, variant = "primary", children }) {
    const ref = useRef(null);
    const [offset, setOffset] = useState({ x: 0, y: 0 });

    function handleMove(e) {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const el = ref.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const dx = e.clientX - (rect.left + rect.width / 2);
        const dy = e.clientY - (rect.top + rect.height / 2);
        setOffset({ x: dx * 0.22, y: dy * 0.28 });
    }

    function handleLeave() {
        setOffset({ x: 0, y: 0 });
    }

    return (
        <Link
            ref={ref}
            to={to}
            onPointerMove={handleMove}
            onPointerLeave={handleLeave}
            className={`kaleid-pill ${
                variant === "primary" ? "kaleid-pill-primary" : "kaleid-pill-secondary"
            }`}
            style={{
                transform:
                    offset.x !== 0 || offset.y !== 0
                        ? `translate3d(${offset.x}px, ${offset.y}px, 0) scale(1.04)`
                        : undefined,
            }}
        >
            {children}
        </Link>
    );
}

export default function ResultsAndClose({ isAuthenticated }) {
    const metricsRef = useRef(null);
    const hasCountedRef = useRef(false);

    const [values, setValues] = useState(() =>
        RESULT_METRICS.map((m) => (m.decimals ? (0).toFixed(m.decimals) : "0"))
    );

    useEffect(() => {
        const el = metricsRef.current;
        if (!el) return;

        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (reducedMotion) {
            hasCountedRef.current = true;
            const t = setTimeout(() => {
                setValues(
                    RESULT_METRICS.map((m) =>
                        m.decimals ? m.target.toFixed(m.decimals) : String(m.target)
                    )
                );
            }, 0);
            return () => clearTimeout(t);
        }

        const io = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting || hasCountedRef.current) return;
                hasCountedRef.current = true;
                io.disconnect();

                const duration = 1400;
                const start = performance.now();

                function tick(now) {
                    const progress = Math.min(1, (now - start) / duration);
                    // Expo-out easing
                    const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);

                    setValues(
                        RESULT_METRICS.map((m) => {
                            const val = m.target * eased;
                            return m.decimals ? val.toFixed(m.decimals) : String(Math.round(val));
                        })
                    );

                    if (progress < 1) {
                        requestAnimationFrame(tick);
                    }
                }

                requestAnimationFrame(tick);
            },
            { threshold: 0.3 }
        );

        io.observe(el);
        return () => io.disconnect();
    }, []);

    return (
        <>
            {/* Results Metrics */}
            <section
                id="results"
                ref={metricsRef}
                className="kaleid-reveal relative z-10 mx-auto max-w-[1240px] px-6 py-24 md:px-8"
            >
                <div className="grid gap-10 md:grid-cols-3">
                    {RESULT_METRICS.map((metric, idx) => (
                        <div key={metric.label} className="pt-2">
                            <div className="text-5xl font-semibold tracking-tight text-[#F3F0EA] sm:text-6xl">
                                {values[idx]}
                                <span className="text-[#FFC08A]">{metric.suffix}</span>
                            </div>
                            <div className="my-5 h-px w-full bg-[#F3F0EA]/11" />
                            <p className="text-[16px] leading-relaxed text-[#F3F0EA]/62">
                                {metric.label}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Closing Section */}
            <section className="kaleid-reveal relative z-10 overflow-hidden px-6 pt-28 pb-20 text-center md:px-8">
                {/* Wide Warm Glow Rising From Bottom Edge */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-44 left-1/2 h-[380px] w-[960px] -translate-x-1/2 rounded-full blur-[130px]"
                    style={{ background: "rgba(255, 192, 138, 0.24)" }}
                />

                <div className="relative mx-auto max-w-[1240px]">
                    <h2
                        className="font-semibold text-[#F3F0EA]"
                        style={{
                            fontSize: "clamp(48px, 9vw, 150px)",
                            lineHeight: 0.92,
                            letterSpacing: "-0.05em",
                        }}
                    >
                        Stop asking around.
                    </h2>

                    <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
                        <MagneticPill to={isAuthenticated ? "/workspace" : "/register"} variant="primary">
                            {isAuthenticated ? "Open CodeReview" : "Start free"}
                        </MagneticPill>
                        <MagneticPill to={isAuthenticated ? "/workspace" : "/login"} variant="secondary">
                            {isAuthenticated ? "Launch Studio" : "Sign in"}
                        </MagneticPill>
                    </div>

                    <footer className="mt-24 flex flex-col items-center justify-between gap-3 border-t border-[#F3F0EA]/11 pt-8 text-xs text-[#F3F0EA]/48 sm:flex-row">
                        <span>CodeReview · AI Code Verification &amp; Mentor</span>
                        <span>Illustrative benchmark figures &amp; scripted demo responses.</span>
                    </footer>
                </div>
            </section>
        </>
    );
}
