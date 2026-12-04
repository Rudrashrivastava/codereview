import apiClient from "../../../shared/lib/axios";

export async function registerUser(payload) {
    const { data } = await apiClient.post("/api/auth/register", payload);
    return data;
}

export async function verifyRegistrationOtp(payload) {
    const { data } = await apiClient.post("/api/auth/verify-otp", payload);
    return data;
}

export async function resendRegistrationOtp(payload) {
    const { data } = await apiClient.post("/api/auth/resend-otp", payload);
    return data;
}

export async function loginUser(payload) {
    const { data } = await apiClient.post("/api/auth/login", payload);
    return data;
}

export async function sendLoginOtp(payload) {
    const { data } = await apiClient.post("/api/auth/login-otp/send", payload);
    return data;
}

export async function verifyLoginOtp(payload) {
    const { data } = await apiClient.post("/api/auth/login-otp/verify", payload);
    return data;
}

export async function forgotPasswordRequest(payload) {
    const { data } = await apiClient.post("/api/auth/forgot-password", payload);
    return data;
}

export async function resetPasswordWithOtp(payload) {
    const { data } = await apiClient.post("/api/auth/reset-password", payload);
    return data;
}

export async function getOAuthProviders() {
    const { data } = await apiClient.get("/api/auth/oauth/providers");
    return data.providers || { google: false, github: false };
}

export function getOAuthStartUrl(provider) {
    const base = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
    return `${base}/api/auth/${provider}`;
}

export async function getMe() {
    const { data } = await apiClient.get("/api/auth/get-me");
    return data;
}

export async function verifyEmailToken(token) {
    const { data } = await apiClient.get("/api/auth/verify-email", {
        params: { token },
    });
    return data;
}

export async function logoutUser() {
    const { data } = await apiClient.post("/api/auth/logout");
    return data;
}
