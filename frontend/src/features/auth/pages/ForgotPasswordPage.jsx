import { useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, CheckCircle2, KeyRound, Lock, Mail } from "lucide-react";
import AuthLayout from "../components/AuthLayout";
import { forgotPasswordRequest, resetPasswordWithOtp } from "../services/auth.api";
import Spinner from "../../../shared/components/Spinner";

const inputClasses =
    "w-full rounded-xl border border-[#F3F0EA]/14 bg-[#060609]/70 py-2.5 pr-4 pl-10 text-sm text-[#F3F0EA] placeholder-[#F3F0EA]/35 outline-none transition focus:border-[#FFC08A] focus:ring-2 focus:ring-[#FFC08A]/20";

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [step, setStep] = useState("email");
    const [error, setError] = useState("");
    const [info, setInfo] = useState("");
    const [submitting, setSubmitting] = useState(false);

    async function handleSendOtp(e) {
        e.preventDefault();
        setError("");
        setInfo("");
        setSubmitting(true);

        try {
            const res = await forgotPasswordRequest({ email: email.trim() });
            setStep("reset");
            setInfo(res.message || "Reset OTP sent to your email.");
        } catch (err) {
            setError(err.response?.data?.message || "Unable to send reset OTP.");
        } finally {
            setSubmitting(false);
        }
    }

    async function handleResetPassword(e) {
        e.preventDefault();
        setError("");
        setInfo("");
        setSubmitting(true);

        try {
            const res = await resetPasswordWithOtp({
                email: email.trim(),
                otp: otp.trim(),
                newPassword,
            });
            setStep("done");
            setInfo(res.message || "Password reset successful.");
        } catch (err) {
            setError(err.response?.data?.message || "Failed to reset password.");
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <AuthLayout
            title="Reset your password"
            subtitle="Recover your CodeReview account with a 6-digit email OTP."
        >
            {error && (
                <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-3 text-xs text-rose-200">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                    <span>{error}</span>
                </div>
            )}

            {info && step !== "done" && (
                <div className="mb-4 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-3 text-xs text-emerald-200">
                    {info}
                </div>
            )}

            {step === "email" && (
                <form onSubmit={handleSendOtp} className="space-y-4">
                    <div>
                        <label htmlFor="fp-email" className="mb-1.5 block text-xs font-medium text-[#F3F0EA]/70">
                            Registered Email address
                        </label>
                        <div className="relative">
                            <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#F3F0EA]/40" />
                            <input
                                id="fp-email"
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="you@example.com"
                                className={inputClasses}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={submitting}
                        className="flex h-11 w-full items-center justify-center rounded-full bg-[#F3F0EA] px-5 text-sm font-semibold text-[#060609] transition hover:scale-[1.015] hover:shadow-[0_0_28px_rgba(255,192,138,0.38)] disabled:opacity-60"
                    >
                        {submitting ? <Spinner size="sm" label="Sending OTP..." /> : "Send Reset OTP"}
                    </button>
                </form>
            )}

            {step === "reset" && (
                <form onSubmit={handleResetPassword} className="space-y-4">
                    <div>
                        <label htmlFor="fp-otp" className="mb-1.5 block text-xs font-medium text-[#F3F0EA]/70">
                            6-Digit OTP
                        </label>
                        <div className="relative">
                            <KeyRound className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#FFC08A]" />
                            <input
                                id="fp-otp"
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

                    <div>
                        <label htmlFor="fp-pass" className="mb-1.5 block text-xs font-medium text-[#F3F0EA]/70">
                            New Password
                        </label>
                        <div className="relative">
                            <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#F3F0EA]/40" />
                            <input
                                id="fp-pass"
                                type="password"
                                minLength={6}
                                required
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                placeholder="Minimum 6 characters"
                                className={inputClasses}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={submitting}
                        className="flex h-11 w-full items-center justify-center rounded-full bg-[#F3F0EA] px-5 text-sm font-semibold text-[#060609] transition hover:scale-[1.015] hover:shadow-[0_0_28px_rgba(255,192,138,0.38)] disabled:opacity-60"
                    >
                        {submitting ? <Spinner size="sm" label="Updating..." /> : "Reset Password"}
                    </button>
                </form>
            )}

            {step === "done" && (
                <div className="space-y-5">
                    <div className="flex items-start gap-3 rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-4 text-xs text-emerald-200">
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                        <span>{info}</span>
                    </div>

                    <Link
                        to="/login"
                        className="flex h-11 w-full items-center justify-center rounded-full bg-[#F3F0EA] px-5 text-sm font-semibold text-[#060609] transition hover:scale-[1.015]"
                    >
                        Sign In with New Password
                    </Link>
                </div>
            )}

            <p className="mt-6 text-center text-xs text-[#F3F0EA]/55">
                Remembered your password?{" "}
                <Link to="/login" className="font-medium text-[#FFC08A] hover:underline">
                    Back to Sign In
                </Link>
            </p>
        </AuthLayout>
    );
}
