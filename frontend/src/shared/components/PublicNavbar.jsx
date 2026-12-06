import { AnimatePresence, motion } from "framer-motion";
import {
    ChevronDown,
    Code2,
    Compass,
    Home,
    Layers,
    LogIn,
    LogOut,
    Mail,
    Menu,
    Moon,
    Sparkles,
    Sun,
    Terminal,
    X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../features/auth";
import { useTheme } from "../theme/useTheme";
import { useToast } from "./useToast";

function getInitials(user) {
    const label = user?.username || user?.email || "U";
    return label.slice(0, 2).toUpperCase();
}

export default function PublicNavbar() {
    const { user, isAuthenticated, logout } = useAuth();
    const { activePreset, setPreset } = useTheme();
    const { showToast } = useToast();
    const navigate = useNavigate();
    const location = useLocation();

    const isDark = activePreset.mode === "dark";
    const lastDarkPresetRef = useRef(activePreset.mode === "dark" ? activePreset.id : "midnight");

    useEffect(() => {
        if (activePreset.mode === "dark") {
            lastDarkPresetRef.current = activePreset.id;
        }
    }, [activePreset]);

    const toggleTheme = () => {
        if (isDark) {
            setPreset("light");
        } else {
            setPreset(lastDarkPresetRef.current || "midnight");
        }
    };

    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        const handleOutsideClick = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handleOutsideClick);
        return () => document.removeEventListener("mousedown", handleOutsideClick);
    }, []);

    const handleLogout = async () => {
        setDropdownOpen(false);
        setMobileMenuOpen(false);
        await logout();
        showToast({
            title: "Signed Out",
            message: "You have been logged out securely.",
            type: "info",
        });
        navigate("/");
    };

    const handleSectionNav = (sectionId) => {
        setMobileMenuOpen(false);
        if (location.pathname !== "/") {
            navigate(`/#${sectionId}`);
            return;
        }
        document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    const navItemBase =
        "inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-[14px] font-medium transition-all duration-200 border border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10";

    const getNavClass = ({ isActive }) =>
        `inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-[14px] font-medium transition-all duration-200 ${
            isActive
                ? "bg-indigo-50 text-indigo-700 border border-indigo-200 dark:bg-purple-500/20 dark:text-purple-200 dark:border-purple-400/30 shadow-xs"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 border border-transparent"
        }`;

    const displayName = user?.username || user?.email?.split("@")[0] || "Developer";

    return (
        <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/85 shadow-xs backdrop-blur-xl transition-colors dark:border-white/10 dark:bg-[#060919]/85">
            <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
                {/* Brand Logo */}
                <Link
                    to="/"
                    onClick={() => setMobileMenuOpen(false)}
                    className="group flex shrink-0 items-center gap-2.5 text-[19px] font-bold tracking-tight text-slate-900 dark:text-white"
                >
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-500/25 transition-transform group-hover:scale-105">
                        <Sparkles className="h-5 w-5" />
                    </span>
                    <span>
                        CodeReview<span className="text-brand-gradient">.ai</span>
                    </span>
                </Link>

                {/* Desktop Links */}
                <div className="hidden items-center gap-1 lg:flex">
                    <NavLink to="/" end className={getNavClass}>
                        <Home className="h-4 w-4" />
                        <span>Home</span>
                    </NavLink>
                    <button
                        type="button"
                        onClick={() => handleSectionNav("how-it-works")}
                        className={navItemBase}
                    >
                        <Compass className="h-4 w-4" />
                        <span>How It Works</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => handleSectionNav("languages")}
                        className={navItemBase}
                    >
                        <Layers className="h-4 w-4" />
                        <span>Languages</span>
                    </button>
                    <NavLink to="/workspace" className={getNavClass}>
                        <Code2 className="h-4 w-4" />
                        <span>Studio</span>
                    </NavLink>
                    <button
                        type="button"
                        onClick={() => handleSectionNav("contact")}
                        className={navItemBase}
                    >
                        <Mail className="h-4 w-4" />
                        <span>Contact</span>
                    </button>
                </div>

                {/* Right Controls */}
                <div className="flex items-center gap-2.5">
                    <motion.button
                        type="button"
                        whileHover={{ scale: 1.06 }}
                        whileTap={{ scale: 0.94 }}
                        onClick={toggleTheme}
                        aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
                        title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
                        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition-colors hover:bg-slate-100 dark:border-white/15 dark:bg-white/5 dark:text-amber-300 dark:hover:bg-white/10"
                    >
                        {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                    </motion.button>

                    {isAuthenticated && user ? (
                        <div ref={dropdownRef} className="relative hidden sm:block">
                            <button
                                type="button"
                                onClick={() => setDropdownOpen((prev) => !prev)}
                                aria-expanded={dropdownOpen}
                                className="flex cursor-pointer items-center gap-2 rounded-full border border-slate-200 bg-slate-50 py-1 pr-3 pl-1.5 transition-colors hover:bg-slate-100 dark:border-white/15 dark:bg-white/5 dark:hover:bg-white/10"
                            >
                                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 text-[12px] font-bold text-white shadow-sm select-none">
                                    {getInitials(user)}
                                </span>
                                <span className="max-w-[120px] truncate text-[13.5px] font-medium text-slate-800 dark:text-slate-100">
                                    {displayName}
                                </span>
                                <ChevronDown
                                    className={`h-4 w-4 text-slate-500 transition-transform dark:text-slate-400 ${
                                        dropdownOpen ? "rotate-180" : ""
                                    }`}
                                />
                            </button>

                            <AnimatePresence>
                                {dropdownOpen && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 8, scale: 0.96 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: 8, scale: 0.96 }}
                                        transition={{ duration: 0.18 }}
                                        className="glass-panel absolute right-0 z-50 mt-2 w-60 rounded-2xl p-2"
                                    >
                                        <div className="mb-1 border-b border-slate-200 px-3 py-2.5 dark:border-white/10">
                                            <p className="truncate text-[14px] font-semibold text-slate-900 dark:text-white">
                                                {displayName}
                                            </p>
                                            <p className="truncate text-[12px] text-slate-500 dark:text-slate-400">
                                                {user.email}
                                            </p>
                                        </div>

                                        <Link
                                            to="/workspace"
                                            onClick={() => setDropdownOpen(false)}
                                            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13.5px] font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10"
                                        >
                                            <Terminal className="h-4 w-4 text-indigo-500 dark:text-purple-400" />
                                            <span>Open Studio</span>
                                        </Link>

                                        <button
                                            type="button"
                                            onClick={handleLogout}
                                            className="mt-1 flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-[13.5px] font-medium text-rose-600 transition-colors hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
                                        >
                                            <LogOut className="h-4 w-4" />
                                            <span>Logout</span>
                                        </button>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    ) : (
                        <div className="hidden items-center gap-2 sm:flex">
                            <Link
                                to="/login"
                                className="rounded-xl px-3.5 py-2 text-[14px] font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10"
                            >
                                Login
                            </Link>
                            <Link
                                to="/register"
                                className="glow-btn inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-[14px] font-semibold text-white"
                            >
                                <LogIn className="h-4 w-4" />
                                <span>Sign Up</span>
                            </Link>
                        </div>
                    )}

                    {/* Mobile Hamburger Button */}
                    <button
                        type="button"
                        onClick={() => setMobileMenuOpen((prev) => !prev)}
                        aria-label="Toggle navigation menu"
                        aria-expanded={mobileMenuOpen}
                        className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-2 text-slate-700 transition-colors hover:bg-slate-100 lg:hidden dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
                    >
                        {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                    </button>
                </div>
            </nav>

            {/* Mobile Navigation Drawer */}
            <AnimatePresence initial={false}>
                {mobileMenuOpen && (
                    <motion.div
                        key="mobile-drawer"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.22 }}
                        className="overflow-hidden border-t border-slate-200 bg-white/95 backdrop-blur-xl lg:hidden dark:border-white/10 dark:bg-[#070b1d]/95"
                    >
                        <div className="flex flex-col gap-1.5 px-4 py-4">
                            <NavLink
                                to="/"
                                end
                                onClick={() => setMobileMenuOpen(false)}
                                className={getNavClass}
                            >
                                <Home className="h-4 w-4" />
                                <span>Home</span>
                            </NavLink>
                            <button
                                type="button"
                                onClick={() => handleSectionNav("how-it-works")}
                                className={navItemBase}
                            >
                                <Compass className="h-4 w-4" />
                                <span>How It Works</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => handleSectionNav("languages")}
                                className={navItemBase}
                            >
                                <Layers className="h-4 w-4" />
                                <span>Languages</span>
                            </button>
                            <NavLink
                                to="/workspace"
                                onClick={() => setMobileMenuOpen(false)}
                                className={getNavClass}
                            >
                                <Code2 className="h-4 w-4" />
                                <span>Studio</span>
                            </NavLink>
                            <button
                                type="button"
                                onClick={() => handleSectionNav("contact")}
                                className={navItemBase}
                            >
                                <Mail className="h-4 w-4" />
                                <span>Contact</span>
                            </button>

                            <div className="mt-2 flex flex-col gap-2 border-t border-slate-200 pt-3 dark:border-white/10">
                                {isAuthenticated && user ? (
                                    <>
                                        <div className="flex items-center gap-3 px-2 py-1.5">
                                            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 text-[12px] font-bold text-white shadow-sm">
                                                {getInitials(user)}
                                            </span>
                                            <div className="min-w-0">
                                                <p className="truncate text-[14px] font-semibold text-slate-900 dark:text-white">
                                                    {displayName}
                                                </p>
                                                <p className="truncate text-[12px] text-slate-500 dark:text-slate-400">
                                                    {user.email}
                                                </p>
                                            </div>
                                        </div>
                                        <Link
                                            to="/workspace"
                                            onClick={() => setMobileMenuOpen(false)}
                                            className="glow-btn inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-[14px] font-semibold text-white"
                                        >
                                            <Terminal className="h-4 w-4" />
                                            <span>Open Studio</span>
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={handleLogout}
                                            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-rose-50 px-4 py-2.5 text-[14px] font-semibold text-rose-600 dark:bg-rose-500/15 dark:text-rose-300"
                                        >
                                            <LogOut className="h-4 w-4" />
                                            <span>Logout</span>
                                        </button>
                                    </>
                                ) : (
                                    <div className="grid grid-cols-2 gap-2">
                                        <Link
                                            to="/login"
                                            onClick={() => setMobileMenuOpen(false)}
                                            className="rounded-xl border border-slate-200 px-4 py-2.5 text-center text-[14px] font-semibold text-slate-800 dark:border-white/15 dark:text-slate-100"
                                        >
                                            Login
                                        </Link>
                                        <Link
                                            to="/register"
                                            onClick={() => setMobileMenuOpen(false)}
                                            className="glow-btn rounded-xl px-4 py-2.5 text-center text-[14px] font-semibold text-white"
                                        >
                                            Sign Up
                                        </Link>
                                    </div>
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </header>
    );
}
