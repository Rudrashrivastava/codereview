import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { useCallback, useState } from "react";
import { ToastContext } from "./useToast";

const STYLES = {
    success: {
        Icon: CheckCircle2,
        iconColor: "text-emerald-600 dark:text-emerald-400",
        border: "border-emerald-300 dark:border-emerald-500/40",
    },
    error: {
        Icon: AlertCircle,
        iconColor: "text-rose-600 dark:text-rose-400",
        border: "border-rose-300 dark:border-rose-500/40",
    },
    info: {
        Icon: Info,
        iconColor: "text-indigo-600 dark:text-purple-400",
        border: "border-indigo-200 dark:border-purple-500/40",
    },
};

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);

    const dismissToast = useCallback((id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    const showToast = useCallback(
        ({ title, message, type = "success", duration = 3500 }) => {
            const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
            setToasts((prev) => [...prev, { id, title, message, type }]);

            if (duration > 0) {
                setTimeout(() => dismissToast(id), duration);
            }
        },
        [dismissToast]
    );

    return (
        <ToastContext.Provider value={{ showToast, dismissToast }}>
            {children}

            <div
                aria-live="polite"
                className="pointer-events-none fixed right-5 bottom-5 z-[110] flex w-[calc(100vw-2.5rem)] max-w-sm flex-col gap-3"
            >
                <AnimatePresence>
                    {toasts.map(({ id, title, message, type }) => {
                        const { Icon, iconColor, border } = STYLES[type] || STYLES.info;
                        return (
                            <motion.div
                                key={id}
                                layout
                                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, x: 36, scale: 0.95 }}
                                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                                className={`pointer-events-auto glass-panel flex items-start gap-3 rounded-2xl border p-4 ${border}`}
                            >
                                <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${iconColor}`} />
                                <div className="min-w-0 flex-1">
                                    {title && (
                                        <p className="text-[14px] font-semibold text-slate-900 dark:text-white">
                                            {title}
                                        </p>
                                    )}
                                    {message && (
                                        <p className="mt-0.5 text-[13px] text-slate-600 dark:text-slate-300">
                                            {message}
                                        </p>
                                    )}
                                </div>
                                <button
                                    type="button"
                                    onClick={() => dismissToast(id)}
                                    aria-label="Dismiss notification"
                                    className="cursor-pointer rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </motion.div>
                        );
                    })}
                </AnimatePresence>
            </div>
        </ToastContext.Provider>
    );
}
