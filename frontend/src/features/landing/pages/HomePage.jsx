import { AnimatePresence, motion } from "framer-motion";
import {
    AlertCircle,
    ArrowRight,
    Bot,
    CheckCircle2,
    Code2,
    Compass,
    Cpu,
    FileText,
    Layers,
    Mail,
    Palette,
    Send,
    ShieldCheck,
    Sparkles,
    Terminal,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../auth";
import PublicNavbar from "../../../shared/components/PublicNavbar";
import TechImage from "../../../shared/components/TechImage";
import { useToast } from "../../../shared/components/useToast";

const CURRENT_YEAR = new Date().getFullYear();
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ANIMATED_SNIPPETS = [
    {
        lang: "Python",
        issue: "O(n²) nested loop detected",
        fix: "Use a hash set for O(n) lookup",
        score: "96/100",
        code: `seen = set()\nfor num in nums:\n  if num in seen: dups.add(num)\n  seen.add(num)`,
    },
    {
        lang: "JavaScript",
        issue: "Off-by-one loop & uninitialized sum",
        fix: "Initialize sum = 0 and loop i < nums.length",
        score: "95/100",
        code: `let sum = 0;\nfor (let i = 0; i < nums.length; i++) {\n  sum += nums[i];\n}`,
    },
    {
        lang: "C++",
        issue: "Raw pointer allocation leak risk",
        fix: "Switch to std::make_unique RAII",
        score: "97/100",
        code: `auto ptr = std::make_unique<int>(42);\nstd::cout << *ptr << "\\n";`,
    },
];

const SUPPORTED_LANGUAGES = [
    {
        id: "javascript",
        name: "JavaScript",
        badge: "JS",
        track: "Live Worker Sandbox + AI",
        level: "Live Execution",
        description:
            "Run JS directly inside an isolated Web Worker, trace closures, and fix async & off-by-one bugs.",
        accent: "from-amber-400 to-orange-500",
    },
    {
        id: "python",
        name: "Python",
        badge: "Py",
        track: "AI, Data & Security",
        level: "Static + Dry Run",
        description:
            "Catch mutable defaults, SQL injection patterns, unclosed file handles, and O(n²) bottlenecks.",
        accent: "from-sky-500 to-emerald-400",
    },
    {
        id: "java",
        name: "Java",
        badge: "Java",
        track: "Enterprise & OOP",
        level: "Resource Safety",
        description:
            "Detect resource leaks, null pointer hazards, string equality pitfalls, and clean OOP patterns.",
        accent: "from-rose-500 to-orange-500",
    },
    {
        id: "cpp",
        name: "C++",
        badge: "C++",
        track: "Systems & DSA",
        level: "Memory & Bounds",
        description:
            "Spot raw pointer leaks, out-of-bounds array writes, and refactor into modern RAII & STL.",
        accent: "from-cyan-400 to-blue-600",
    },
    {
        id: "typescript",
        name: "TypeScript",
        badge: "TS",
        track: "Type-Safe Apps",
        level: "Strict Typing",
        description:
            "Eliminate unsafe any types, guard nullable chains, and strengthen API response contracts.",
        accent: "from-blue-500 to-indigo-600",
    },
    {
        id: "sql",
        name: "SQL",
        badge: "SQL",
        track: "Queries & Indexing",
        level: "Query Tuning",
        description:
            "Replace unindexed SELECT * scans and non-sargable predicates with fast, clean SQL queries.",
        accent: "from-violet-500 to-fuchsia-500",
    },
    {
        id: "html",
        name: "HTML",
        badge: "HTML",
        track: "Semantics & A11y",
        level: "Accessibility",
        description:
            "Upgrade div soup into semantic landmarks with proper alt text, ARIA labels, and safe links.",
        accent: "from-orange-500 to-red-500",
    },
    {
        id: "css",
        name: "CSS",
        badge: "CSS",
        track: "Modern Layouts",
        level: "Responsive UI",
        description:
            "Refactor rigid pixel widths and floats into flexible Grid/Flexbox layouts with CSS variables.",
        accent: "from-teal-400 to-cyan-500",
    },
];

const PLATFORM_FEATURES = [
    {
        title: "Gemini + Mistral AI Review",
        description:
            "Analyze bugs, edge cases, Big-O complexity, and security smells with Beginner and Pro review depth modes.",
        Icon: Bot,
    },
    {
        title: "Live JS Sandbox Runner",
        description:
            "Execute JavaScript safely inside an isolated browser Worker with live terminal logs and error traces.",
        Icon: Terminal,
    },
    {
        title: "Line-by-Line Diffs & Dry Runs",
        description:
            "Compare your original snippet against clean AI-refactored code with variable-by-variable dry-run walkthroughs.",
        Icon: Code2,
    },
    {
        title: "Saved History & Lab Export",
        description:
            "Every code review is saved privately to your account so you can revisit history and export lab-ready reports.",
        Icon: FileText,
    },
    {
        title: "OTP, Password & OAuth Auth",
        description:
            "Sign in seamlessly with Password, 6-digit Email OTP, or Google & GitHub OAuth backed by HTTP-only JWT cookies.",
        Icon: ShieldCheck,
    },
    {
        title: "5 Studio Themes & Custom Accents",
        description:
            "Switch effortlessly between crisp light mode, electric dark mode, and 5 customizable Studio themes.",
        Icon: Palette,
    },
];

const HOW_IT_WORKS = [
    {
        step: "01",
        title: "Write or Run Code",
        description:
            "Pick any of 8 languages, load a starter bug preset, or execute JavaScript live in the browser sandbox.",
        Icon: Terminal,
    },
    {
        step: "02",
        title: "Understand by Reviewing",
        description:
            "Run the Gemini + Mistral AI Code Reviewer to uncover runtime crashes, O(n²) bottlenecks, and edge cases.",
        Icon: Cpu,
    },
    {
        step: "03",
        title: "Fix, Trace & Export",
        description:
            "Inspect line diffs and dry-run traces, save reviews to your private history, and export assignment reports.",
        Icon: Sparkles,
    },
];

export default function HomePage() {
    const { isAuthenticated } = useAuth();
    const { showToast } = useToast();
    const location = useLocation();

    const [snippetIndex, setSnippetIndex] = useState(0);
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (location.hash) {
            const targetId = location.hash.replace("#", "");
            setTimeout(() => {
                document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth", block: "start" });
            }, 80);
        }
    }, [location.hash]);

    useEffect(() => {
        const interval = setInterval(() => {
            setSnippetIndex((prev) => (prev + 1) % ANIMATED_SNIPPETS.length);
        }, 3600);
        return () => clearInterval(interval);
    }, []);

    const currentSnippet = ANIMATED_SNIPPETS[snippetIndex];

    const clearError = (field) => {
        setErrors((prev) => (prev[field] ? { ...prev, [field]: "" } : prev));
    };

    const handleContactSubmit = (e) => {
        e.preventDefault();
        const trimmedName = name.trim();
        const trimmedEmail = email.trim();
        const trimmedMessage = message.trim();
        const nextErrors = {};

        if (!trimmedName) nextErrors.name = "Name is required.";
        if (!trimmedEmail) nextErrors.email = "Email is required.";
        else if (!EMAIL_REGEX.test(trimmedEmail)) nextErrors.email = "Enter a valid email.";
        if (!trimmedMessage) nextErrors.message = "Message is required.";

        if (Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors);
            return;
        }

        setErrors({});
        showToast({
            title: "Message Received!",
            message: `Thanks ${trimmedName}, our CodeReview team will get back to you.`,
            type: "success",
        });
        setName("");
        setEmail("");
        setMessage("");
    };

    return (
        <div className="rf-shell bg-platform flex min-h-screen flex-col text-slate-900 transition-colors duration-300 dark:text-slate-100">
            <PublicNavbar />

            <main className="flex flex-1 flex-col">
                <div className="w-full overflow-x-hidden">
                    {/* 1. Hero Section */}
                    <section className="relative border-b border-slate-200 px-4 py-14 sm:px-6 sm:py-22 dark:border-white/10">
                        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
                            <motion.div
                                initial={{ opacity: 0, y: 22 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
                                className="text-center lg:col-span-6 lg:text-left"
                            >
                                <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-4 py-1.5 text-[13px] font-semibold text-indigo-700 dark:border-purple-400/30 dark:bg-purple-500/15 dark:text-purple-200">
                                    <Sparkles className="h-4 w-4" />
                                    <span>CodeReview.ai — Live JS Sandbox &amp; AI Code Mentor</span>
                                </span>

                                <h1 className="mb-5 text-[34px] leading-[1.12] font-extrabold tracking-tight text-slate-900 sm:text-[48px] xl:text-[54px] dark:text-white">
                                    Code Smarter. Debug Faster.{" "}
                                    <span className="text-brand-gradient">Improve with AI.</span>
                                </h1>

                                <p className="mx-auto mb-3 max-w-xl text-[16px] leading-relaxed text-slate-600 sm:text-[17.5px] lg:mx-0 dark:text-slate-300">
                                    Paste buggy code in JavaScript, Python, Java, C++, TypeScript, or SQL.
                                    Run JS in an isolated sandbox, trace dry runs, and review diffs with
                                    Gemini &amp; Mistral AI.
                                </p>

                                <div className="mt-7 flex flex-col items-center justify-center gap-4 sm:flex-row lg:justify-start">
                                    <motion.div
                                        whileHover={{ scale: 1.03, y: -2 }}
                                        whileTap={{ scale: 0.97 }}
                                        className="w-full sm:w-auto"
                                    >
                                        <Link
                                            to={isAuthenticated ? "/workspace" : "/register"}
                                            className="glow-btn inline-flex w-full items-center justify-center gap-2 rounded-xl px-7 py-3.5 text-[15.5px] font-semibold text-white sm:w-auto"
                                        >
                                            <span>
                                                {isAuthenticated ? "Open Studio Workspace" : "Get Started Free"}
                                            </span>
                                            <ArrowRight className="h-4 w-4" />
                                        </Link>
                                    </motion.div>

                                    <motion.a
                                        href="#how-it-works"
                                        whileHover={{ scale: 1.02, y: -1 }}
                                        whileTap={{ scale: 0.98 }}
                                        className="glass-panel glass-panel-hover inline-flex w-full items-center justify-center gap-2 rounded-xl px-7 py-3.5 text-[15.5px] font-semibold text-slate-800 sm:w-auto dark:text-slate-100"
                                    >
                                        <Compass className="h-4 w-4 text-indigo-600 dark:text-purple-300" />
                                        <span>Explore Platform</span>
                                    </motion.a>
                                </div>

                                <div className="mx-auto mt-9 grid max-w-md grid-cols-3 gap-4 border-t border-slate-200 pt-6 lg:mx-0 dark:border-white/10">
                                    <div>
                                        <p className="text-[22px] font-bold text-slate-900 sm:text-[26px] dark:text-white">
                                            8 Langs
                                        </p>
                                        <p className="text-[12.5px] text-slate-500 dark:text-slate-400">
                                            JS, Py, Java, C++, SQL
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-[22px] font-bold text-indigo-600 sm:text-[26px] dark:text-purple-300">
                                            AI Studio
                                        </p>
                                        <p className="text-[12.5px] text-slate-500 dark:text-slate-400">
                                            Gemini + Live Sandbox
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-[22px] font-bold text-blue-600 sm:text-[26px] dark:text-blue-300">
                                            Private
                                        </p>
                                        <p className="text-[12.5px] text-slate-500 dark:text-slate-400">
                                            History &amp; Lab Export
                                        </p>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Hero Visual + Animated Code Snippet Card */}
                            <motion.div
                                initial={{ opacity: 0, scale: 0.96, y: 18 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                transition={{ duration: 0.52, delay: 0.1 }}
                                className="space-y-4 lg:col-span-6"
                            >
                                <div className="glass-panel rounded-3xl p-3 sm:p-4">
                                    <div className="relative aspect-[16/10] overflow-hidden rounded-2xl">
                                        <TechImage
                                            src="https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80"
                                            alt="Modern code editor displaying software engineering syntax on dark monitor"
                                            eager
                                            fallbackLabel="CodeReview.ai Studio"
                                            className="h-full w-full"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-[#050816]/90 via-[#050816]/25 to-transparent" />

                                        {/* Animated Live AI Review Snippet Overlay */}
                                        <div className="glass-panel absolute inset-x-3 bottom-3 rounded-2xl !border-white/15 !bg-[#0a1026]/90 p-4 text-left sm:inset-x-4 sm:bottom-4">
                                            <div className="mb-2.5 flex items-center justify-between gap-2">
                                                <div className="flex items-center gap-2">
                                                    <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                                                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                                                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                                                    <span className="ml-1 text-[12px] font-semibold text-purple-200">
                                                        AI Review • {currentSnippet.lang}
                                                    </span>
                                                </div>
                                                <span className="rounded-full border border-emerald-400/30 bg-emerald-500/20 px-2.5 py-0.5 text-[11.5px] font-semibold text-emerald-300">
                                                    Score {currentSnippet.score}
                                                </span>
                                            </div>

                                            <AnimatePresence mode="wait">
                                                <motion.div
                                                    key={currentSnippet.lang}
                                                    initial={{ opacity: 0, y: 6 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    exit={{ opacity: 0, y: -6 }}
                                                    transition={{ duration: 0.28 }}
                                                >
                                                    <p className="mb-1.5 text-[12px] text-amber-300">
                                                        Insight: {currentSnippet.issue} →{" "}
                                                        <span className="text-emerald-300">{currentSnippet.fix}</span>
                                                    </p>
                                                    <pre className="overflow-x-auto rounded-lg border border-white/10 bg-black/55 p-2.5 font-mono text-[11.5px] text-indigo-200">
                                                        <code>{currentSnippet.code}</code>
                                                    </pre>
                                                </motion.div>
                                            </AnimatePresence>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        </div>
                    </section>

                    {/* 2. How It Works */}
                    <section id="how-it-works" className="scroll-mt-16 px-4 py-16 sm:px-6 sm:py-20">
                        <div className="mx-auto max-w-7xl">
                            <div className="mx-auto mb-12 max-w-2xl text-center">
                                <span className="text-[13px] font-semibold tracking-wider text-indigo-600 uppercase dark:text-purple-300">
                                    How CodeReview.ai Works
                                </span>
                                <h2 className="mt-2 mb-3 text-[28px] font-bold text-slate-900 sm:text-[38px] dark:text-white">
                                    Learn by Coding.{" "}
                                    <span className="text-brand-gradient">Understand by Reviewing.</span>
                                </h2>
                                <p className="text-[15.5px] text-slate-600 dark:text-slate-300">
                                    Three focused steps designed to turn everyday debugging into deep
                                    engineering clarity.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                                {HOW_IT_WORKS.map(({ step, title, description, Icon }, idx) => (
                                    <motion.div
                                        key={step}
                                        initial={{ opacity: 0, y: 18 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true, amount: 0.2 }}
                                        transition={{ duration: 0.35, delay: idx * 0.08 }}
                                        className="glass-panel glass-panel-hover relative rounded-2xl p-6"
                                    >
                                        <div className="mb-4 flex items-center justify-between">
                                            <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-purple-500/20 dark:text-purple-300">
                                                <Icon className="h-5 w-5" />
                                            </div>
                                            <span className="font-mono text-[14px] font-bold text-indigo-500/70 dark:text-purple-300/70">
                                                STEP {step}
                                            </span>
                                        </div>
                                        <h3 className="mb-2 text-[19px] font-bold text-slate-900 dark:text-white">
                                            {title}
                                        </h3>
                                        <p className="text-[14.5px] leading-relaxed text-slate-600 dark:text-slate-300">
                                            {description}
                                        </p>
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* 3. Programming Language Cards */}
                    <section
                        id="languages"
                        className="scroll-mt-16 border-y border-slate-200 bg-white/50 px-4 py-16 sm:px-6 sm:py-20 dark:border-white/10 dark:bg-[#050816]/50"
                    >
                        <div className="mx-auto max-w-7xl">
                            <div className="mx-auto mb-12 max-w-2xl text-center">
                                <span className="text-[13px] font-semibold tracking-wider text-indigo-600 uppercase dark:text-purple-300">
                                    Supported Languages
                                </span>
                                <h2 className="mt-2 mb-3 text-[28px] font-bold text-slate-900 sm:text-[38px] dark:text-white">
                                    Master Top <span className="text-brand-gradient">Programming Languages</span>
                                </h2>
                                <p className="text-[15.5px] text-slate-600 dark:text-slate-300">
                                    Jump directly into the CodeReview Studio in Beginner or Pro depth mode
                                    across 8 languages.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                                {SUPPORTED_LANGUAGES.map((lang, idx) => (
                                    <motion.div
                                        key={lang.id}
                                        initial={{ opacity: 0, y: 18 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true, amount: 0.15 }}
                                        whileHover={{ y: -5 }}
                                        transition={{ duration: 0.35, delay: idx * 0.05 }}
                                        className="glass-panel glass-panel-hover flex flex-col justify-between rounded-2xl p-6"
                                    >
                                        <div>
                                            <div className="mb-4 flex items-center justify-between gap-2">
                                                <div
                                                    className={`inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${lang.accent} text-[16px] font-bold text-white shadow-md`}
                                                >
                                                    {lang.badge}
                                                </div>
                                                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11.5px] font-medium text-slate-700 dark:bg-white/10 dark:text-purple-200">
                                                    {lang.level}
                                                </span>
                                            </div>

                                            <h3 className="mb-1 text-[20px] font-bold text-slate-900 dark:text-white">
                                                {lang.name}
                                            </h3>
                                            <p className="mb-3 text-[12.5px] font-medium text-indigo-600 dark:text-purple-300">
                                                {lang.track}
                                            </p>
                                            <p className="mb-5 text-[13.5px] leading-relaxed text-slate-600 dark:text-slate-300">
                                                {lang.description}
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-2 border-t border-slate-200 pt-3 dark:border-white/10">
                                            <Link
                                                to={`/workspace?lang=${lang.id}&mode=beginner`}
                                                className="flex-1 rounded-lg bg-indigo-50 py-2 text-center text-[12.5px] font-semibold text-indigo-700 transition-colors hover:bg-indigo-100 dark:bg-white/10 dark:text-slate-100 dark:hover:bg-white/15"
                                            >
                                                Beginner
                                            </Link>
                                            <Link
                                                to={`/workspace?lang=${lang.id}&mode=pro`}
                                                className="glow-btn flex-1 rounded-lg py-2 text-center text-[12.5px] font-semibold text-white"
                                            >
                                                AI Review
                                            </Link>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* 4. Features + Developer Workspace & AI Imagery */}
                    <section className="px-4 py-16 sm:px-6 sm:py-20">
                        <div className="mx-auto max-w-7xl">
                            <div className="mb-14 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6">
                                    <div className="glass-panel overflow-hidden rounded-2xl p-2.5">
                                        <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
                                            <TechImage
                                                src="https://images.unsplash.com/photo-1587620962725-abab7fe55159?auto=format&fit=crop&w=900&q=80"
                                                alt="Developer coding on a modern laptop screen"
                                                fallbackLabel="Coding Studio"
                                                className="h-full w-full"
                                            />
                                        </div>
                                    </div>
                                    <div className="glass-panel overflow-hidden rounded-2xl p-2.5 sm:mt-6">
                                        <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
                                            <TechImage
                                                src="https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=900&q=80"
                                                alt="AI neural intelligence visualization for developer review"
                                                fallbackLabel="AI Engine"
                                                className="h-full w-full"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-4 lg:col-span-6">
                                    <span className="text-[13px] font-semibold tracking-wider text-indigo-600 uppercase dark:text-purple-300">
                                        Platform Capabilities
                                    </span>
                                    <h2 className="text-[28px] font-bold text-slate-900 sm:text-[36px] dark:text-white">
                                        Everything You Need to{" "}
                                        <span className="text-brand-gradient">Grow as an Engineer</span>
                                    </h2>
                                    <p className="text-[15.5px] leading-relaxed text-slate-600 dark:text-slate-300">
                                        CodeReview.ai combines sandboxed JavaScript execution, Gemini &amp;
                                        Mistral AI code reviews, line diffs, dry-run traces, and private
                                        review history in one unified studio.
                                    </p>
                                    <div className="flex flex-wrap gap-3 pt-2">
                                        <Link
                                            to="/workspace"
                                            className="glow-btn inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-[14px] font-semibold text-white"
                                        >
                                            <Layers className="h-4 w-4" />
                                            <span>Try AI Code Review</span>
                                        </Link>
                                        <Link
                                            to={isAuthenticated ? "/workspace" : "/register"}
                                            className="glass-panel glass-panel-hover inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-[14px] font-semibold text-slate-800 dark:text-slate-100"
                                        >
                                            <Sparkles className="h-4 w-4 text-indigo-600 dark:text-purple-300" />
                                            <span>
                                                {isAuthenticated ? "Launch Studio" : "Create Free Account"}
                                            </span>
                                        </Link>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                {PLATFORM_FEATURES.map(({ title, description, Icon }, idx) => (
                                    <motion.div
                                        key={title}
                                        initial={{ opacity: 0, y: 16 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true, amount: 0.15 }}
                                        transition={{ duration: 0.35, delay: idx * 0.05 }}
                                        className="glass-panel glass-panel-hover rounded-2xl p-6"
                                    >
                                        <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-purple-500/20 dark:text-purple-300">
                                            <Icon className="h-5 w-5" />
                                        </div>
                                        <h3 className="mb-2 text-[18px] font-semibold text-slate-900 dark:text-white">
                                            {title}
                                        </h3>
                                        <p className="text-[14px] leading-relaxed text-slate-600 dark:text-slate-300">
                                            {description}
                                        </p>
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* 5. Contact Section */}
                    <section
                        id="contact"
                        className="scroll-mt-16 border-t border-slate-200 bg-white/50 px-4 py-16 sm:px-6 sm:py-20 dark:border-white/10 dark:bg-[#050816]/60"
                    >
                        <div className="mx-auto max-w-4xl">
                            <div className="mx-auto mb-10 max-w-xl text-center">
                                <span className="text-[13px] font-semibold tracking-wider text-indigo-600 uppercase dark:text-purple-300">
                                    Contact Us
                                </span>
                                <h2 className="mt-2 mb-2 text-[28px] font-bold text-slate-900 sm:text-[34px] dark:text-white">
                                    Questions or Feedback?
                                </h2>
                                <p className="text-[15px] text-slate-600 dark:text-slate-300">
                                    Reach out to the CodeReview.ai team anytime.
                                </p>
                            </div>

                            <form
                                onSubmit={handleContactSubmit}
                                noValidate
                                className="glass-panel space-y-4 rounded-3xl p-6 sm:p-8"
                            >
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div>
                                        <label
                                            htmlFor="home-contact-name"
                                            className="mb-1.5 block text-[13px] font-medium text-slate-700 dark:text-slate-300"
                                        >
                                            Your Name
                                        </label>
                                        <input
                                            id="home-contact-name"
                                            type="text"
                                            placeholder="Alex Rivera"
                                            value={name}
                                            onChange={(e) => {
                                                setName(e.target.value);
                                                clearError("name");
                                            }}
                                            className={`app-input w-full rounded-xl px-4 py-2.5 text-[14.5px] outline-none ${
                                                errors.name ? "!border-rose-500" : ""
                                            }`}
                                        />
                                        {errors.name && (
                                            <p className="mt-1 flex items-center gap-1 text-[12px] font-medium text-rose-500">
                                                <AlertCircle className="h-3.5 w-3.5" />
                                                <span>{errors.name}</span>
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="home-contact-email"
                                            className="mb-1.5 block text-[13px] font-medium text-slate-700 dark:text-slate-300"
                                        >
                                            Email Address
                                        </label>
                                        <div className="relative">
                                            <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                            <input
                                                id="home-contact-email"
                                                type="email"
                                                placeholder="alex@example.com"
                                                value={email}
                                                onChange={(e) => {
                                                    setEmail(e.target.value);
                                                    clearError("email");
                                                }}
                                                className={`app-input w-full rounded-xl py-2.5 pr-4 pl-10 text-[14.5px] outline-none ${
                                                    errors.email ? "!border-rose-500" : ""
                                                }`}
                                            />
                                        </div>
                                        {errors.email && (
                                            <p className="mt-1 flex items-center gap-1 text-[12px] font-medium text-rose-500">
                                                <AlertCircle className="h-3.5 w-3.5" />
                                                <span>{errors.email}</span>
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <label
                                        htmlFor="home-contact-message"
                                        className="mb-1.5 block text-[13px] font-medium text-slate-700 dark:text-slate-300"
                                    >
                                        Message
                                    </label>
                                    <textarea
                                        id="home-contact-message"
                                        rows="3"
                                        placeholder="Share your thoughts or questions..."
                                        value={message}
                                        onChange={(e) => {
                                            setMessage(e.target.value);
                                            clearError("message");
                                        }}
                                        className={`app-input w-full resize-y rounded-xl px-4 py-2.5 text-[14.5px] outline-none ${
                                            errors.message ? "!border-rose-500" : ""
                                        }`}
                                    />
                                    {errors.message && (
                                        <p className="mt-1 flex items-center gap-1 text-[12px] font-medium text-rose-500">
                                            <AlertCircle className="h-3.5 w-3.5" />
                                            <span>{errors.message}</span>
                                        </p>
                                    )}
                                </div>

                                <motion.button
                                    type="submit"
                                    whileHover={{ scale: 1.015 }}
                                    whileTap={{ scale: 0.985 }}
                                    className="glow-btn inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl py-3 text-[15px] font-semibold text-white"
                                >
                                    <Send className="h-4 w-4" />
                                    <span>Send Message</span>
                                </motion.button>
                            </form>
                        </div>
                    </section>

                    {/* Footer */}
                    <footer className="border-t border-slate-200 bg-white px-4 py-10 sm:px-6 dark:border-white/10 dark:bg-[#040611]">
                        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 md:flex-row">
                            <div className="text-center md:text-left">
                                <p className="text-[18px] font-bold text-slate-900 dark:text-white">
                                    CodeReview<span className="text-brand-gradient">.ai</span>
                                </p>
                                <p className="mt-1 text-[13px] text-slate-500 dark:text-slate-400">
                                    Learn by Coding. Understand by Reviewing. Improve with AI.
                                </p>
                            </div>

                            <div className="flex flex-wrap items-center justify-center gap-5 text-[13.5px] font-medium text-slate-600 dark:text-slate-300">
                                <Link to="/" className="hover:text-indigo-600 dark:hover:text-purple-300">
                                    Home
                                </Link>
                                <Link
                                    to="/workspace"
                                    className="hover:text-indigo-600 dark:hover:text-purple-300"
                                >
                                    Studio Workspace
                                </Link>
                                <a
                                    href="#languages"
                                    className="hover:text-indigo-600 dark:hover:text-purple-300"
                                >
                                    Languages
                                </a>
                                <Link
                                    to="/login"
                                    className="hover:text-indigo-600 dark:hover:text-purple-300"
                                >
                                    Login
                                </Link>
                                <Link
                                    to="/register"
                                    className="hover:text-indigo-600 dark:hover:text-purple-300"
                                >
                                    Create Account
                                </Link>
                            </div>

                            <p className="flex items-center gap-1.5 text-[12.5px] text-slate-500 dark:text-slate-400">
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                                <span>© {CURRENT_YEAR} CodeReview.ai</span>
                            </p>
                        </div>
                    </footer>
                </div>
            </main>
        </div>
    );
}
