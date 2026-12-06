import { AlertCircle, CheckCircle2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Spinner from "../../../shared/components/Spinner";
import AuthLayout from "../components/AuthLayout";
import { verifyEmailToken } from "../services/auth.api";

export default function VerifyEmailPage() {
    const [searchParams] = useSearchParams();
    const token = searchParams.get("token");
    const calledRef = useRef(false);

    const [status, setStatus] = useState(token ? "verifying" : "error");
    const [message, setMessage] = useState(
        token ? "Verifying your email address..." : "Missing verification token in URL."
    );

    useEffect(() => {
        if (!token || calledRef.current) return;
        calledRef.current = true;

        verifyEmailToken(token)
            .then((res) => {
                setStatus("success");
                setMessage(res.message || "Email verified successfully.");
            })
            .catch((err) => {
                setStatus("error");
                setMessage(
                    err.response?.data?.message || "Verification link is invalid or expired."
                );
            });
    }, [token]);

    return (
        <AuthLayout
            title="Email Verification"
            subtitle="Confirming your CodeReview.ai account"
        >
            {status === "verifying" && (
                <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center dark:border-white/10 dark:bg-black/30">
                    <Spinner size="lg" />
                    <p className="text-[14px] text-slate-600 dark:text-slate-300">{message}</p>
                </div>
            )}

            {status === "success" && (
                <div className="space-y-5">
                    <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-[13px] text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-200">
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        <div>
                            <p className="font-semibold text-emerald-900 dark:text-emerald-100">
                                {message}
                            </p>
                            <p className="mt-1 text-emerald-700/80 dark:text-emerald-200/80">
                                Your account is now verified. Sign in to launch your CodeReview Studio.
                            </p>
                        </div>
                    </div>

                    <Link
                        to="/login"
                        className="glow-btn inline-flex h-11 w-full items-center justify-center rounded-xl text-[15px] font-semibold text-white"
                    >
                        Continue to Sign In
                    </Link>
                </div>
            )}

            {status === "error" && (
                <div className="space-y-5">
                    <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-[13px] text-rose-700 dark:border-rose-400/30 dark:bg-rose-500/15 dark:text-rose-200">
                        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
                        <div>
                            <p className="font-semibold text-rose-900 dark:text-rose-100">
                                Verification failed
                            </p>
                            <p className="mt-1 text-rose-700/85 dark:text-rose-200/80">{message}</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <Link
                            to="/register"
                            className="glass-panel glass-panel-hover inline-flex h-11 items-center justify-center rounded-xl px-4 text-[13.5px] font-semibold text-slate-700 dark:text-slate-100"
                        >
                            Register Again
                        </Link>
                        <Link
                            to="/login"
                            className="glow-btn inline-flex h-11 items-center justify-center rounded-xl px-4 text-[13.5px] font-semibold text-white"
                        >
                            Sign In
                        </Link>
                    </div>
                </div>
            )}
        </AuthLayout>
    );
}
