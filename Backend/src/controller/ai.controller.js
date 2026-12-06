import vm from "vm";
import mongoose from "mongoose";
import aiService from "../services/ai.service.js";
import { executeRemoteCode } from "../services/runner.service.js";
import reviewModel from "../model/review.model.js";

/**
 * POST /api/ai/get-review — Private
 * Reviews and verifies user-submitted code, detects syntax/runtime issues,
 * and saves the review to the authenticated user's history.
 */
export async function getReview(req, res) {
    const { code, language = "javascript", provider, mode = "beginner" } = req.body || {};

    if (!code || typeof code !== "string" || !code.trim()) {
        return res.status(400).json({
            success: false,
            message: "Code is required for review.",
        });
    }

    try {
        let terminalError = null;

        // 1. Programmatic JS Syntax Check
        if (language.toLowerCase() === "javascript") {
            try {
                new vm.Script(code);
            } catch (e) {
                if (e instanceof SyntaxError) {
                    const stack = (e.stack || "").replace(/evalmachine\.<anonymous>/g, "index.js");
                    terminalError = `[Running] node "index.js"\n${stack}`;
                }
            }
        }

        // 2. AI Review (Gemini primary + optional Mistral fast backup)
        let responseText = "";
        let usedProvider = null;
        let usedModel = null;
        try {
            const aiResult = await aiService(code, language, provider, mode);
            responseText = aiResult.text;
            usedProvider = aiResult.provider;
            usedModel = aiResult.model;
        } catch (aiErr) {
            console.error("[AI Review] Engine error:", aiErr.message);
            return res.status(503).json({
                success: false,
                message: aiErr.message.includes("No AI API key configured")
                    ? "AI service is not configured. Please set GOOGLE_GEMINI_KEY or MISTRAL_API_KEY in .env."
                    : "Error fetching review from AI Engine. Please try again.",
                error: terminalError,
            });
        }

        // 3. Extract AI-detected terminal error block if present
        const terminalErrorRegex = /\[TERMINAL_ERROR\]([\s\S]*?)\[\/TERMINAL_ERROR\]/;
        const match = responseText.match(terminalErrorRegex);
        if (match) {
            if (!terminalError) {
                terminalError = match[1].trim();
            }
            responseText = responseText.replace(terminalErrorRegex, "").trim();
        }

        // 4. Persist review scoped to authenticated user
        let savedReview = null;
        try {
            savedReview = await reviewModel.create({
                user: req.user.id,
                code,
                language,
                review: responseText,
                error: terminalError,
            });
        } catch (dbError) {
            console.error("[AI Review] Failed to save review to database:", dbError.message);
        }

        return res.status(200).json({
            success: true,
            id: savedReview?._id?.toString() || null,
            language,
            provider: usedProvider,
            model: usedModel,
            review: responseText,
            error: terminalError,
        });
    } catch (error) {
        console.error("[AI Review] Unexpected error:", error);
        return res.status(500).json({
            success: false,
            message: "Error processing code review. Please try again.",
        });
    }
}

/**
 * GET /api/ai/history — Private
 * Fetches the authenticated user's last 20 code reviews.
 */
export async function getHistory(req, res) {
    try {
        const reviews = await reviewModel
            .find({ user: req.user.id })
            .sort({ createdAt: -1 })
            .limit(20)
            .lean();

        const formattedHistory = reviews.map((item) => ({
            id: item._id.toString(),
            language: item.language || "javascript",
            code: item.code,
            review: item.review,
            error: item.error || null,
            createdAt: item.createdAt,
            date: item.createdAt
                ? `${new Date(item.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} - ${new Date(item.createdAt).toLocaleDateString([], { month: "short", day: "numeric" })}`
                : "",
        }));

        return res.status(200).json({
            success: true,
            history: formattedHistory,
        });
    } catch (error) {
        console.error("[AI History] Error fetching history:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch review history.",
        });
    }
}

/**
 * DELETE /api/ai/history — Private
 * Clears all review history belonging to the authenticated user.
 */
export async function clearHistory(req, res) {
    try {
        await reviewModel.deleteMany({ user: req.user.id });
        return res.status(200).json({
            success: true,
            message: "History cleared successfully",
        });
    } catch (error) {
        console.error("[AI History] Error clearing history:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to clear history",
        });
    }
}

/**
 * DELETE /api/ai/history/:id — Private
 * Deletes a single review item owned by the authenticated user.
 */
export async function deleteHistoryItem(req, res) {
    const { id } = req.params;

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
            success: false,
            message: "Invalid item ID format",
        });
    }

    try {
        const deleted = await reviewModel.findOneAndDelete({
            _id: id,
            user: req.user.id,
        });

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: "History item not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "History item deleted successfully",
        });
    } catch (error) {
        console.error("[AI History] Error deleting history item:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to delete history item",
        });
    }
}

/**
 * POST /api/ai/run-code — Private
 * Executes Python, C++, Java, or SQL code via sandbox compiler / AI fallback.
 */
export async function runCode(req, res) {
    const { code, language = "python", stdin = "" } = req.body || {};

    if (!code || typeof code !== "string" || !code.trim()) {
        return res.status(400).json({
            success: false,
            message: "Code is required to run.",
        });
    }

    if (code.length > 50000) {
        return res.status(400).json({
            success: false,
            message: "Code snippet is too large (max 50,000 characters).",
        });
    }

    const safeStdin = typeof stdin === "string" ? stdin.slice(0, 10000) : "";

    try {
        const result = await executeRemoteCode(code, language, safeStdin);
        return res.status(200).json({
            success: true,
            language,
            ...result,
        });
    } catch (error) {
        console.error("[Code Runner] Execution failed:", error.message);
        return res.status(503).json({
            success: false,
            message: "Code execution service is temporarily unavailable. Please try again.",
        });
    }
}
