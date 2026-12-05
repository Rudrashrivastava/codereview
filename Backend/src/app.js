import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import authRoutes from "./routes/auth.routes.js";
import aiRoutes from "./routes/ai.routes.js";
import { apiBurstLimiter } from "./middleware/rateLimit.middleware.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendDistDir = path.resolve(__dirname, "../../frontend/dist");
const frontendIndexHtml = path.join(frontendDistDir, "index.html");
const hasFrontendBuild = fs.existsSync(frontendIndexHtml);

const app = express();

app.set("trust proxy", 1);

const extraOrigins = (process.env.CORS_ORIGINS || "")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);

const allowedOrigins = new Set(
    [
        process.env.FRONTEND_URL,
        process.env.BACKEND_URL,
        ...extraOrigins,
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:3000",
    ]
        .filter(Boolean)
        .map((u) => u.replace(/\/$/, ""))
);

app.use(
    cors((req, callback) => {
        const origin = req.headers.origin;
        const selfOrigin = `${req.protocol}://${req.get("host")}`.replace(/\/$/, "");
        const isAllowed =
            !origin ||
            origin === selfOrigin ||
            allowedOrigins.has(origin) ||
            process.env.NODE_ENV !== "production";

        callback(null, {
            origin: isAllowed,
            credentials: true,
        });
    })
);

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Health check (connects DB on serverless cold starts)
app.get("/api/health", async (req, res) => {
    try {
        await connectDB();
    } catch {
        // Report disconnected cleanly below
    }
    res.json({
        success: true,
        status: "ok",
        db: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    });
});

// Ensure MongoDB connection is ready before handling API requests (serverless-safe)
app.use("/api", apiBurstLimiter, async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (err) {
        console.error("[DB Middleware] Connection error:", err.message);
        res.status(503).json({
            success: false,
            message: "Database connection unavailable. Please try again shortly.",
        });
    }
});

app.use("/ai", async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (err) {
        console.error("[DB Middleware] Connection error:", err.message);
        res.status(503).json({
            success: false,
            message: "Database connection unavailable. Please try again shortly.",
        });
    }
});

// 1. Auth flow routes
app.use("/api/auth", authRoutes);

// 2. Protected Code Review & Verification routes
app.use("/api/ai", aiRoutes);
app.use("/ai", aiRoutes);

// 3. Serve built React frontend when running unified full-stack build
if (hasFrontendBuild) {
    app.use(express.static(frontendDistDir));

    app.use((req, res, next) => {
        if (
            req.method === "GET" &&
            !req.path.startsWith("/api") &&
            !req.path.startsWith("/ai")
        ) {
            return res.sendFile(frontendIndexHtml);
        }
        return next();
    });
} else {
    app.get("/", (req, res) => {
        res.json({
            success: true,
            message: "CodeReview API is running",
            db: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
        });
    });
}

// 404 handler for unmatched API/non-GET routes
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route not found: ${req.method} ${req.originalUrl}`,
    });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error("[Server Error]", err.message);
    res.status(err.status || 500).json({
        success: false,
        message: err.message || "Internal server error",
    });
});

export default app;
