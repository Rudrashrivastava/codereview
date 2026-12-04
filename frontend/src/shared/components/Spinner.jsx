export default function Spinner({ size = "md", label }) {
    const sizes = {
        sm: "h-4 w-4 border-2",
        md: "h-6 w-6 border-2",
        lg: "h-10 w-10 border-[3px]",
    };

    return (
        <div className="inline-flex items-center gap-2.5">
            <span
                className={`${sizes[size] || sizes.md} animate-spin rounded-full border-indigo-500/30 border-t-indigo-400`}
                aria-hidden="true"
            />
            {label && <span className="text-sm text-slate-300">{label}</span>}
        </div>
    );
}
