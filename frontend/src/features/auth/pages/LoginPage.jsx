import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Eye, EyeOff, KeyRound, Lock, LogIn, Mail } from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import Spinner from "../../../shared/components/Spinner";
import { useToast } from "../../../shared/components/useToast";
import AuthLayout from "../components/AuthLayout";
import SocialAuthButtons from "../components/SocialAuthButtons";
import { useAuth } from "../hooks/useAuth";
import { sendLoginOtp } from "../services/auth.api";

const inputBase =
    "app-input w-full py-2.5 pl-10 pr-10 rounded-xl text-[14.5px] outline-none";

export default function LoginPage() {
    const { login, loginWithOtp } = useAuth();
    const { showToast } = useToast();
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const redirectTo = location.state?.from?.pathname || "/workspace";

    const [authMode, setAuthMode] = useState("password"); // 'password' | 'otp'
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [otp, setOtp] = useState("");
    const [otpSent, setOtpSent] = useState(false);

    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState(searchParams.get("error") || "");
    const [info, setInfo] = useState("");
    const [submitting, setSubmitting] = useState(false);

    async function handlePasswordLogin(e) {
        e.preventDefault();
        setError("");
        setInfo("");
        setSubmitting(true);

        try {
            const res = await login({ email: email.trim(), password });
            showToast({
                title: "Signed In!",
                message: `Welcome back, ${res?.user?.username || email.trim()}!`,
                type: "success",
            });
            navigate(redirectTo, { replace: true });
        } catch (err) {
            setError(err.response?.data?.message || "Invalid email or password.");
        } finally {
            setSubmitting(false);
        }
    }

    async function handleSendOtp(e) {
        e.preventDefault();
        setError("");
        setInfo("");
        setSubmitting(true);

        try {
            const res = await sendLoginOtp({ email: email.trim() });
            setOtpSent(true);
            setInfo(res.message || "Login OTP sent to your email.");
            showToast({
                title: "OTP Sent",
                message: "Check your email for the 6-digit login code.",
                type: "info",
            });
        } catch (err) {
            setError(err.response?.data?.message || "Failed to send login OTP.");
        } finally {
            setSubmitting(false);
        }
    }

    async function handleVerifyOtp(e) {
        e.preventDefault();
        setError("");
        setInfo("");
        setSubmitting(true);

        try {
            const res = await loginWithOtp({ email: email.trim(), otp: otp.trim() });
            showToast({
                title: "Signed In!",
                message: `Welcome back, ${res?.user?.username || email.trim()}!`,
                type: "success",
            });
            navigate(redirectTo, { replace: true });
        } catch (err) {
            setError(err.response?.data?.message || "Invalid or expired OTP.");
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <AuthLayout
            activeTab="login"
            title="Sign In to CodeReview.ai"
            subtitle="Sign in with password, email OTP, or Google / GitHub"
        >
            {/* Password vs Email OTP Sub-switch */}
            <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl border border-slate-200 bg-slate-100/80 p-1 dark:border-white/10 dark:bg-black/30">
                <button
                    type="button"
                    onClick={() => {
                        setAuthMode("password");
                        setError("");
                        setInfo("");
                    }}
                    className={`cursor-pointer rounded-lg py-2 text-[12.5px] font-semibold transition ${
                        authMode === "password"
                            ? "bg-white text-indigo-700 shadow-xs dark:bg-white/15 dark:text-white"
                            : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                    }`}
                >
                    Password
                </button>
                <button
                    type="button"
                    onClick={() => {
                        setAuthMode("otp");
                        setError("");
                        setInfo("");
                    }}
                    className={`cursor-pointer rounded-lg py-2 text-[12.5px] font-semibold transition ${
                        authMode === "otp"
                            ? "bg-white text-indigo-700 shadow-xs dark:bg-white/15 dark:text-white"
                            : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                    }`}
                >
                    Email OTP
                </button>
            </div>

            {error && (
                <div className="mb-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[13px] font-medium text-rose-600 dark:border-rose-400/30 dark:bg-rose-500/15 dark:text-rose-300">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            {info && (
                <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-[13px] font-medium text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>{info}</span>
                </div>
            )}

            <AnimatePresence mode="wait">
                {authMode === "password" ? (
                    <motion.form
                        key="password-form"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.18 }}
                        onSubmit={handlePasswordLogin}
                        className="space-y-4"
                    >
                        <div>
                            <label
                                htmlFor="login-email"
                                className="mb-1 block text-[13px] font-medium text-slate-700 dark:text-slate-300"
                            >
                                Email Address
                            </label>
                            <div className="relative">
                                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                <input
                                    id="login-email"
                                    type="email"
                                    required
                                    autoComplete="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="alex@example.com"
                                    className={inputBase}
                                />
                            </div>
                        </div>

                        <div>
                            <div className="mb-1 flex items-center justify-between">
                                <label
                                    htmlFor="login-password"
                                    className="block text-[13px] font-medium text-slate-700 dark:text-slate-300"
                                >
                                    Password
                                </label>
                                <Link
                                    to="/forgot-password"
                                    className="text-[12.5px] font-medium text-indigo-600 hover:underline dark:text-purple-300"
                                >
                                    Forgot Password?
                                </Link>
                            </div>
                            <div className="relative">
                                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                <input
                                    id="login-password"
                                    type={showPassword ? "text" : "password"}
                                    required
                                    autoComplete="current-password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Enter your password"
                                    className={inputBase}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                    className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer rounded-lg p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white"
                                >
                                    {showPassword ? (
                                        <EyeOff className="h-4 w-4" />
                                    ) : (
                                        <Eye className="h-4 w-4" />
                                    )}
                                </button>
                            </div>
                        </div>

                        <motion.button
                            type="submit"
                            disabled={submitting}
                            whileHover={{ scale: 1.015 }}
                            whileTap={{ scale: 0.985 }}
                            className="glow-btn inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl text-[15px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {submitting ? (
                                <Spinner size="sm" label="Signing in..." />
                            ) : (
                                <>
                                    <LogIn className="h-4 w-4" />
                                    <span>Sign In</span>
                                </>
                            )}
                        </motion.button>
                    </motion.form>
                ) : (
                    <motion.form
                        key="otp-form"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.18 }}
                        onSubmit={otpSent ? handleVerifyOtp : handleSendOtp}
                        className="space-y-4"
                    >
                        <div>
                            <label
                                htmlFor="otp-email"
                                className="mb-1 block text-[13px] font-medium text-slate-700 dark:text-slate-300"
                            >
                                Email Address
                            </label>
                            <div className="relative">
                                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                <input
                                    id="otp-email"
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    disabled={otpSent}
                                    placeholder="alex@example.com"
                                    className={`${inputBase} disabled:opacity-60`}
                                />
                            </div>
                        </div>

                        {otpSent && (
                            <div>
                                <div className="mb-1 flex items-center justify-between">
                                    <label
                                        htmlFor="login-otp-code"
                                        className="block text-[13px] font-medium text-slate-700 dark:text-slate-300"
                                    >
                                        6-Digit OTP
                                    </label>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setOtpSent(false);
                                            setOtp("");
                                            setInfo("");
                                        }}
                                        className="cursor-pointer text-[12.5px] font-medium text-indigo-600 hover:underline dark:text-purple-300"
                                    >
                                        Change email
                                    </button>
                                </div>
                                <div className="relative">
                                    <KeyRound className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-indigo-500 dark:text-purple-300" />
                                    <input
                                        id="login-otp-code"
                                        type="text"
                                        inputMode="numeric"
                                        maxLength={6}
                                        required
                                        value={otp}
                                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                                        placeholder="123456"
                                        className={`${inputBase} font-mono tracking-[0.4em]`}
                                    />
                                </div>
                            </div>
                        )}

                        <motion.button
                            type="submit"
                            disabled={submitting}
                            whileHover={{ scale: 1.015 }}
                            whileTap={{ scale: 0.985 }}
                            className="glow-btn inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl text-[15px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {submitting ? (
                                <Spinner
                                    size="sm"
                                    label={otpSent ? "Verifying OTP..." : "Sending OTP..."}
                                />
                            ) : otpSent ? (
                                "Verify & Sign In"
                            ) : (
                                "Send Login OTP"
                            )}
                        </motion.button>
                    </motion.form>
                )}
            </AnimatePresence>

            <SocialAuthButtons onError={setError} />

            <p className="mt-6 text-center text-[13px] text-slate-500 dark:text-slate-400">
                Don&apos;t have an account?{" "}
                <Link
                    to="/register"
                    className="font-semibold text-indigo-600 hover:underline dark:text-purple-300"
                >
                    Create Account
                </Link>
            </p>
        </AuthLayout>
    );
}
