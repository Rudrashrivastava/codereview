import { Link } from "react-router-dom";
import { Award, Code2, History, LogOut, Sparkles, User } from "lucide-react";
import ThemeCustomizer from "../../../shared/theme/ThemeCustomizer";

function getStudentRank(reviewCount) {
    const xp = reviewCount * 25;
    if (reviewCount >= 10) return { title: "Code Architect", xp, color: "#10b981" };
    if (reviewCount >= 4) return { title: "Bug Hunter", xp, color: "#06b6d4" };
    if (reviewCount >= 1) return { title: "Logic Builder", xp, color: "#a855f7" };
    return { title: "Starter", xp: 0, color: "#94a3b8" };
}

export default function Navbar({ user, reviewCount = 0, onLogout, onToggleHistory, historyOpen }) {
    const rank = getStudentRank(reviewCount);

    return (
        <header
            className="flex h-14 shrink-0 items-center justify-between border-b px-4 backdrop-blur-md"
            style={{
                backgroundColor: "var(--cr-surface)",
                borderColor: "var(--cr-border)",
                color: "var(--cr-text)",
            }}
        >
            <div className="flex items-center gap-3">
                <button
                    type="button"
                    onClick={onToggleHistory}
                    className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition"
                    style={{
                        backgroundColor: historyOpen ? "var(--cr-accent-soft)" : "var(--cr-surface-alt)",
                        borderColor: historyOpen ? "var(--cr-accent-border)" : "var(--cr-border)",
                        color: historyOpen ? "var(--cr-accent)" : "var(--cr-text)",
                    }}
                    title="Toggle Sidebar"
                >
                    <History className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Sidebar</span>
                </button>

                <Link to="/" className="flex items-center gap-2.5 transition-opacity hover:opacity-85">
                    <div
                        className="flex h-8 w-8 items-center justify-center rounded-lg border"
                        style={{
                            backgroundColor: "var(--cr-accent-soft)",
                            borderColor: "var(--cr-accent-border)",
                            color: "var(--cr-accent)",
                        }}
                    >
                        <Code2 className="h-4 w-4" />
                    </div>
                    <div>
                        <span className="text-sm font-bold tracking-tight">CodeReview</span>
                        <span
                            className="ml-2 hidden items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium md:inline-flex"
                            style={{
                                backgroundColor: "var(--cr-accent-soft)",
                                borderColor: "var(--cr-accent-border)",
                                color: "var(--cr-accent)",
                            }}
                        >
                            <Sparkles className="h-2.5 w-2.5" />
                            AI Coding Mentor
                        </span>
                    </div>
                </Link>
            </div>

            <div className="flex items-center gap-2">
                {/* Gamified Student XP / Rank Badge */}
                <div
                    className="hidden items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium lg:flex"
                    style={{
                        backgroundColor: "var(--cr-surface-alt)",
                        borderColor: "var(--cr-border)",
                    }}
                    title={`${reviewCount} code reviews completed`}
                >
                    <Award className="h-3.5 w-3.5" style={{ color: rank.color }} />
                    <span>{rank.title}</span>
                    <span
                        className="rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold"
                        style={{
                            backgroundColor: "var(--cr-accent-soft)",
                            color: "var(--cr-accent)",
                        }}
                    >
                        {rank.xp} XP
                    </span>
                </div>

                <ThemeCustomizer />

                <div
                    className="hidden items-center gap-2 rounded-lg border px-3 py-1.5 text-xs sm:flex"
                    style={{
                        backgroundColor: "var(--cr-surface-alt)",
                        borderColor: "var(--cr-border)",
                    }}
                >
                    <User className="h-3.5 w-3.5" style={{ color: "var(--cr-accent)" }} />
                    <span className="font-medium">{user?.username || user?.email}</span>
                    <span
                        className={`h-2 w-2 rounded-full ${
                            user?.verified ? "bg-emerald-400" : "bg-amber-400"
                        }`}
                        title={user?.verified ? "Verified account" : "Verification pending"}
                    />
                </div>

                <button
                    type="button"
                    onClick={onLogout}
                    className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-400"
                    style={{
                        backgroundColor: "var(--cr-surface-alt)",
                        borderColor: "var(--cr-border)",
                    }}
                >
                    <LogOut className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Logout</span>
                </button>
            </div>
        </header>
    );
}
