import rateLimit, { ipKeyGenerator } from "express-rate-limit";
import crypto from "crypto";

function getSafeIp(req) {
    return ipKeyGenerator(req.ip || "127.0.0.1");
}

function getNormalizedEmail(req) {
    return typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
}

function createLimiter({ windowMs, max, keyGenerator, message }) {
    return rateLimit({
        windowMs,
        max,
        standardHeaders: true,
        legacyHeaders: false,
        keyGenerator,
        message: { success: false, message },
    });
}

// =====================================================
// CAMPUS-SCALE RATE LIMITERS (Supports 700-1000+ users on shared WiFi/NAT)
// =====================================================

// Global IP safety net for all /api routes (10,000 req / 15 min per IP)
export const apiBurstLimiter = createLimiter({
    windowMs: 15 * 60 * 1000,
    max: 10000,
    keyGenerator: (req) => getSafeIp(req),
    message: "Server is busy due to unusual traffic. Please try again in a few minutes.",
});

// Login: 15 attempts per 15 min per (email + IP) + 1500 per IP campus guard
export const loginAccountLimiter = createLimiter({
    windowMs: 15 * 60 * 1000,
    max: 15,
    keyGenerator: (req) => `login:${getNormalizedEmail(req) || getSafeIp(req)}:${getSafeIp(req)}`,
    message: "Too many login attempts for this account. Try again in 15 minutes.",
});

export const loginIpGuard = createLimiter({
    windowMs: 15 * 60 * 1000,
    max: 1500,
    keyGenerator: (req) => `login_ip:${getSafeIp(req)}`,
    message: "Too many login requests from this network. Please wait a moment.",
});

// Register: 6 attempts per hour per (email + IP) + 1500 per hour per IP
export const registerAccountLimiter = createLimiter({
    windowMs: 60 * 60 * 1000,
    max: 6,
    keyGenerator: (req) => `reg:${getNormalizedEmail(req) || getSafeIp(req)}:${getSafeIp(req)}`,
    message: "Too many registration attempts for this email. Try again in 1 hour.",
});

export const registerIpGuard = createLimiter({
    windowMs: 60 * 60 * 1000,
    max: 1500,
    keyGenerator: (req) => `reg_ip:${getSafeIp(req)}`,
    message: "Too many registrations from this network. Please try again shortly.",
});

// OTP Send/Verify/Reset: 10 per 15 min per (email + IP) + 1500 per IP
export const otpAccountLimiter = createLimiter({
    windowMs: 15 * 60 * 1000,
    max: 10,
    keyGenerator: (req) => `otp:${getNormalizedEmail(req) || getSafeIp(req)}:${getSafeIp(req)}`,
    message: "Too many OTP requests for this email. Try again in 15 minutes.",
});

export const otpIpGuard = createLimiter({
    windowMs: 15 * 60 * 1000,
    max: 1500,
    keyGenerator: (req) => `otp_ip:${getSafeIp(req)}`,
    message: "Too many OTP requests from this network. Please wait a moment.",
});

// Token Refresh: 30 per 15 min per session token (supports 1000+ concurrent users on 1 IP)
export const refreshLimiter = createLimiter({
    windowMs: 15 * 60 * 1000,
    max: 3000,
    keyGenerator: (req) => {
        const token = req.cookies?.refreshToken;
        if (token) {
            return `ref:${crypto.createHash("sha256").update(token).digest("hex").slice(0, 16)}`;
        }
        return `ref_ip:${getSafeIp(req)}`;
    },
    message: "Too many refresh attempts. Please log in again.",
});

// AI Code Review: 40 reviews per 15 min per authenticated student
export const aiReviewLimiter = createLimiter({
    windowMs: 15 * 60 * 1000,
    max: 40,
    keyGenerator: (req) => (req.user?.id ? `ai_user:${req.user.id}` : `ai_ip:${getSafeIp(req)}`),
    message: "You have reached your AI review limit (40 per 15 min). Please wait a few minutes.",
});
