import { useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { AlertCircle, Eye, EyeOff, KeyRound, Lock, Mail } from "lucide-react";
import AuthLayout from "../components/AuthLayout";
import SocialAuthButtons from "../components/SocialAuthButtons";
import { useAuth } from "../hooks/useAuth";
import { sendLoginOtp } from "../services/auth.api";
import Spinner from "../../../shared/components/Spinner";

const inputClasses =
    "w-full rounded-xl border border-[#F3F0EA]/14 bg-[#060609]/70 py-2.5 pr-4 pl-10 text-sm text-[#F3F0EA] placeholder-[#F3F0EA]/35 outline-none transition focus:border-[#FFC08A] focus:ring-2 focus:ring-[#FFC08A]/20";

export default function LoginPage() {
    const { login, loginWithOtp } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const redirectTo = location.state?.from?.pathname || "/workspace";

    const [authMode, setAuthMode] = useState("password");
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
            await login({ email: email.trim(), password });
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
            await loginWithOtp({ email: email.trim(), otp: otp.trim() });
            navigate(redirectTo, { replace: true });
        } catch (err) {
            setError(err.response?.data?.message || "Invalid or expired OTP.");
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <AuthLayout
            title="Welcome back"
            subtitle="Sign in with password, email OTP, or Google / GitHub."
        >
            {/* Segmented Mode Switch */}
            <div className="mb-5 grid grid-cols-2 gap-1 rounded-full border border-[#F3F0EA]/12 bg-[#060609]/65 p-1">
                <button
                    type="button"
                    onClick={() => {
                        setAuthMode("password");
                        setError("");
                        setInfo("");
                    }}
                    className={`rounded-full py-2 text-xs font-medium transition ${
                        authMode === "password"
                            ? "bg-[#F3F0EA] text-[#060609] shadow-sm"
                            : "text-[#F3F0EA]/65 hover:text-[#F3F0EA]"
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
                    className={`rounded-full py-2 text-xs font-medium transition ${
                        authMode === "otp"
                            ? "bg-[#F3F0EA] text-[#060609] shadow-sm"
                            : "text-[#F3F0EA]/65 hover:text-[#F3F0EA]"
                    }`}
                >
                    Email OTP
                </button>
            </div>

            {error && (
                <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-3 text-xs text-rose-200">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                    <span>{error}</span>
                </div>
            )}

            {info && (
                <div className="mb-4 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-3 text-xs text-emerald-200">
                    {info}
                </div>
            )}

            {authMode === "password" ? (
                <form onSubmit={handlePasswordLogin} className="space-y-4">
                    <div>
                        <label htmlFor="login-email" className="mb-1.5 block text-xs font-medium text-[#F3F0EA]/70">
                            Email address
                        </label>
                        <div className="relative">
                            <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#F3F0EA]/40" />
                            <input
                                id="login-email"
                                type="email"
                                required
                                autoComplete="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="you@example.com"
                                className={inputClasses}
                            />
                        </div>
                    </div>

                    <div>
                        <div className="mb-1.5 flex items-center justify-between">
                            <label htmlFor="login-password" className="block text-xs font-medium text-[#F3F0EA]/70">
                                Password
                            </label>
                            <Link to="/forgot-password" className="text-xs font-medium text-[#FFC08A] hover:underline">
                                Forgot password?
                            </Link>
                        </div>
                        <div className="relative">
                            <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#F3F0EA]/40" />
                            <input
                                id="login-password"
                                type={showPassword ? "text" : "password"}
                                required
                                autoComplete="current-password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className={`${inputClasses} pr-10`}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((prev) => !prev)}
                                className="absolute top-1/2 right-3 -translate-y-1/2 text-[#F3F0EA]/45 hover:text-[#F3F0EA]"
                                aria-label={showPassword ? "Hide password" : "Show password"}
                            >
                                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={submitting}
                        className="mt-2 flex h-11 w-full items-center justify-center rounded-full bg-[#F3F0EA] px-5 text-sm font-semibold text-[#060609] transition hover:scale-[1.015] hover:shadow-[0_0_28px_rgba(255,192,138,0.38)] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {submitting ? <Spinner size="sm" label="Signing in..." /> : "Sign In"}
                    </button>
                </form>
            ) : (
                <form onSubmit={otpSent ? handleVerifyOtp : handleSendOtp} className="space-y-4">
                    <div>
                        <label htmlFor="otp-email" className="mb-1.5 block text-xs font-medium text-[#F3F0EA]/70">
                            Email address
                        </label>
                        <div className="relative">
                            <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#F3F0EA]/40" />
                            <input
                                id="otp-email"
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                disabled={otpSent}
                                placeholder="you@example.com"
                                className={`${inputClasses} disabled:opacity-60`}
                            />
                        </div>
                    </div>

                    {otpSent && (
                        <div>
                            <div className="mb-1.5 flex items-center justify-between">
                                <label htmlFor="login-otp-code" className="block text-xs font-medium text-[#F3F0EA]/70">
                                    6-Digit OTP
                                </label>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setOtpSent(false);
                                        setOtp("");
                                        setInfo("");
                                    }}
                                    className="text-xs font-medium text-[#FFC08A] hover:underline"
                                >
                                    Change email
                                </button>
                            </div>
                            <div className="relative">
                                <KeyRound className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#FFC08A]" />
                                <input
                                    id="login-otp-code"
                                    type="text"
                                    inputMode="numeric"
                                    maxLength={6}
                                    required
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                                    placeholder="123456"
                                    className={`${inputClasses} font-mono tracking-[0.4em]`}
                                />
                            </div>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={submitting}
                        className="mt-2 flex h-11 w-full items-center justify-center rounded-full bg-[#F3F0EA] px-5 text-sm font-semibold text-[#060609] transition hover:scale-[1.015] hover:shadow-[0_0_28px_rgba(255,192,138,0.38)] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {submitting ? (
                            <Spinner size="sm" label={otpSent ? "Verifying OTP..." : "Sending OTP..."} />
                        ) : otpSent ? (
                            "Verify & Sign In"
                        ) : (
                            "Send Login OTP"
                        )}
                    </button>
                </form>
            )}

            <SocialAuthButtons onError={setError} />

            <p className="mt-6 text-center text-xs text-[#F3F0EA]/55">
                Don&apos;t have an account?{" "}
                <Link to="/register" className="font-medium text-[#FFC08A] hover:underline">
                    Create one
                </Link>
            </p>
        </AuthLayout>
    );
}
