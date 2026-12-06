import { motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Eye, EyeOff, KeyRound, Lock, Mail } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import Spinner from "../../../shared/components/Spinner";
import AuthLayout from "../components/AuthLayout";
import { forgotPasswordRequest, resetPasswordWithOtp } from "../services/auth.api";

const inputBase =
    "app-input w-full py-2.5 pl-10 pr-10 rounded-xl text-[14.5px] outline-none";

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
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
            backTo="/login"
            backLabel="Back to Sign In"
            title="Reset Password"
            subtitle="Recover your CodeReview.ai account with a 6-digit email OTP"
        >
            {error && (
                <div className="mb-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[13px] font-medium text-rose-600 dark:border-rose-400/30 dark:bg-rose-500/15 dark:text-rose-300">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            {info && step !== "done" && (
                <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-[13px] font-medium text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>{info}</span>
                </div>
            )}

            {step === "email" && (
                <form onSubmit={handleSendOtp} className="space-y-4">
                    <div>
                        <label
                            htmlFor="fp-email"
                            className="mb-1 block text-[13px] font-medium text-slate-700 dark:text-slate-300"
                        >
                            Registered Email Address
                        </label>
                        <div className="relative">
                            <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            <input
                                id="fp-email"
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="alex@example.com"
                                className={inputBase}
                            />
                        </div>
                    </div>

                    <motion.button
                        type="submit"
                        disabled={submitting}
                        whileHover={{ scale: 1.015 }}
                        whileTap={{ scale: 0.985 }}
                        className="glow-btn inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-xl text-[15px] font-semibold text-white disabled:opacity-60"
                    >
                        {submitting ? <Spinner size="sm" label="Sending OTP..." /> : "Send Reset OTP"}
                    </motion.button>
                </form>
            )}

            {step === "reset" && (
                <form onSubmit={handleResetPassword} className="space-y-4">
                    <div>
                        <label
                            htmlFor="fp-otp"
                            className="mb-1 block text-[13px] font-medium text-slate-700 dark:text-slate-300"
                        >
                            6-Digit OTP
                        </label>
                        <div className="relative">
                            <KeyRound className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-indigo-500 dark:text-purple-300" />
                            <input
                                id="fp-otp"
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

                    <div>
                        <label
                            htmlFor="fp-pass"
                            className="mb-1 block text-[13px] font-medium text-slate-700 dark:text-slate-300"
                        >
                            New Password
                        </label>
                        <div className="relative">
                            <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            <input
                                id="fp-pass"
                                type={showPassword ? "text" : "password"}
                                minLength={6}
                                required
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                placeholder="Minimum 6 characters"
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
                        className="glow-btn inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-xl text-[15px] font-semibold text-white disabled:opacity-60"
                    >
                        {submitting ? <Spinner size="sm" label="Updating..." /> : "Reset Password"}
                    </motion.button>
                </form>
            )}

            {step === "done" && (
                <div className="space-y-5">
                    <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-[13px] text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-200">
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        <span>{info}</span>
                    </div>

                    <Link
                        to="/login"
                        className="glow-btn inline-flex h-11 w-full items-center justify-center rounded-xl text-[15px] font-semibold text-white"
                    >
                        Sign In with New Password
                    </Link>
                </div>
            )}

            <p className="mt-6 text-center text-[13px] text-slate-500 dark:text-slate-400">
                Remembered your password?{" "}
                <Link
                    to="/login"
                    className="font-semibold text-indigo-600 hover:underline dark:text-purple-300"
                >
                    Back to Sign In
                </Link>
            </p>
        </AuthLayout>
    );
}
