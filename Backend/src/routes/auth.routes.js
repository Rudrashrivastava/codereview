import express from "express";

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
import {
    loginAccountLimiter,
    loginIpGuard,
    otpAccountLimiter,
    otpIpGuard,
    refreshLimiter,
    registerAccountLimiter,
    registerIpGuard,
} from "../middleware/rateLimit.middleware.js";

const router = express.Router();

// REGISTER & OTP VERIFICATION — Public
router.post("/register", registerIpGuard, registerAccountLimiter, registerValidator, register);
router.post("/verify-otp", otpIpGuard, otpAccountLimiter, otpVerifyValidator, verifyOtp);
router.post("/resend-otp", otpIpGuard, otpAccountLimiter, emailOnlyValidator, resendOtp);
router.get("/verify-email", verifyEmail);

// PASSWORD LOGIN — Public
router.post("/login", loginIpGuard, loginAccountLimiter, loginValidator, login);

// OTP LOGIN — Public
router.post("/login-otp/send", otpIpGuard, otpAccountLimiter, emailOnlyValidator, sendLoginOtp);
router.post("/login-otp/verify", otpIpGuard, otpAccountLimiter, otpVerifyValidator, verifyLoginOtp);

// FORGOT & RESET PASSWORD (OTP) — Public
router.post("/forgot-password", otpIpGuard, otpAccountLimiter, emailOnlyValidator, forgotPassword);
router.post("/reset-password", otpIpGuard, otpAccountLimiter, resetPasswordValidator, resetPassword);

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
