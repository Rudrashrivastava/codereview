import { motion } from "framer-motion";
import {
    AlertCircle,
    AtSign,
    CheckCircle2,
    Eye,
    EyeOff,
    KeyRound,
    Lock,
    Mail,
    UserPlus,
} from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Spinner from "../../../shared/components/Spinner";
import { useToast } from "../../../shared/components/useToast";
import AuthLayout from "../components/AuthLayout";
import SocialAuthButtons from "../components/SocialAuthButtons";
import { useAuth } from "../hooks/useAuth";
import { resendRegistrationOtp } from "../services/auth.api";

const inputBase =
    "app-input w-full py-2.5 pl-10 pr-10 rounded-xl text-[14.5px] outline-none";

export default function RegisterPage() {
    const { register, verifyOtpAndSignIn } = useAuth();
    const { showToast } = useToast();
    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [otp, setOtp] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [error, setError] = useState("");
    const [info, setInfo] = useState("");
    const [successData, setSuccessData] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [resending, setResending] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setInfo("");

        if (confirmPassword !== password) {
            setError("Passwords do not match.");
            return;
        }

        setSubmitting(true);

        try {
            const res = await register({
                username: username.trim(),
                email: email.trim(),
                password,
            });
            setSuccessData(res);
            showToast({
                title: "Verification Required",
                message: "Enter the 6-digit OTP sent to your email to activate your account.",
                type: "info",
            });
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
            showToast({
                title: "Welcome to CodeReview.ai!",
                message: "Your account is verified and your studio is ready.",
                type: "success",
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
            const res = await resendRegistrationOtp({
                email: successData.user?.email || email.trim(),
            });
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
                title="Verify Your Email"
                subtitle="Enter the 6-digit verification code sent to your inbox"
            >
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

                <div className="mb-5 rounded-2xl border border-indigo-200 bg-indigo-50/80 p-4 text-[13px] text-slate-700 dark:border-purple-400/30 dark:bg-purple-500/15 dark:text-slate-200">
                    <div className="flex items-start gap-3">
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600 dark:text-purple-300" />
                        <div className="space-y-1">
                            <p className="font-semibold text-slate-900 dark:text-white">
                                {successData.message}
                            </p>
                            <p className="text-slate-600 dark:text-slate-300">
                                Email:{" "}
                                <span className="font-semibold text-indigo-600 dark:text-purple-300">
                                    {successData.user?.email}
                                </span>
                            </p>
                        </div>
                    </div>
                </div>

                {successData.requiresOtpVerification ? (
                    <form onSubmit={handleVerifyOtp} className="space-y-4">
                        <div>
                            <div className="mb-1 flex items-center justify-between">
                                <label
                                    htmlFor="reg-otp"
                                    className="block text-[13px] font-medium text-slate-700 dark:text-slate-300"
                                >
                                    6-Digit Verification OTP
                                </label>
                                <button
                                    type="button"
                                    onClick={handleResendOtp}
                                    disabled={resending}
                                    className="cursor-pointer text-[12.5px] font-medium text-indigo-600 hover:underline disabled:opacity-50 dark:text-purple-300"
                                >
                                    {resending ? "Resending..." : "Resend OTP"}
                                </button>
                            </div>
                            <div className="relative">
                                <KeyRound className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-indigo-500 dark:text-purple-300" />
                                <input
                                    id="reg-otp"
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

                        <motion.button
                            type="submit"
                            disabled={submitting}
                            whileHover={{ scale: 1.015 }}
                            whileTap={{ scale: 0.985 }}
                            className="glow-btn inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-xl text-[15px] font-semibold text-white disabled:opacity-60"
                        >
                            {submitting ? (
                                <Spinner size="sm" label="Verifying..." />
                            ) : (
                                "Verify OTP & Open Studio"
                            )}
                        </motion.button>
                    </form>
                ) : (
                    <Link
                        to="/login"
                        className="glow-btn inline-flex h-11 w-full items-center justify-center rounded-xl text-[15px] font-semibold text-white"
                    >
                        Go to Sign In
                    </Link>
                )}
            </AuthLayout>
        );
    }

    return (
        <AuthLayout
            activeTab="register"
            title="Create Your Account"
            subtitle="Register with email OTP verification or Google / GitHub"
        >
            {error && (
                <div className="mb-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[13px] font-medium text-rose-600 dark:border-rose-400/30 dark:bg-rose-500/15 dark:text-rose-300">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label
                        htmlFor="reg-username"
                        className="mb-1 block text-[13px] font-medium text-slate-700 dark:text-slate-300"
                    >
                        Username
                    </label>
                    <div className="relative">
                        <AtSign className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                            id="reg-username"
                            type="text"
                            required
                            minLength={3}
                            maxLength={30}
                            autoComplete="username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="alex_codes"
                            className={inputBase}
                        />
                    </div>
                </div>

                <div>
                    <label
                        htmlFor="reg-email"
                        className="mb-1 block text-[13px] font-medium text-slate-700 dark:text-slate-300"
                    >
                        Email Address
                    </label>
                    <div className="relative">
                        <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                            id="reg-email"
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
                    <label
                        htmlFor="reg-password"
                        className="mb-1 block text-[13px] font-medium text-slate-700 dark:text-slate-300"
                    >
                        Password
                    </label>
                    <div className="relative">
                        <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                            id="reg-password"
                            type={showPassword ? "text" : "password"}
                            required
                            minLength={6}
                            autoComplete="new-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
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

                <div>
                    <label
                        htmlFor="reg-confirm-password"
                        className="mb-1 block text-[13px] font-medium text-slate-700 dark:text-slate-300"
                    >
                        Confirm Password
                    </label>
                    <div className="relative">
                        <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                            id="reg-confirm-password"
                            type={showConfirmPassword ? "text" : "password"}
                            required
                            minLength={6}
                            autoComplete="new-password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Re-enter your password"
                            className={inputBase}
                        />
                        <button
                            type="button"
                            onClick={() => setShowConfirmPassword((prev) => !prev)}
                            aria-label={
                                showConfirmPassword ? "Hide confirm password" : "Show confirm password"
                            }
                            className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer rounded-lg p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white"
                        >
                            {showConfirmPassword ? (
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
                        <Spinner size="sm" label="Creating account..." />
                    ) : (
                        <>
                            <UserPlus className="h-4 w-4" />
                            <span>Create Account</span>
                        </>
                    )}
                </motion.button>
            </form>

            <SocialAuthButtons onError={setError} />

            <p className="mt-6 text-center text-[13px] text-slate-500 dark:text-slate-400">
                Already have an account?{" "}
                <Link
                    to="/login"
                    className="font-semibold text-indigo-600 hover:underline dark:text-purple-300"
                >
                    Sign In
                </Link>
            </p>
        </AuthLayout>
    );
}
