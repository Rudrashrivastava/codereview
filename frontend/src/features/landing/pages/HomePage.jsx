import { useCallback, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowDownRight, ArrowUpRight, ShieldCheck, Sparkles, Terminal } from "lucide-react";
import { useAuth } from "../../auth";
import HeroForensicsCard from "../components/HeroForensicsCard";
import LiveWorkbenchDemo from "../components/LiveWorkbenchDemo";
import ArchitecturePipeline from "../components/ArchitecturePipeline";
import StudioBentoShowcase from "../components/StudioBentoShowcase";
import ClosingBanner from "../components/ClosingBanner";
import "../landing.css";

function BrandMark() {
    return (
        <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-indigo-400/35 bg-indigo-500/15 font-mono text-[11px] font-bold text-indigo-200">
            &lt;/&gt;
        </span>
    );
}

export default function HomePage() {
    const { isAuthenticated, logout } = useAuth();

    useEffect(() => {
        const els = document.querySelectorAll(".cr-reveal");
        if (!els.length) return;

        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            els.forEach((el) => el.classList.add("is-visible"));
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        observer.unobserve(entry.target);
                    }
                }
            },
            { threshold: 0.12 }
        );

        els.forEach((el) => observer.observe(el));
        return () => observer.disconnect();
    }, []);

    const handleSpotlightMove = useCallback((e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
    }, []);

    function scrollToSandbox() {
        document.getElementById("sandbox")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    return (
        <div className="cr-home">
            {/* Blueprint Coordinate Grid + Soft Optical Wash */}
            <div
                aria-hidden="true"
                className="cr-blueprint-grid pointer-events-none fixed inset-0 z-0"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none fixed -top-40 left-1/2 z-0 h-[560px] w-[960px] -translate-x-1/2 rounded-full opacity-35 blur-[140px]"
                style={{
                    background:
                        "radial-gradient(circle, rgba(99,102,241,0.45), rgba(34,211,238,0.18) 55%, transparent 78%)",
                }}
            />

            {/* Floating Glass Pill Navbar */}
            <div className="cr-nav-wrap">
                <header className="cr-nav">
                    <Link to="/" className="flex items-center gap-2.5 text-sm font-semibold text-[#F6F5F0]">
                        <BrandMark />
                        <span className="tracking-tight">CodeReview</span>
                        <span className="hidden rounded-full border border-emerald-400/25 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-medium text-emerald-300 sm:inline-block">
                            Sandbox + AI
                        </span>
                    </Link>

                    <nav className="hidden items-center gap-7 text-xs font-medium text-slate-300/80 md:flex">
                        <a href="#sandbox" className="transition-colors hover:text-[#F6F5F0]">
                            Live Sandbox
                        </a>
                        <a href="#pipeline" className="transition-colors hover:text-[#F6F5F0]">
                            Pipeline
                        </a>
                        <a href="#studio-features" className="transition-colors hover:text-[#F6F5F0]">
                            Studio &amp; Themes
                        </a>
                        <Link to="/workspace" className="transition-colors hover:text-[#F6F5F0]">
                            Workspace
                        </Link>
                    </nav>

                    <div className="flex items-center gap-3">
                        {isAuthenticated ? (
                            <>
                                <button
                                    type="button"
                                    onClick={logout}
                                    className="text-xs font-medium text-slate-300 transition-colors hover:text-[#F6F5F0]"
                                >
                                    Logout
                                </button>
                                <Link
                                    to="/workspace"
                                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#F6F5F0] px-4 text-xs font-semibold text-[#06070B] transition hover:scale-[1.03]"
                                >
                                    <span>Open Studio</span>
                                    <ArrowUpRight className="h-3.5 w-3.5" />
                                </Link>
                            </>
                        ) : (
                            <>
                                <Link
                                    to="/login"
                                    className="text-xs font-medium text-slate-300 transition-colors hover:text-[#F6F5F0]"
                                >
                                    Sign in
                                </Link>
                                <Link
                                    to="/register"
                                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#F6F5F0] px-4 text-xs font-semibold text-[#06070B] transition hover:scale-[1.03]"
                                >
                                    <span>Start Free</span>
                                    <ArrowUpRight className="h-3.5 w-3.5" />
                                </Link>
                            </>
                        )}
                    </div>
                </header>
            </div>

            {/* HERO: Asymmetric Code Forensics Showcase */}
            <section className="relative z-10 mx-auto flex min-h-screen max-w-[1240px] items-center px-6 pt-28 pb-16 md:px-8">
                <div className="grid w-full items-center gap-12 lg:grid-cols-12">
                    {/* Left Copy & CTAs */}
                    <div className="lg:col-span-6">
                        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/12 px-3.5 py-1.5 font-mono text-[11px] font-medium text-indigo-200">
                            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                            <span>LIVE JS SANDBOX · GEMINI + MISTRAL REVIEW</span>
                        </div>

                        <h1 className="cr-display-h1 mt-6">
                            Stop guessing
                            <br />
                            why your code{" "}
                            <span className="cr-serif-italic bg-gradient-to-r from-indigo-300 via-cyan-200 to-amber-200 bg-clip-text text-transparent">
                                breaks.
                            </span>
                        </h1>

                        <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-300/80 sm:text-[17px]">
                            Paste buggy code in JS, Python, C++, Java, or SQL. Run JavaScript
                            safely inside an isolated browser Worker, trace loops variable by
                            variable, inspect clean line diffs, and export lab-ready reports.
                        </p>

                        <div className="mt-8 flex flex-wrap items-center gap-4">
                            <Link
                                to={isAuthenticated ? "/workspace" : "/register"}
                                className="cr-beam-cta inline-block"
                            >
                                <span className="cr-beam-cta-inner">
                                    <span>
                                        {isAuthenticated
                                            ? "Launch Studio Workspace"
                                            : "Start Reviewing Free"}
                                    </span>
                                    <ArrowUpRight className="h-4 w-4" />
                                </span>
                            </Link>

                            <button
                                type="button"
                                onClick={scrollToSandbox}
                                className="inline-flex h-11 items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 text-sm font-medium text-slate-200 transition hover:border-white/30 hover:bg-white/[0.08]"
                            >
                                <Terminal className="h-4 w-4 text-cyan-300" />
                                <span>Try Live Sandbox</span>
                                <ArrowDownRight className="h-4 w-4 text-slate-400" />
                            </button>
                        </div>

                        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/[0.08] pt-6 text-xs text-slate-400">
                            <span className="inline-flex items-center gap-1.5">
                                <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
                                Free for students &amp; devs
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <Sparkles className="h-3.5 w-3.5 text-indigo-300" />
                                Beginner + Pro depth modes
                            </span>
                            <span className="font-mono text-slate-400">
                                8 languages · 5 themes
                            </span>
                        </div>
                    </div>

                    {/* Right Interactive Bug X-Ray & Patch Diff Card */}
                    <div className="lg:col-span-6">
                        <HeroForensicsCard onOpenInSandbox={scrollToSandbox} />
                    </div>
                </div>
            </section>

            {/* Interactive Live JS Sandbox + Trace Demo */}
            <LiveWorkbenchDemo onSpotlightMove={handleSpotlightMove} />

            {/* 4-Stage Forensic Verification Pipeline */}
            <ArchitecturePipeline onSpotlightMove={handleSpotlightMove} />

            {/* Authentic Studio Bento (Dual Depth, Live 5-Theme Switcher, 8 Langs, XP Ranks) */}
            <StudioBentoShowcase onSpotlightMove={handleSpotlightMove} />

            {/* Specs Strip, Closing Banner & Footer */}
            <ClosingBanner
                isAuthenticated={isAuthenticated}
                onSpotlightMove={handleSpotlightMove}
            />
        </div>
    );
}
