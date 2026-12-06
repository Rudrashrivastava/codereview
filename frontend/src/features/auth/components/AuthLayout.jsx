import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import PublicNavbar from "../../../shared/components/PublicNavbar";
import TechImage from "../../../shared/components/TechImage";

export default function AuthLayout({
    title,
    subtitle,
    activeTab = null, // 'login' | 'register' | null
    backTo = "/",
    backLabel = "Back to Home",
    children,
}) {
    const navigate = useNavigate();

    return (
        <div className="rf-shell bg-platform flex min-h-screen flex-col text-slate-900 transition-colors duration-300 dark:text-slate-100">
            <PublicNavbar />

            <main className="relative flex w-full flex-1 items-center justify-center overflow-hidden px-4 py-10 sm:px-6">
                <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                    <TechImage
                        src="https://images.unsplash.com/photo-1542831371-29b0f74f9713?auto=format&fit=crop&w=1400&q=80"
                        alt="Coding background texture"
                        eager
                        fallbackLabel="CodeReview.ai Auth"
                        className="h-full w-full opacity-10 dark:opacity-15"
                    />
                </div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                    className="relative z-10 w-full max-w-md"
                >
                    <Link
                        to={backTo}
                        className="mb-4 inline-flex items-center gap-1.5 text-[14px] font-medium text-slate-600 transition-colors hover:text-indigo-600 dark:text-slate-300 dark:hover:text-purple-300"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        <span>{backLabel}</span>
                    </Link>

                    <div className="glass-panel rounded-3xl p-6 sm:p-8">
                        {activeTab && (
                            <div className="mb-6 grid grid-cols-2 rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-white/10 dark:bg-black/40">
                                <button
                                    type="button"
                                    onClick={() => navigate("/login")}
                                    className={`cursor-pointer rounded-lg py-2.5 text-[14px] font-semibold transition-all ${
                                        activeTab === "login"
                                            ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-sm"
                                            : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                                    }`}
                                >
                                    Login
                                </button>
                                <button
                                    type="button"
                                    onClick={() => navigate("/register")}
                                    className={`cursor-pointer rounded-lg py-2.5 text-[14px] font-semibold transition-all ${
                                        activeTab === "register"
                                            ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-sm"
                                            : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                                    }`}
                                >
                                    Create Account
                                </button>
                            </div>
                        )}

                        <div className="mb-6 text-center">
                            <h1 className="text-[24px] font-bold text-slate-900 dark:text-white">
                                {title}
                            </h1>
                            {subtitle && (
                                <p className="mt-1 text-[13.5px] text-slate-500 dark:text-slate-400">
                                    {subtitle}
                                </p>
                            )}
                        </div>

                        {children}
                    </div>
                </motion.div>
            </main>
        </div>
    );
}
