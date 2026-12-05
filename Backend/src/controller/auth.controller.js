import crypto from "crypto";
import userModel from "../model/user.model.js";
import jwt from "jsonwebtoken";
import { sendEmail } from "../services/mail.service.js";

const ACCESS_TOKEN_EXPIRY = "15m";
const REFRESH_TOKEN_EXPIRY = "7d";
const REFRESH_TOKEN_EXPIRY_MS = 7 * 24 * 60 * 60 * 1000;
const OTP_EXPIRY_MS = 10 * 60 * 1000; // 10 minutes
const MAX_OTP_ATTEMPTS = 5;

function getAccessTokenSecret() {
    return process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET;
}

function getRefreshTokenSecret() {
    return process.env.JWT_REFRESH_SECRET || `${process.env.JWT_SECRET}_refresh`;
}

function resolveFrontendUrl(req) {
    let frontendUrl = req.headers.origin || `${req.protocol}://${req.get("host")}`;
    if (
        process.env.FRONTEND_URL &&
        (!frontendUrl || frontendUrl.includes("localhost") || frontendUrl.includes("127.0.0.1"))
    ) {
        frontendUrl = process.env.FRONTEND_URL;
    }
    return frontendUrl.replace(/\/$/, "");
}

function resolveBackendUrl(req) {
    const requestHost = req.get("host") || "";
    const requestOrigin = `${req.protocol}://${requestHost}`.replace(/\/$/, "");
    const envUrl = process.env.BACKEND_URL?.replace(/\/$/, "");

    if (!envUrl) {
        return requestOrigin;
    }

    const isEnvLocal = envUrl.includes("localhost") || envUrl.includes("127.0.0.1");
    const isReqLocal = requestHost.includes("localhost") || requestHost.includes("127.0.0.1");
    if (isEnvLocal && requestHost && !isReqLocal) {
        return requestOrigin;
    }

    return envUrl;
}

function generateAccessToken(user) {
    return jwt.sign(
        {
            id: user._id.toString(),
            username: user.username,
            role: user.role || "user",
        },
        getAccessTokenSecret(),
        { expiresIn: ACCESS_TOKEN_EXPIRY }
    );
}

function generateRefreshToken(user, existingFamilyId = null) {
    const familyId = existingFamilyId || crypto.randomUUID();
    const token = jwt.sign(
        {
            id: user._id.toString(),
            familyId,
            jti: crypto.randomUUID(),
        },
        getRefreshTokenSecret(),
        { expiresIn: REFRESH_TOKEN_EXPIRY }
    );
    return { token, familyId };
}

function hashValue(rawValue) {
    return crypto.createHash("sha256").update(String(rawValue)).digest("hex");
}

function createOtpPayload() {
    const otp = crypto.randomInt(100000, 1000000).toString();
    return {
        otp,
        record: {
            codeHash: hashValue(otp),
            expiresAt: new Date(Date.now() + OTP_EXPIRY_MS),
            attempts: 0,
        },
    };
}

async function verifyUserOtp(user, otpField, rawOtp) {
    const otpEntry = user[otpField];
    if (!otpEntry?.codeHash || !otpEntry?.expiresAt) {
        return { ok: false, status: 400, message: "No active OTP found. Please request a new OTP." };
    }

    if (new Date(otpEntry.expiresAt).getTime() < Date.now()) {
        user[otpField] = { codeHash: null, expiresAt: null, attempts: 0 };
        await user.save();
        return { ok: false, status: 400, message: "OTP has expired. Please request a new one." };
    }

    if ((otpEntry.attempts || 0) >= MAX_OTP_ATTEMPTS) {
        user[otpField] = { codeHash: null, expiresAt: null, attempts: 0 };
        await user.save();
        return { ok: false, status: 429, message: "Too many wrong attempts. Please request a new OTP." };
    }

    const incomingHash = hashValue(rawOtp.trim());
    if (incomingHash !== otpEntry.codeHash) {
        user[otpField].attempts = (otpEntry.attempts || 0) + 1;
        await user.save();
        const remaining = Math.max(0, MAX_OTP_ATTEMPTS - user[otpField].attempts);
        return {
            ok: false,
            status: 400,
            message: `Invalid OTP code. ${remaining} attempt(s) remaining.`,
        };
    }

    user[otpField] = { codeHash: null, expiresAt: null, attempts: 0 };
    return { ok: true };
}

function setAuthCookies(res, accessToken, refreshToken) {
    const isProd = process.env.NODE_ENV === "production";

    res.cookie("accessToken", accessToken, {
        httpOnly: true,
        secure: isProd,
        sameSite: isProd ? "none" : "lax",
        maxAge: 15 * 60 * 1000,
    });

    res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: isProd,
        sameSite: isProd ? "none" : "lax",
        maxAge: REFRESH_TOKEN_EXPIRY_MS,
        path: "/api/auth",
    });
}

function clearAuthCookies(res) {
    const isProd = process.env.NODE_ENV === "production";
    const opts = {
        httpOnly: true,
        secure: isProd,
        sameSite: isProd ? "none" : "lax",
    };

    res.clearCookie("accessToken", opts);
    res.clearCookie("refreshToken", { ...opts, path: "/api/auth" });
}

async function issueSessionForUser(req, res, user) {
    const accessToken = generateAccessToken(user);
    const { token: rawRefreshToken, familyId } = generateRefreshToken(user);
    const refreshTokenHash = hashValue(rawRefreshToken);

    const userAgent = req.headers["user-agent"] || "";
    const ipAddress = req.ip || req.headers["x-forwarded-for"] || "";

    user.refreshTokens = (user.refreshTokens || []).filter(
        (t) => new Date(t.createdAt).getTime() + REFRESH_TOKEN_EXPIRY_MS > Date.now()
    );
    user.refreshTokens.push({ tokenHash: refreshTokenHash, familyId, userAgent, ipAddress });
    await user.save();

    setAuthCookies(res, accessToken, rawRefreshToken);

    return {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        verified: user.verified,
        authProvider: user.authProvider,
        avatar: user.avatar || "",
    };
}

function buildOtpEmailHtml({ username, title, subtitle, otp, buttonUrl, buttonLabel }) {
    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${title}</title>
<style>
body { margin: 0; padding: 0; background: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #334155; }
.wrapper { width: 100%; background: #f8fafc; padding: 40px 16px; }
.container { max-width: 520px; margin: 0 auto; }
.card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 36px; text-align: center; }
h1 { color: #0f172a; font-size: 22px; margin: 0 0 12px; }
p { color: #475569; font-size: 15px; line-height: 24px; margin: 0 0 18px; }
.otp-box { display: inline-block; background: #eef2ff; border: 1px solid #c7d2fe; color: #4338ca; font-family: monospace; font-size: 32px; font-weight: 700; letter-spacing: 8px; padding: 14px 26px; border-radius: 12px; margin: 10px 0 22px; }
.button { display: inline-block; background: #4f46e5; color: #ffffff !important; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-size: 14px; font-weight: 600; margin-top: 8px; }
.footer { text-align: center; padding-top: 20px; font-size: 12px; color: #64748b; }
</style>
</head>
<body>
<div class="wrapper">
<div class="container">
<div class="card">
<h1>${title}</h1>
<p>Hi <strong>${username}</strong>,</p>
<p>${subtitle}</p>
<div class="otp-box">${otp}</div>
<p style="font-size: 13px; color: #64748b;">This OTP expires in <strong>10 minutes</strong>. Do not share this code with anyone.</p>
${buttonUrl ? `<a href="${buttonUrl}" class="button" target="_blank">${buttonLabel}</a>` : ""}
<p style="margin-top: 24px;">Thanks,<br><strong>The CodeReview Team</strong></p>
</div>
<div class="footer">© 2026 CodeReview. All rights reserved.</div>
</div>
</div>
</body>
</html>`;
}

async function createUniqueUsername(baseName) {
    const cleaned = (baseName || "coder")
        .toLowerCase()
        .replace(/[^a-z0-9_.-]/g, "")
        .slice(0, 22) || "coder";

    let candidate = cleaned.length >= 3 ? cleaned : `user_${cleaned}`;
    let exists = await userModel.findOne({ username: candidate }).select("_id");
    while (exists) {
        const suffix = crypto.randomInt(100, 9999);
        candidate = `${cleaned.slice(0, 18)}_${suffix}`;
        exists = await userModel.findOne({ username: candidate }).select("_id");
    }
    return candidate;
}

// =====================================================
// REGISTER (Sends both 6-digit OTP & Verification Link)
// POST /api/auth/register — Public
// =====================================================
export async function register(req, res) {
    try {
        const { username, email, password } = req.body;
        const normalizedEmail = email.toLowerCase().trim();

        const existingUser = await userModel.findOne({
            $or: [{ email: normalizedEmail }, { username }],
        });
        if (existingUser) {
            const message =
                existingUser.email === normalizedEmail
                    ? "Email is already registered"
                    : "Username is already taken";
            return res.status(400).json({ success: false, message });
        }

        const { otp, record } = createOtpPayload();
        const user = await userModel.create({
            username,
            email: normalizedEmail,
            password,
            authProvider: "local",
            emailOtp: record,
        });

        const emailVerificationToken = jwt.sign(
            { id: user._id.toString(), email: user.email, purpose: "email-verification" },
            getAccessTokenSecret(),
            { expiresIn: "24h" }
        );

        const frontendUrl = resolveFrontendUrl(req);
        const verificationUrl = `${frontendUrl}/verify-email?token=${emailVerificationToken}`;

        try {
            await sendEmail({
                to: normalizedEmail,
                subject: "Verify your CodeReview account (OTP)",
                html: buildOtpEmailHtml({
                    username,
                    title: "Verify your CodeReview account",
                    subtitle: "Use this 6-digit OTP to complete your registration, or click the verification button below:",
                    otp,
                    buttonUrl: verificationUrl,
                    buttonLabel: "Verify Email Address",
                }),
            });
        } catch (emailError) {
            console.error("[Register] Email send failed:", emailError.message);

            const isDev = process.env.NODE_ENV === "development" || !process.env.NODE_ENV;
            if (isDev) {
                console.warn("[Register] Dev Mode: Email dispatch failed. Auto-verifying user.");
                user.verified = true;
                user.emailOtp = { codeHash: null, expiresAt: null, attempts: 0 };
                await user.save();

                return res.status(201).json({
                    success: true,
                    message: "Registration successful (Dev Mode: Email delivery failed, account auto-verified).",
                    verificationUrl,
                    devOtp: otp,
                    user: { id: user._id, username: user.username, email: user.email },
                });
            }

            await userModel.findByIdAndDelete(user._id);
            return res.status(500).json({
                success: false,
                message: "Unable to send verification email. Please check your SMTP credentials.",
            });
        }

        return res.status(201).json({
            success: true,
            message: "Registration successful. Please enter the 6-digit OTP sent to your email.",
            requiresOtpVerification: true,
            user: { id: user._id, username: user.username, email: user.email },
        });
    } catch (error) {
        console.error("[Register] Error:", error);
        return res.status(500).json({
            success: false,
            message: "Registration failed. Please try again.",
        });
    }
}

// =====================================================
// VERIFY REGISTRATION OTP (Auto-logs in on success)
// POST /api/auth/verify-otp — Public
// =====================================================
export async function verifyOtp(req, res) {
    try {
        const email = req.body.email.toLowerCase().trim();
        const { otp } = req.body;

        const user = await userModel.findOne({ email });
        if (!user) {
            return res.status(404).json({ success: false, message: "No account found with this email." });
        }

        if (user.verified && !user.emailOtp?.codeHash) {
            const safeUser = await issueSessionForUser(req, res, user);
            return res.status(200).json({
                success: true,
                message: "Email already verified. Signed in!",
                user: safeUser,
            });
        }

        const check = await verifyUserOtp(user, "emailOtp", otp);
        if (!check.ok) {
            return res.status(check.status).json({ success: false, message: check.message });
        }

        user.verified = true;
        const safeUser = await issueSessionForUser(req, res, user);

        return res.status(200).json({
            success: true,
            message: "Email verified and signed in successfully.",
            user: safeUser,
        });
    } catch (error) {
        console.error("[VerifyOTP] Error:", error);
        return res.status(500).json({ success: false, message: "OTP verification failed." });
    }
}

// =====================================================
// RESEND REGISTRATION OTP
// POST /api/auth/resend-otp — Public
// =====================================================
export async function resendOtp(req, res) {
    try {
        const email = req.body.email.toLowerCase().trim();
        const user = await userModel.findOne({ email });
        if (!user) {
            return res.status(404).json({ success: false, message: "No account found with this email." });
        }

        if (user.verified) {
            return res.status(400).json({ success: false, message: "Account is already verified. Please log in." });
        }

        const { otp, record } = createOtpPayload();
        user.emailOtp = record;
        await user.save();

        await sendEmail({
            to: email,
            subject: "Your CodeReview Verification OTP",
            html: buildOtpEmailHtml({
                username: user.username,
                title: "Your new verification OTP",
                subtitle: "Enter this 6-digit OTP in CodeReview to verify your email address:",
                otp,
            }),
        });

        return res.status(200).json({
            success: true,
            message: "A new verification OTP has been sent to your email.",
        });
    } catch (error) {
        console.error("[ResendOTP] Error:", error);
        return res.status(500).json({ success: false, message: "Failed to resend OTP." });
    }
}

// =====================================================
// PASSWORD LOGIN
// POST /api/auth/login — Public
// =====================================================
export async function login(req, res) {
    try {
        const email = req.body.email.toLowerCase().trim();
        const { password } = req.body;

        const user = await userModel.findOne({ email });
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "No account found with this email. Please register first.",
            });
        }

        if (!user.password) {
            return res.status(400).json({
                success: false,
                message: `This account uses ${user.authProvider || "OAuth"} sign-in or Email OTP login. Use Forgot Password to set a password.`,
            });
        }

        const isPasswordMatch = await user.comparePassword(password);
        if (!isPasswordMatch) {
            return res.status(400).json({
                success: false,
                message: "Invalid email or password",
            });
        }

        if (!user.verified && process.env.NODE_ENV !== "development") {
            return res.status(400).json({
                success: false,
                message: "Please verify your email before logging in.",
            });
        }

        const safeUser = await issueSessionForUser(req, res, user);

        return res.status(200).json({
            success: true,
            message: "Login successful",
            user: safeUser,
        });
    } catch (error) {
        console.error("[Login] Error:", error);
        return res.status(500).json({ success: false, message: "Login failed. Please try again." });
    }
}

// =====================================================
// SEND LOGIN OTP
// POST /api/auth/login-otp/send — Public
// =====================================================
export async function sendLoginOtp(req, res) {
    try {
        const email = req.body.email.toLowerCase().trim();
        const user = await userModel.findOne({ email });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "No account found with this email. Please register first.",
            });
        }

        const { otp, record } = createOtpPayload();
        user.loginOtp = record;
        await user.save();

        await sendEmail({
            to: email,
            subject: "Your CodeReview Login OTP",
            html: buildOtpEmailHtml({
                username: user.username,
                title: "Sign in with OTP",
                subtitle: "Enter this 6-digit OTP on the CodeReview login page to sign in:",
                otp,
            }),
        });

        return res.status(200).json({
            success: true,
            message: "Login OTP sent to your email.",
        });
    } catch (error) {
        console.error("[SendLoginOTP] Error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to send login OTP. Please check email settings.",
        });
    }
}

// =====================================================
// VERIFY LOGIN OTP
// POST /api/auth/login-otp/verify — Public
// =====================================================
export async function verifyLoginOtp(req, res) {
    try {
        const email = req.body.email.toLowerCase().trim();
        const { otp } = req.body;

        const user = await userModel.findOne({ email });
        if (!user) {
            return res.status(404).json({ success: false, message: "No account found with this email." });
        }

        const check = await verifyUserOtp(user, "loginOtp", otp);
        if (!check.ok) {
            return res.status(check.status).json({ success: false, message: check.message });
        }

        if (!user.verified) {
            user.verified = true;
        }

        const safeUser = await issueSessionForUser(req, res, user);

        return res.status(200).json({
            success: true,
            message: "OTP login successful",
            user: safeUser,
        });
    } catch (error) {
        console.error("[VerifyLoginOTP] Error:", error);
        return res.status(500).json({ success: false, message: "OTP login failed." });
    }
}

// =====================================================
// FORGOT PASSWORD (SEND RESET OTP)
// POST /api/auth/forgot-password — Public
// =====================================================
export async function forgotPassword(req, res) {
    try {
        const email = req.body.email.toLowerCase().trim();
        const user = await userModel.findOne({ email });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "No account found with this email.",
            });
        }

        const { otp, record } = createOtpPayload();
        user.resetPasswordOtp = record;
        await user.save();

        await sendEmail({
            to: email,
            subject: "Reset your CodeReview Password (OTP)",
            html: buildOtpEmailHtml({
                username: user.username,
                title: "Reset your password",
                subtitle: "Use this 6-digit OTP to reset your CodeReview password:",
                otp,
            }),
        });

        return res.status(200).json({
            success: true,
            message: "Password reset OTP sent to your email.",
        });
    } catch (error) {
        console.error("[ForgotPassword] Error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to send password reset OTP. Please try again.",
        });
    }
}

// =====================================================
// RESET PASSWORD (VERIFY OTP & UPDATE PASSWORD)
// POST /api/auth/reset-password — Public
// =====================================================
export async function resetPassword(req, res) {
    try {
        const email = req.body.email.toLowerCase().trim();
        const { otp, newPassword } = req.body;

        const user = await userModel.findOne({ email });
        if (!user) {
            return res.status(404).json({ success: false, message: "No account found with this email." });
        }

        const check = await verifyUserOtp(user, "resetPasswordOtp", otp);
        if (!check.ok) {
            return res.status(check.status).json({ success: false, message: check.message });
        }

        user.password = newPassword;
        if (!user.verified) {
            user.verified = true;
        }
        // Revoke all active sessions after password reset
        user.refreshTokens = [];
        await user.save();

        clearAuthCookies(res);

        return res.status(200).json({
            success: true,
            message: "Password reset successful. Please sign in with your new password.",
        });
    } catch (error) {
        console.error("[ResetPassword] Error:", error);
        return res.status(500).json({ success: false, message: "Password reset failed." });
    }
}

// =====================================================
// OAUTH PROVIDER STATUS
// GET /api/auth/oauth/providers — Public
// =====================================================
export function getOAuthProviders(req, res) {
    return res.status(200).json({
        success: true,
        providers: {
            google: Boolean(process.env.GOOGLE_OAUTH_CLIENT_ID && process.env.GOOGLE_OAUTH_CLIENT_SECRET),
            github: Boolean(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET),
        },
    });
}

// =====================================================
// GOOGLE OAUTH 2.0
// GET /api/auth/google & GET /api/auth/google/callback
// =====================================================
export function googleAuth(req, res) {
    const clientId = process.env.GOOGLE_OAUTH_CLIENT_ID;
    const frontendUrl = resolveFrontendUrl(req);

    if (!clientId || !process.env.GOOGLE_OAUTH_CLIENT_SECRET) {
        return res.redirect(`${frontendUrl}/login?error=${encodeURIComponent("Google OAuth is not configured on backend (.env).")}`);
    }

    const state = jwt.sign({ provider: "google", nonce: crypto.randomUUID() }, getAccessTokenSecret(), {
        expiresIn: "10m",
    });
    const redirectUri = `${resolveBackendUrl(req)}/api/auth/google/callback`;

    const params = new URLSearchParams({
        client_id: clientId,
        redirect_uri: redirectUri,
        response_type: "code",
        scope: "openid email profile",
        access_type: "offline",
        prompt: "select_account",
        state,
    });

    return res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
}

export async function googleCallback(req, res) {
    const frontendUrl = resolveFrontendUrl(req);
    const { code, state, error: oauthErr } = req.query;

    if (oauthErr || !code) {
        return res.redirect(`${frontendUrl}/login?error=${encodeURIComponent("Google sign-in was cancelled or failed.")}`);
    }

    try {
        const decodedState = jwt.verify(String(state || ""), getAccessTokenSecret());
        if (decodedState.provider !== "google") {
            throw new Error("Invalid OAuth state");
        }

        const redirectUri = `${resolveBackendUrl(req)}/api/auth/google/callback`;
        const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: new URLSearchParams({
                code: String(code),
                client_id: process.env.GOOGLE_OAUTH_CLIENT_ID,
                client_secret: process.env.GOOGLE_OAUTH_CLIENT_SECRET,
                redirect_uri: redirectUri,
                grant_type: "authorization_code",
            }),
        });

        const tokenData = await tokenRes.json();
        if (!tokenRes.ok || !tokenData.access_token) {
            throw new Error(tokenData.error_description || "Failed to exchange Google token");
        }

        const profileRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
            headers: { Authorization: `Bearer ${tokenData.access_token}` },
        });
        const profile = await profileRes.json();

        if (!profile?.email) {
            throw new Error("Google account did not return an email address");
        }

        const email = profile.email.toLowerCase().trim();
        let user = await userModel.findOne({ $or: [{ googleId: profile.id }, { email }] });

        if (!user) {
            const username = await createUniqueUsername(profile.name || email.split("@")[0]);
            user = await userModel.create({
                username,
                email,
                authProvider: "google",
                googleId: profile.id,
                avatar: profile.picture || "",
                verified: true,
            });
        } else {
            if (!user.googleId) user.googleId = profile.id;
            if (!user.avatar && profile.picture) user.avatar = profile.picture;
            user.verified = true;
        }

        await issueSessionForUser(req, res, user);
        return res.redirect(`${frontendUrl}/workspace`);
    } catch (error) {
        console.error("[GoogleOAuth] Callback error:", error.message);
        return res.redirect(`${frontendUrl}/login?error=${encodeURIComponent("Google sign-in failed. Please try again.")}`);
    }
}

// =====================================================
// GITHUB OAUTH
// GET /api/auth/github & GET /api/auth/github/callback
// =====================================================
export function githubAuth(req, res) {
    const clientId = process.env.GITHUB_CLIENT_ID;
    const frontendUrl = resolveFrontendUrl(req);

    if (!clientId || !process.env.GITHUB_CLIENT_SECRET) {
        return res.redirect(`${frontendUrl}/login?error=${encodeURIComponent("GitHub OAuth is not configured on backend (.env).")}`);
    }

    const state = jwt.sign({ provider: "github", nonce: crypto.randomUUID() }, getAccessTokenSecret(), {
        expiresIn: "10m",
    });
    const redirectUri = `${resolveBackendUrl(req)}/api/auth/github/callback`;

    const params = new URLSearchParams({
        client_id: clientId,
        redirect_uri: redirectUri,
        scope: "read:user user:email",
        state,
    });

    return res.redirect(`https://github.com/login/oauth/authorize?${params.toString()}`);
}

export async function githubCallback(req, res) {
    const frontendUrl = resolveFrontendUrl(req);
    const { code, state, error: oauthErr } = req.query;

    if (oauthErr || !code) {
        return res.redirect(`${frontendUrl}/login?error=${encodeURIComponent("GitHub sign-in was cancelled or failed.")}`);
    }

    try {
        const decodedState = jwt.verify(String(state || ""), getAccessTokenSecret());
        if (decodedState.provider !== "github") {
            throw new Error("Invalid OAuth state");
        }

        const redirectUri = `${resolveBackendUrl(req)}/api/auth/github/callback`;
        const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
            method: "POST",
            headers: {
                Accept: "application/json",
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                client_id: process.env.GITHUB_CLIENT_ID,
                client_secret: process.env.GITHUB_CLIENT_SECRET,
                code: String(code),
                redirect_uri: redirectUri,
            }),
        });

        const tokenData = await tokenRes.json();
        if (!tokenRes.ok || !tokenData.access_token) {
            throw new Error(tokenData.error_description || "Failed to exchange GitHub token");
        }

        const ghHeaders = {
            Authorization: `Bearer ${tokenData.access_token}`,
            Accept: "application/vnd.github+json",
            "User-Agent": "CodeReview-App",
        };

        const profileRes = await fetch("https://api.github.com/user", { headers: ghHeaders });
        const profile = await profileRes.json();

        let email = profile.email;
        if (!email) {
            const emailsRes = await fetch("https://api.github.com/user/emails", { headers: ghHeaders });
            const emails = await emailsRes.json();
            if (Array.isArray(emails)) {
                const primary = emails.find((e) => e.primary && e.verified) || emails.find((e) => e.verified) || emails[0];
                email = primary?.email;
            }
        }

        if (!email) {
            throw new Error("GitHub account does not have an accessible email address");
        }

        const normalizedEmail = email.toLowerCase().trim();
        const githubId = String(profile.id);
        let user = await userModel.findOne({ $or: [{ githubId }, { email: normalizedEmail }] });

        if (!user) {
            const username = await createUniqueUsername(profile.login || normalizedEmail.split("@")[0]);
            user = await userModel.create({
                username,
                email: normalizedEmail,
                authProvider: "github",
                githubId,
                avatar: profile.avatar_url || "",
                verified: true,
            });
        } else {
            if (!user.githubId) user.githubId = githubId;
            if (!user.avatar && profile.avatar_url) user.avatar = profile.avatar_url;
            user.verified = true;
        }

        await issueSessionForUser(req, res, user);
        return res.redirect(`${frontendUrl}/workspace`);
    } catch (error) {
        console.error("[GitHubOAuth] Callback error:", error.message);
        return res.redirect(`${frontendUrl}/login?error=${encodeURIComponent("GitHub sign-in failed. Please try again.")}`);
    }
}

// =====================================================
// REFRESH TOKENS
// POST /api/auth/refresh — Public
// =====================================================
export async function refreshTokens(req, res) {
    try {
        const rawRefreshToken = req.cookies?.refreshToken;

        if (!rawRefreshToken) {
            return res.status(401).json({
                success: false,
                message: "No refresh token provided",
                code: "NO_REFRESH_TOKEN",
            });
        }

        let decoded;
        try {
            decoded = jwt.verify(rawRefreshToken, getRefreshTokenSecret());
        } catch {
            clearAuthCookies(res);
            return res.status(401).json({
                success: false,
                message: "Invalid or expired refresh token",
                code: "REFRESH_TOKEN_EXPIRED",
            });
        }

        const user = await userModel.findById(decoded.id);
        if (!user) {
            clearAuthCookies(res);
            return res.status(401).json({
                success: false,
                message: "User account no longer exists.",
                code: "USER_NOT_FOUND",
            });
        }

        const refreshTokenHash = hashValue(rawRefreshToken);
        const storedToken = user.refreshTokens.find((t) => t.tokenHash === refreshTokenHash);

        if (!storedToken) {
            console.warn(`[Security Alert] Refresh token reuse detected for user ${user._id}! Invalidating all user sessions.`);
            user.refreshTokens = [];
            await user.save();
            clearAuthCookies(res);

            return res.status(401).json({
                success: false,
                message: "Security alert: Compromised session detected. Please log in again.",
                code: "TOKEN_REUSE_DETECTED",
            });
        }

        user.refreshTokens = user.refreshTokens.filter((t) => t.tokenHash !== refreshTokenHash);

        const newAccessToken = generateAccessToken(user);
        const { token: newRawRefreshToken, familyId } = generateRefreshToken(user, storedToken.familyId || decoded.familyId);
        const newRefreshTokenHash = hashValue(newRawRefreshToken);

        const userAgent = req.headers["user-agent"] || "";
        const ipAddress = req.ip || req.headers["x-forwarded-for"] || "";

        user.refreshTokens.push({
            tokenHash: newRefreshTokenHash,
            familyId,
            userAgent,
            ipAddress,
        });
        await user.save();

        setAuthCookies(res, newAccessToken, newRawRefreshToken);

        return res.status(200).json({
            success: true,
            message: "Tokens refreshed successfully",
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                verified: user.verified,
                authProvider: user.authProvider,
                avatar: user.avatar || "",
            },
        });
    } catch (error) {
        console.error("[Refresh] Error:", error);
        clearAuthCookies(res);
        return res.status(500).json({ success: false, message: "Token refresh failed." });
    }
}

// =====================================================
// LOGOUT
// POST /api/auth/logout — Private
// =====================================================
export async function logout(req, res) {
    try {
        const rawRefreshToken = req.cookies?.refreshToken;

        if (rawRefreshToken) {
            const refreshTokenHash = hashValue(rawRefreshToken);
            await userModel.updateOne(
                { _id: req.user.id },
                { $pull: { refreshTokens: { tokenHash: refreshTokenHash } } }
            );
        }

        clearAuthCookies(res);

        return res.status(200).json({ success: true, message: "Logged out successfully" });
    } catch (error) {
        console.error("[Logout] Error:", error);
        clearAuthCookies(res);
        return res.status(200).json({ success: true, message: "Logged out" });
    }
}

// =====================================================
// GET ME
// GET /api/auth/get-me — Private
// =====================================================
export async function getMe(req, res) {
    try {
        const user = await userModel
            .findById(req.user.id)
            .select("-password -refreshTokens -emailOtp -loginOtp -resetPasswordOtp");

        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        return res.status(200).json({
            success: true,
            message: "User details fetched successfully",
            user,
        });
    } catch (error) {
        console.error("[GetMe] Error:", error);
        return res.status(500).json({ success: false, message: "Unable to fetch user details" });
    }
}

// =====================================================
// VERIFY EMAIL LINK
// GET /api/auth/verify-email?token=... — Public
// =====================================================
export async function verifyEmail(req, res) {
    const { token } = req.query;

    if (!token) {
        return res.status(400).json({ success: false, message: "Verification token is required" });
    }

    try {
        let decoded;
        try {
            decoded = jwt.verify(token, getAccessTokenSecret());
        } catch (jwtErr) {
            if (process.env.JWT_SECRET) {
                decoded = jwt.verify(token, process.env.JWT_SECRET);
            } else {
                throw jwtErr;
            }
        }

        if (decoded.purpose !== "email-verification") {
            return res.status(400).json({ success: false, message: "Invalid token purpose" });
        }

        const user = await userModel.findById(decoded.id);

        if (!user) {
            return res.status(404).json({ success: false, message: "User account no longer exists." });
        }

        if (user.verified) {
            return res.status(200).json({ success: true, message: "Email already verified", status: "already" });
        }

        user.verified = true;
        user.emailOtp = { codeHash: null, expiresAt: null, attempts: 0 };
        await user.save();

        return res.status(200).json({ success: true, message: "Email verified successfully" });
    } catch (error) {
        console.error("[VerifyEmail] Verification Error:", error.message);
        return res.status(400).json({
            success: false,
            message: "Verification link is invalid or has expired.",
        });
    }
}
