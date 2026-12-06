import { useState } from "react";

export default function TechImage({
    src,
    alt,
    className = "",
    eager = false,
    fallbackLabel = "Developer Workspace",
}) {
    const [hasError, setHasError] = useState(false);

    if (hasError) {
        return (
            <div
                role="img"
                aria-label={alt}
                className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0f172a] via-[#1e1b4b] to-[#3b0764] p-6 text-slate-200 ${className}`}
            >
                <div className="w-full max-w-[260px] space-y-1.5 rounded-xl border border-white/10 bg-black/40 p-4 font-mono text-[12px] text-purple-200 shadow-lg">
                    <div className="flex items-center gap-1.5 border-b border-white/10 pb-2">
                        <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                        <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                        <span className="ml-2 text-[11px] text-slate-400">{fallbackLabel}</span>
                    </div>
                    <p className="text-indigo-300">const buildFuture = async () =&gt; &#123;</p>
                    <p className="pl-3 text-purple-300">return await ai.review(&apos;code&apos;);</p>
                    <p className="text-indigo-300">&#125;;</p>
                </div>
            </div>
        );
    }

    return (
        <img
            src={src}
            alt={alt}
            loading={eager ? "eager" : "lazy"}
            onError={() => setHasError(true)}
            className={`object-cover ${className}`}
        />
    );
}
