import { useState } from "react";
import { Cpu, FileDiff, Layers, ShieldCheck } from "lucide-react";
import { PIPELINE_STAGES } from "../data/landingContent";

const STAGE_ICONS = [Cpu, Layers, ShieldCheck, FileDiff];

export default function ArchitecturePipeline({ onSpotlightMove }) {
    const [activeIdx, setActiveIdx] = useState(0);

    return (
        <section
            id="pipeline"
            className="cr-reveal relative z-10 mx-auto max-w-[1240px] px-6 py-20 md:px-8"
        >
            <div className="mb-12 max-w-2xl">
                <span className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-indigo-300">
                    Verification Architecture
                </span>
                <h2 className="cr-display-h2 mt-3">
                    Built like a debugger,{" "}
                    <span className="cr-serif-italic text-cyan-200">not a generic chatbox.</span>
                </h2>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {PIPELINE_STAGES.map((stage, idx) => {
                    const Icon = STAGE_ICONS[idx] || Cpu;
                    const active = activeIdx === idx;
                    return (
                        <button
                            key={stage.step}
                            type="button"
                            onClick={() => setActiveIdx(idx)}
                            onMouseEnter={() => setActiveIdx(idx)}
                            onPointerMove={onSpotlightMove}
                            className={`cr-panel cr-spotlight flex flex-col justify-between p-6 text-left transition duration-300 ${
                                active
                                    ? "border-indigo-400/45 shadow-[0_18px_40px_-20px_rgba(99,102,241,0.45)]"
                                    : "hover:border-white/20"
                            }`}
                        >
                            <div>
                                <div className="flex items-center justify-between">
                                    <span className="font-mono text-xs font-bold text-slate-500">
                                        {stage.step}
                                    </span>
                                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] text-indigo-200">
                                        {stage.badge}
                                    </span>
                                </div>

                                <div className="mt-5 flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-400/25 bg-indigo-500/12 text-indigo-300">
                                    <Icon className="h-5 w-5" />
                                </div>

                                <h3 className="mt-4 text-lg font-semibold tracking-tight text-[#F6F5F0]">
                                    {stage.title}
                                </h3>
                                <p className="mt-1 font-mono text-xs text-cyan-300/80">
                                    {stage.subtitle}
                                </p>
                                <p className="mt-3 text-sm leading-relaxed text-slate-400">
                                    {stage.detail}
                                </p>
                            </div>

                            <div className="mt-6 h-0.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                                <div
                                    className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-cyan-300 transition-all duration-500"
                                    style={{ width: active ? "100%" : "28%" }}
                                />
                            </div>
                        </button>
                    );
                })}
            </div>
        </section>
    );
}
