import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { useAuth } from "../../auth";
import CrystalHeroCanvas from "../components/CrystalHeroCanvas";
import CitedReviewDemo from "../components/CitedReviewDemo";
import FeatureTilesGrid from "../components/FeatureTilesGrid";
import ResultsAndClose from "../components/ResultsAndClose";
import { HERO_QUESTIONS, SCRIPTED_DEMOS } from "../data/landingContent";
import "../landing.css";

function CrystalMark() {
    return (
        <svg width="20" height="22" viewBox="0 0 20 22" fill="none" aria-hidden="true">
            <polygon
                points="10,1 18,5.5 18,16.5 10,21 2,16.5 2,5.5"
                stroke="#FFC08A"
                strokeWidth="1.4"
                fill="rgba(255, 192, 138, 0.14)"
            />
            <line x1="10" y1="1" x2="10" y2="21" stroke="rgba(243,240,234,0.45)" strokeWidth="1" />
            <line x1="2" y1="5.5" x2="18" y2="16.5" stroke="rgba(243,240,234,0.2)" strokeWidth="0.9" />
        </svg>
    );
}

export default function HomePage() {
    const { isAuthenticated, logout } = useAuth();
    const heroRef = useRef(null);
    const headlineRef = useRef(null);

    const [webglReady, setWebglReady] = useState(true);
    const [grainUrl, setGrainUrl] = useState("");
    const [typedPrompt, setTypedPrompt] = useState("");
    const [questionIdx, setQuestionIdx] = useState(0);
    const [demoTrigger, setDemoTrigger] = useState(null);

    // 128px Film Grain Canvas Tile
    useEffect(() => {
        try {
            const tile = document.createElement("canvas");
            tile.width = 128;
            tile.height = 128;
            const ctx = tile.getContext("2d");
            if (!ctx) return;

            const img = ctx.createImageData(128, 128);
            const buf = img.data;
            for (let i = 0; i < buf.length; i += 4) {
                const v = Math.floor(Math.random() * 256);
                buf[i] = v;
                buf[i + 1] = v;
                buf[i + 2] = v;
                buf[i + 3] = 255;
            }
            ctx.putImageData(img, 0, 0);
            const t = setTimeout(() => setGrainUrl(tile.toDataURL("image/png")), 0);
            return () => clearTimeout(t);
        } catch {
            // Skip if canvas unavailable
        }
    }, []);

    // Typewriter Loop for Hero Ask Button
    useEffect(() => {
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (reducedMotion) {
            const t = setTimeout(() => setTypedPrompt(HERO_QUESTIONS[0]), 0);
            return () => clearTimeout(t);
        }

        let charIdx = 0;
        let qIdx = 0;
        let deleting = false;
        let timer = null;

        function step() {
            const currentText = HERO_QUESTIONS[qIdx];

            if (!deleting) {
                charIdx++;
                setTypedPrompt(currentText.slice(0, charIdx));
                if (charIdx >= currentText.length) {
                    deleting = true;
                    timer = setTimeout(step, 1700);
                    return;
                }
                timer = setTimeout(step, 46);
            } else {
                charIdx--;
                setTypedPrompt(currentText.slice(0, charIdx));
                if (charIdx <= 0) {
                    deleting = false;
                    qIdx = (qIdx + 1) % HERO_QUESTIONS.length;
                    setQuestionIdx(qIdx);
                    timer = setTimeout(step, 340);
                    return;
                }
                timer = setTimeout(step, 22);
            }
        }

        timer = setTimeout(step, 450);
        return () => clearTimeout(timer);
    }, []);

    // One-shot Section Blur-Sharpen Reveal
    useEffect(() => {
        const sections = document.querySelectorAll(".kaleid-reveal");
        if (!sections.length) return;

        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            sections.forEach((s) => s.classList.add("is-visible"));
            return;
        }

        const io = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        io.unobserve(entry.target);
                    }
                }
            },
            { threshold: 0.14 }
        );

        sections.forEach((s) => io.observe(s));
        return () => io.disconnect();
    }, []);

    const handlePointerMoveLit = useCallback((e) => {
        const el = e.currentTarget;
        const rect = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        el.style.setProperty("--my", `${e.clientY - rect.top}px`);
    }, []);

    function handleHeroAskClick() {
        const demoEl = document.getElementById("demo");
        demoEl?.scrollIntoView({ behavior: "smooth", block: "start" });
        const targetDemo = SCRIPTED_DEMOS[questionIdx] || SCRIPTED_DEMOS[0];
        setDemoTrigger({ demoId: targetDemo.id, nonce: Date.now() });
    }

    return (
        <div className="kaleid-landing">
            {/* 9% Film Grain Overlay */}
            {grainUrl && (
                <div
                    aria-hidden="true"
                    className="pointer-events-none fixed inset-0 z-40 opacity-[0.09] mix-blend-overlay"
                    style={{
                        backgroundImage: `url(${grainUrl})`,
                        backgroundRepeat: "repeat",
                        backgroundSize: "128px 128px",
                    }}
                />
            )}

            {/* Fixed 58px Glass Navbar */}
            <div className="kaleid-nav-wrap">
                <header className="kaleid-nav">
                    <Link to="/" className="flex items-center gap-2.5 text-sm font-semibold tracking-tight text-[#F3F0EA]">
                        <CrystalMark />
                        <span>CodeReview</span>
                    </Link>

                    <nav className="hidden items-center gap-7 text-xs font-medium text-[#F3F0EA]/72 md:flex">
                        <a href="#demo" className="transition-colors hover:text-[#F3F0EA]">
                            Product
                        </a>
                        <a href="#features" className="transition-colors hover:text-[#F3F0EA]">
                            Why it works
                        </a>
                        <a href="#results" className="transition-colors hover:text-[#F3F0EA]">
                            Results
                        </a>
                        <Link to="/workspace" className="transition-colors hover:text-[#F3F0EA]">
                            Studio
                        </Link>
                    </nav>

                    <div className="flex items-center gap-3">
                        {isAuthenticated ? (
                            <>
                                <button
                                    type="button"
                                    onClick={logout}
                                    className="text-xs font-medium text-[#F3F0EA]/75 transition-colors hover:text-[#F3F0EA]"
                                >
                                    Logout
                                </button>
                                <Link
                                    to="/workspace"
                                    className="inline-flex h-9 items-center rounded-full bg-[#F3F0EA] px-4 text-xs font-semibold text-[#060609] transition-transform duration-300 hover:scale-[1.04] hover:shadow-[0_0_24px_rgba(255,192,138,0.4)]"
                                >
                                    Open Studio
                                </Link>
                            </>
                        ) : (
                            <>
                                <Link
                                    to="/login"
                                    className="text-xs font-medium text-[#F3F0EA]/75 transition-colors hover:text-[#F3F0EA]"
                                >
                                    Sign in
                                </Link>
                                <Link
                                    to="/register"
                                    className="inline-flex h-9 items-center rounded-full bg-[#F3F0EA] px-4 text-xs font-semibold text-[#060609] transition-transform duration-300 hover:scale-[1.04] hover:shadow-[0_0_24px_rgba(255,192,138,0.4)]"
                                >
                                    Start free
                                </Link>
                            </>
                        )}
                    </div>
                </header>
            </div>

            {/* HERO SECTION */}
            <section
                ref={heroRef}
                className="relative flex min-h-screen flex-col justify-end overflow-hidden px-6 pt-28 pb-16 md:px-8 md:pb-24"
            >
                <CrystalHeroCanvas
                    heroRef={heroRef}
                    headlineRef={headlineRef}
                    onWebGLStatus={setWebglReady}
                />

                <div className="relative z-10 mx-auto w-full max-w-[1240px]">
                    {/* Real DOM Headline (transparent when WebGL renders glyphs, #F3F0EA fallback if no WebGL) */}
                    <h1
                        ref={headlineRef}
                        className="kaleid-hero-h1 select-none"
                        style={{ color: webglReady ? "transparent" : "#F3F0EA" }}
                    >
                        Ask everything
                        <br />
                        your code
                        <br />
                        hides.
                    </h1>

                    {/* Two-column Pitch + Rotating Beam Ask Button */}
                    <div className="mt-12 grid items-end gap-8 md:grid-cols-12">
                        <p className="text-[17px] leading-[1.6] text-[#F3F0EA]/62 md:col-span-6">
                            CodeReview reads your functions, traces loops and spots hidden bugs, then
                            answers in plain language with exact line sources attached. Nothing is
                            guessed, and every learner sees why the code works.
                        </p>

                        <div className="md:col-span-6">
                            <button
                                type="button"
                                onClick={handleHeroAskClick}
                                className="kaleid-ask-btn flex w-full items-center justify-between gap-4 px-5 text-left"
                            >
                                <span className="truncate font-mono text-sm text-[#F3F0EA]/90">
                                    {typedPrompt}
                                    <span className="ml-0.5 inline-block h-4 w-[2px] animate-pulse bg-[#FFC08A] align-middle" />
                                </span>

                                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F3F0EA] text-[#060609]">
                                    <ArrowUpRight className="h-4 w-4" />
                                </span>
                            </button>

                            <p className="mt-3 pl-2 text-xs text-[#F3F0EA]/48">
                                Free for learners and teams. No card needed.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Ambient Drifting Color Discs behind Demo & Features */}
            <div className="relative">
                <div
                    aria-hidden="true"
                    className="kaleid-disc-amber pointer-events-none absolute top-10 -left-40 h-[540px] w-[540px] rounded-full opacity-[0.28] blur-[120px]"
                    style={{ background: "#FFB06A" }}
                />
                <div
                    aria-hidden="true"
                    className="kaleid-disc-violet pointer-events-none absolute top-[45%] -right-40 h-[580px] w-[580px] rounded-full opacity-[0.3] blur-[130px]"
                    style={{ background: "linear-gradient(135deg, #4F7DFF, #7B5CFF)" }}
                />

                <CitedReviewDemo
                    externalTrigger={demoTrigger}
                    onPointerMoveLit={handlePointerMoveLit}
                />

                <FeatureTilesGrid onPointerMoveLit={handlePointerMoveLit} />
            </div>

            <ResultsAndClose isAuthenticated={isAuthenticated} />
        </div>
    );
}
