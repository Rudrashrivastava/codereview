import express from "express";
import rateLimit from "express-rate-limit";

import {
    register,
    verifyOtp,
    resendOtp,
    login,
    sendLoginOtp,
    verifyLoginOtp,
    forgotPassword,
    resetPassword,
    getOAuthProviders,
    googleAuth,
    googleCallback,
    githubAuth,
    githubCallback,
    refreshTokens,
    logout,
    getMe,
    verifyEmail,
} from "../controller/auth.controller.js";

import {
    registerValidator,
    loginValidator,
    emailOnlyValidator,
    otpVerifyValidator,
    resetPasswordValidator,
} from "../validators/auth.validator.js";

import { authUser } from "../middleware/auth.middleware.js";

const router = express.Router();

// =====================================================
// RATE LIMITERS
// =====================================================

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 15,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: "Too many login attempts. Try again in 15 minutes." },
});

const registerLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: "Too many registration attempts. Try again in 1 hour." },
});

const otpLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 15,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: "Too many OTP requests. Try again in 15 minutes." },
});

const refreshLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: "Too many refresh attempts. Please log in again." },
});

// =====================================================
// ROUTES
// =====================================================

// REGISTER & OTP VERIFICATION — Public
router.post("/register", registerLimiter, registerValidator, register);
router.post("/verify-otp", otpLimiter, otpVerifyValidator, verifyOtp);
router.post("/resend-otp", otpLimiter, emailOnlyValidator, resendOtp);
router.get("/verify-email", verifyEmail);

// PASSWORD LOGIN — Public
router.post("/login", loginLimiter, loginValidator, login);

// OTP LOGIN — Public
router.post("/login-otp/send", otpLimiter, emailOnlyValidator, sendLoginOtp);
router.post("/login-otp/verify", otpLimiter, otpVerifyValidator, verifyLoginOtp);

// FORGOT & RESET PASSWORD (OTP) — Public
router.post("/forgot-password", otpLimiter, emailOnlyValidator, forgotPassword);
router.post("/reset-password", otpLimiter, resetPasswordValidator, resetPassword);

// OAUTH 2.0 (GOOGLE & GITHUB) — Public
router.get("/oauth/providers", getOAuthProviders);
router.get("/google", googleAuth);
router.get("/google/callback", googleCallback);
router.get("/github", githubAuth);
router.get("/github/callback", githubCallback);

// TOKEN REFRESH & SESSION — Public/Private
router.post("/refresh", refreshLimiter, refreshTokens);
router.get("/get-me", authUser, getMe);
router.post("/logout", authUser, logout);

export default router;
