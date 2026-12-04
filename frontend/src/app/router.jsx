import { Navigate, Route, Routes } from "react-router-dom";
import {
    ForgotPasswordPage,
    LoginPage,
    ProtectedRoute,
    PublicRoute,
    RegisterPage,
    VerifyEmailPage,
} from "../features/auth";
import { HomePage } from "../features/landing";
import { WorkspacePage } from "../features/review";

export default function AppRouter() {
    return (
        <Routes>
            {/* Public Editorial Landing Page */}
            <Route path="/" element={<HomePage />} />

            {/* Public auth routes (redirect to /workspace if already logged in) */}
            <Route element={<PublicRoute />}>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            </Route>

            {/* Email verification route */}
            <Route path="/verify-email" element={<VerifyEmailPage />} />

            {/* Protected CodeReview Studio Workspace */}
            <Route element={<ProtectedRoute />}>
                <Route path="/workspace" element={<WorkspacePage />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}
