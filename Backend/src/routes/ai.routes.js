import express from "express";
import {
    getReview,
    runCode,
    getHistory,
    clearHistory,
    deleteHistoryItem,
} from "../controller/ai.controller.js";
import { authUser } from "../middleware/auth.middleware.js";
import { aiReviewLimiter } from "../middleware/rateLimit.middleware.js";

const router = express.Router();

// Protect all code review & history routes behind authentication
router.use(authUser);

router.post("/get-review", aiReviewLimiter, getReview);
router.post("/run-code", aiReviewLimiter, runCode);
router.get("/history", getHistory);
router.delete("/history", clearHistory);
router.delete("/history/:id", deleteHistoryItem);

export default router;
