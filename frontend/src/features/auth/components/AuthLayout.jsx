import { Link } from "react-router-dom";
import { ArrowLeft, Brain, ShieldCheck, Terminal } from "lucide-react";

function CrystalLogo() {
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

export default function AuthLayout({ title, subtitle, children }) {
    return (
        <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#060609] px-4 py-10 text-[#F3F0EA]">
            {/* Ambient drifting-style glow discs */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-36 -left-24 h-[420px] w-[420px] rounded-full opacity-25 blur-[130px]"
                style={{ background: "#FFB06A" }}
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-24 -bottom-36 h-[460px] w-[460px] rounded-full opacity-25 blur-[140px]"
                style={{ background: "linear-gradient(135deg, #4F7DFF, #7B5CFF)" }}
            />

            {/* Top Back Link */}
            <div className="absolute top-5 left-5 z-20 sm:top-7 sm:left-8">
                <Link
                    to="/"
                    className="inline-flex items-center gap-2 rounded-full border border-[#F3F0EA]/14 bg-[#15151C]/60 px-4 py-2 text-xs font-medium text-[#F3F0EA]/80 backdrop-blur-xl transition hover:border-[#FFC08A]/45 hover:text-[#F3F0EA]"
                >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Home</span>
                </Link>
            </div>

            <div
                className="relative z-10 grid w-full max-w-[920px] overflow-hidden rounded-[28px] border border-[#F3F0EA]/12 shadow-2xl shadow-black/70 backdrop-blur-2xl md:grid-cols-12"
                style={{
                    background: "color-mix(in oklab, #15151C 58%, transparent)",
                    boxShadow:
                        "inset 0 1px 0 rgba(243, 240, 234, 0.14), 0 28px 90px rgba(0, 0, 0, 0.72)",
                }}
            >
                {/* Left Editorial Info Panel */}
                <div className="hidden flex-col justify-between border-r border-[#F3F0EA]/10 bg-[#0B0B10]/65 p-9 md:col-span-5 md:flex">
                    <div>
                        <Link
                            to="/"
                            className="inline-flex items-center gap-2.5 text-base font-semibold tracking-tight text-[#F3F0EA] transition-opacity hover:opacity-85"
                        >
                            <CrystalLogo />
                            <span>CodeReview</span>
                        </Link>

                        <h2 className="mt-10 text-3xl leading-[1.02] font-semibold tracking-[-0.035em] text-[#F3F0EA]">
                            Debug faster.
                            <br />
                            <span className="text-[#FFC08A]">Learn the why.</span>
                        </h2>
                        <p className="mt-4 text-sm leading-relaxed text-[#F3F0EA]/60">
                            Execute JavaScript live in your browser, trace step-by-step dry runs, and
                            save every review to your personal workspace.
                        </p>
                    </div>

                    <div className="space-y-4 border-t border-[#F3F0EA]/10 pt-6 text-xs text-[#F3F0EA]/70">
                        <div className="flex items-center gap-3">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#FFC08A]/30 bg-[#FFC08A]/10 text-[#FFC08A]">
                                <Terminal className="h-3.5 w-3.5" />
                            </span>
                            <span>Sandboxed live JS execution &amp; terminal traces</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#FFC08A]/30 bg-[#FFC08A]/10 text-[#FFC08A]">
                                <Brain className="h-3.5 w-3.5" />
                            </span>
                            <span>Teacher-style dry runs &amp; Big-O complexity</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-emerald-400/30 bg-emerald-400/10 text-emerald-300">
                                <ShieldCheck className="h-3.5 w-3.5" />
                            </span>
                            <span>OTP verification, OAuth &amp; isolated sessions</span>
                        </div>
                    </div>
                </div>

                {/* Right Form Panel */}
                <div className="p-7 sm:p-10 md:col-span-7">
                    <div className="mb-6 flex items-center gap-2.5 md:hidden">
                        <CrystalLogo />
                        <span className="text-base font-semibold tracking-tight text-[#F3F0EA]">
                            CodeReview
                        </span>
                    </div>

                    <h1 className="text-2xl font-semibold tracking-[-0.03em] text-[#F3F0EA] sm:text-[28px]">
                        {title}
                    </h1>
                    {subtitle && (
                        <p className="mt-1.5 text-sm text-[#F3F0EA]/60">{subtitle}</p>
                    )}

                    <div className="mt-6">{children}</div>
                </div>
            </div>
        </div>
    );
}
