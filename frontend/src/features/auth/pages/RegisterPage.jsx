import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, CheckCircle2, Eye, EyeOff, KeyRound, Lock, Mail, User } from "lucide-react";
import AuthLayout from "../components/AuthLayout";
import SocialAuthButtons from "../components/SocialAuthButtons";
import { useAuth } from "../hooks/useAuth";
import { resendRegistrationOtp } from "../services/auth.api";
import Spinner from "../../../shared/components/Spinner";

const inputClasses =
    "w-full rounded-xl border border-[#F3F0EA]/14 bg-[#060609]/70 py-2.5 pr-4 pl-10 text-sm text-[#F3F0EA] placeholder-[#F3F0EA]/35 outline-none transition focus:border-[#FFC08A] focus:ring-2 focus:ring-[#FFC08A]/20";

export default function RegisterPage() {
    const { register, verifyOtpAndSignIn } = useAuth();
    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [otp, setOtp] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const [error, setError] = useState("");
    const [info, setInfo] = useState("");
    const [successData, setSuccessData] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [resending, setResending] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setInfo("");
        setSubmitting(true);

        try {
            const res = await register({
                username: username.trim(),
                email: email.trim(),
                password,
            });
            setSuccessData(res);
        } catch (err) {
            setError(err.response?.data?.message || "Registration failed. Please try again.");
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
            await verifyOtpAndSignIn({
                email: successData.user?.email || email.trim(),
                otp: otp.trim(),
            });
            navigate("/workspace", { replace: true });
        } catch (err) {
            setError(err.response?.data?.message || "Invalid or expired OTP.");
        } finally {
            setSubmitting(false);
        }
    }

    async function handleResendOtp() {
        setError("");
        setInfo("");
        setResending(true);
        try {
            const res = await resendRegistrationOtp({ email: successData.user?.email || email.trim() });
            setInfo(res.message || "A new OTP has been sent.");
        } catch (err) {
            setError(err.response?.data?.message || "Failed to resend OTP.");
        } finally {
            setResending(false);
        }
    }

    if (successData) {
        return (
            <AuthLayout
                title="Verify with OTP"
                subtitle="Enter the 6-digit code sent to your email."
            >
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

                <div className="mb-5 rounded-2xl border border-[#FFC08A]/30 bg-[#FFC08A]/10 p-4 text-xs text-[#F3F0EA]">
                    <div className="flex items-start gap-3">
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#FFC08A]" />
                        <div className="space-y-1">
                            <p className="font-medium">{successData.message}</p>
                            <p className="text-[#F3F0EA]/65">
                                Email: <span className="font-semibold text-[#FFC08A]">{successData.user?.email}</span>
                            </p>
                        </div>
                    </div>
                </div>

                {successData.requiresOtpVerification ? (
                    <form onSubmit={handleVerifyOtp} className="space-y-4">
                        <div>
                            <div className="mb-1.5 flex items-center justify-between">
                                <label htmlFor="reg-otp" className="block text-xs font-medium text-[#F3F0EA]/70">
                                    6-Digit Verification OTP
                                </label>
                                <button
                                    type="button"
                                    onClick={handleResendOtp}
                                    disabled={resending}
                                    className="text-xs font-medium text-[#FFC08A] hover:underline disabled:opacity-50"
                                >
                                    {resending ? "Resending..." : "Resend OTP"}
                                </button>
                            </div>
                            <div className="relative">
                                <KeyRound className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#FFC08A]" />
                                <input
                                    id="reg-otp"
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

                        <button
                            type="submit"
                            disabled={submitting}
                            className="flex h-11 w-full items-center justify-center rounded-full bg-[#F3F0EA] px-5 text-sm font-semibold text-[#060609] transition hover:scale-[1.015] hover:shadow-[0_0_28px_rgba(255,192,138,0.38)] disabled:opacity-60"
                        >
                            {submitting ? <Spinner size="sm" label="Verifying..." /> : "Verify OTP & Open Studio"}
                        </button>
                    </form>
                ) : (
                    <Link
                        to="/login"
                        className="flex h-11 w-full items-center justify-center rounded-full bg-[#F3F0EA] px-5 text-sm font-semibold text-[#060609] transition hover:scale-[1.015]"
                    >
                        Go to Sign In
                    </Link>
                )}
            </AuthLayout>
        );
    }

    return (
        <AuthLayout
            title="Create your account"
            subtitle="Register with OTP verification or Google / GitHub."
        >
            {error && (
                <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-3 text-xs text-rose-200">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                    <span>{error}</span>
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label htmlFor="reg-username" className="mb-1.5 block text-xs font-medium text-[#F3F0EA]/70">
                        Username
                    </label>
                    <div className="relative">
                        <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#F3F0EA]/40" />
                        <input
                            id="reg-username"
                            type="text"
                            required
                            minLength={3}
                            maxLength={30}
                            autoComplete="username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="rudra_dev"
                            className={inputClasses}
                        />
                    </div>
                </div>

                <div>
                    <label htmlFor="reg-email" className="mb-1.5 block text-xs font-medium text-[#F3F0EA]/70">
                        Email address
                    </label>
                    <div className="relative">
                        <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#F3F0EA]/40" />
                        <input
                            id="reg-email"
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
                    <label htmlFor="reg-password" className="mb-1.5 block text-xs font-medium text-[#F3F0EA]/70">
                        Password
                    </label>
                    <div className="relative">
                        <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#F3F0EA]/40" />
                        <input
                            id="reg-password"
                            type={showPassword ? "text" : "password"}
                            required
                            minLength={6}
                            autoComplete="new-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Minimum 6 characters"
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
                    {submitting ? <Spinner size="sm" label="Creating account..." /> : "Create Account"}
                </button>
            </form>

            <SocialAuthButtons onError={setError} />

            <p className="mt-6 text-center text-xs text-[#F3F0EA]/55">
                Already have an account?{" "}
                <Link to="/login" className="font-medium text-[#FFC08A] hover:underline">
                    Sign in
                </Link>
            </p>
        </AuthLayout>
    );
}
