import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { PRODUCT_METRICS } from "../data/landingContent";

export default function ClosingBanner({ isAuthenticated, onSpotlightMove }) {
    const primaryHref = isAuthenticated ? "/workspace" : "/register";
    const primaryLabel = isAuthenticated ? "Open Studio Workspace" : "Create Free Account";

    return (
        <>
            {/* Concrete Specs Band */}
            <section className="cr-reveal relative z-10 mx-auto max-w-[1240px] px-6 py-16 md:px-8">
                <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                    {PRODUCT_METRICS.map((metric) => (
                        <div
                            key={metric.label}
                            onPointerMove={onSpotlightMove}
                            className="cr-panel cr-spotlight p-6"
                        >
                            <div className="font-mono text-3xl font-bold tracking-tight text-[#F6F5F0] sm:text-4xl">
                                {metric.value}
                            </div>
                            <div className="mt-2 text-sm font-semibold text-indigo-200">
                                {metric.label}
                            </div>
                            <p className="mt-1 text-xs leading-relaxed text-slate-400">
                                {metric.sub}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Closing CTA */}
            <section className="cr-reveal relative z-10 mx-auto max-w-[1240px] px-6 py-20 md:px-8">
                <div
                    onPointerMove={onSpotlightMove}
                    className="cr-panel cr-spotlight relative overflow-hidden px-6 py-16 text-center sm:px-12 md:py-24"
                >
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute top-0 left-1/2 h-56 w-[540px] -translate-x-1/2 rounded-full opacity-35 blur-3xl"
                        style={{
                            background:
                                "radial-gradient(circle, rgba(129,140,248,0.6), rgba(34,211,238,0.25) 55%, transparent 80%)",
                        }}
                    />

                    <div className="relative z-10 mx-auto max-w-2xl">
                        <span className="font-mono text-xs uppercase tracking-[0.2em] text-cyan-300">
                            Ready when you are
                        </span>
                        <h2 className="cr-display-h2 mt-4">
                            Understand every bug.{" "}
                            <span className="cr-serif-italic text-amber-200">
                                Ship cleaner code.
                            </span>
                        </h2>
                        <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-slate-300/80 sm:text-base">
                            Paste code, run it in your browser sandbox, inspect line-by-line diffs,
                            and level up your engineering intuition in one workspace.
                        </p>

                        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
                            <Link to={primaryHref} className="cr-beam-cta inline-block">
                                <span className="cr-beam-cta-inner">
                                    <span>{primaryLabel}</span>
                                    <ArrowUpRight className="h-4 w-4" />
                                </span>
                            </Link>

                            {!isAuthenticated && (
                                <Link
                                    to="/login"
                                    className="inline-flex h-11 items-center rounded-full border border-white/15 bg-white/[0.04] px-6 text-sm font-medium text-slate-200 transition hover:border-white/30 hover:bg-white/[0.08]"
                                >
                                    Sign in with Google or GitHub
                                </Link>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="relative z-10 border-t border-white/[0.07] px-6 py-8 md:px-8">
                <div className="mx-auto flex max-w-[1240px] flex-col items-start justify-between gap-4 text-xs text-slate-400 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-2.5 text-slate-200">
                        <span className="font-mono font-semibold text-indigo-300">&lt;/&gt;</span>
                        <span className="font-semibold tracking-tight">CodeReview</span>
                        <span className="text-slate-500">· Live Sandbox &amp; AI Mentor</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-5">
                        <a href="#sandbox" className="transition hover:text-slate-200">
                            Sandbox
                        </a>
                        <a href="#pipeline" className="transition hover:text-slate-200">
                            Pipeline
                        </a>
                        <a href="#studio-features" className="transition hover:text-slate-200">
                            Studio Features
                        </a>
                        <Link to="/workspace" className="transition hover:text-slate-200">
                            Workspace
                        </Link>
                    </div>
                </div>
            </footer>
        </>
    );
}
