import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import AuthLayout from "../components/AuthLayout";
import { verifyEmailToken } from "../services/auth.api";
import Spinner from "../../../shared/components/Spinner";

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
                setMessage(err.response?.data?.message || "Verification link is invalid or expired.");
            });
    }, [token]);

    return (
        <AuthLayout
            title="Email verification"
            subtitle="Confirming your CodeReview account."
        >
            {status === "verifying" && (
                <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-[#F3F0EA]/12 bg-[#060609]/60 p-8 text-center">
                    <Spinner size="lg" />
                    <p className="text-sm text-[#F3F0EA]/75">{message}</p>
                </div>
            )}

            {status === "success" && (
                <div className="space-y-6">
                    <div className="flex items-start gap-3 rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-4 text-xs text-emerald-200">
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                        <div>
                            <p className="font-medium text-emerald-100">{message}</p>
                            <p className="mt-1 text-emerald-200/75">
                                Your account is now verified. Sign in to launch your CodeReview Studio.
                            </p>
                        </div>
                    </div>

                    <Link
                        to="/login"
                        className="flex h-11 w-full items-center justify-center rounded-full bg-[#F3F0EA] px-5 text-sm font-semibold text-[#060609] transition hover:scale-[1.015]"
                    >
                        Continue to Sign In
                    </Link>
                </div>
            )}

            {status === "error" && (
                <div className="space-y-6">
                    <div className="flex items-start gap-3 rounded-2xl border border-rose-500/35 bg-rose-500/10 p-4 text-xs text-rose-200">
                        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
                        <div>
                            <p className="font-medium text-rose-100">Verification failed</p>
                            <p className="mt-1 text-rose-200/75">{message}</p>
                        </div>
                    </div>

                    <div className="flex gap-3">
                        <Link
                            to="/register"
                            className="flex h-11 flex-1 items-center justify-center rounded-full border border-[#F3F0EA]/20 px-4 text-xs font-medium text-[#F3F0EA] transition hover:border-[#FFC08A]/50"
                        >
                            Register Again
                        </Link>
                        <Link
                            to="/login"
                            className="flex h-11 flex-1 items-center justify-center rounded-full bg-[#F3F0EA] px-4 text-xs font-semibold text-[#060609] transition hover:scale-[1.015]"
                        >
                            Sign In
                        </Link>
                    </div>
                </div>
            )}
        </AuthLayout>
    );
}
