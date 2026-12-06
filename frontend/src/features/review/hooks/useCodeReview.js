import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
    clearReviewHistory,
    deleteReviewItem,
    executeCodeRemote,
    fetchReviewHistory,
    requestCodeReview,
} from "../services/review.api";
import {
    runHtmlCssPreview,
    runJavaScriptInSandbox,
    runTypeScriptInSandbox,
} from "../utils/jsRunner";
import { LANGUAGES, STARTER_SNIPPETS } from "../utils/presets";

const DEFAULT_CODE = STARTER_SNIPPETS.javascript;

export function useCodeReview() {
    const [searchParams] = useSearchParams();
    const paramLang = searchParams.get("lang");
    const paramMode = searchParams.get("mode");

    const initialLanguage = LANGUAGES.some((l) => l.value === paramLang)
        ? paramLang
        : "javascript";
    const initialMode = paramMode === "senior" || paramMode === "beginner" ? paramMode : "beginner";
    const initialCode = STARTER_SNIPPETS[initialLanguage] || DEFAULT_CODE;

    const [code, setCode] = useState(initialCode);
    const [language, setLanguage] = useState(initialLanguage);
    const [stdin, setStdin] = useState("");
    const [provider, setProvider] = useState("auto");
    const [mode, setMode] = useState(initialMode);

    const [review, setReview] = useState("");
    const [terminalError, setTerminalError] = useState(null);
    const [runOutput, setRunOutput] = useState(null);
    const [reviewMeta, setReviewMeta] = useState(null);
    const [apiError, setApiError] = useState("");

    const [activeTab, setActiveTab] = useState("overview");
    const [loaderStep, setLoaderStep] = useState(0);

    const [history, setHistory] = useState([]);
    const [activeHistoryId, setActiveHistoryId] = useState(null);
    const [loadingReview, setLoadingReview] = useState(false);
    const [runningCode, setRunningCode] = useState(false);
    const [loadingHistory, setLoadingHistory] = useState(true);

    const loadHistory = useCallback(async () => {
        setLoadingHistory(true);
        try {
            const items = await fetchReviewHistory();
            setHistory(items);
        } catch (err) {
            console.error("Failed to fetch review history:", err);
        } finally {
            setLoadingHistory(false);
        }
    }, []);

    useEffect(() => {
        let active = true;

        fetchReviewHistory()
            .then((items) => {
                if (active) setHistory(items);
            })
            .catch((err) => {
                console.error("Failed to fetch review history:", err);
            })
            .finally(() => {
                if (active) setLoadingHistory(false);
            });

        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        if (!loadingReview) return;

        const t0 = setTimeout(() => setLoaderStep(0), 0);
        const t1 = setTimeout(() => setLoaderStep(1), 900);
        const t2 = setTimeout(() => setLoaderStep(2), 2200);
        const t3 = setTimeout(() => setLoaderStep(3), 3800);

        return () => {
            clearTimeout(t0);
            clearTimeout(t1);
            clearTimeout(t2);
            clearTimeout(t3);
        };
    }, [loadingReview]);

    const changeLanguage = useCallback((nextLang) => {
        setLanguage(nextLang);
        setCode(STARTER_SNIPPETS[nextLang] || "");
        setStdin("");
        setRunOutput(null);
        setTerminalError(null);
        setReview("");
        setReviewMeta(null);
        setActiveHistoryId(null);
        setApiError("");
    }, []);

    const runCode = useCallback(
        async (codeOverride, stdinOverride) => {
            const source = typeof codeOverride === "string" ? codeOverride : code;
            const activeStdin = typeof stdinOverride === "string" ? stdinOverride : stdin;
            if (!source.trim()) return;

            setApiError("");
            setRunningCode(true);

            try {
                if (language === "javascript") {
                    const result = await runJavaScriptInSandbox(source, 2000, activeStdin);
                    setRunOutput({
                        ...result,
                        language: "javascript",
                        stdinEcho: activeStdin.trim() ? activeStdin : "",
                    });
                    setActiveTab("terminal");
                    return;
                }

                if (language === "typescript") {
                    const result = await runTypeScriptInSandbox(source, 2000, activeStdin);
                    setRunOutput({
                        ...result,
                        language: "typescript",
                        stdinEcho: activeStdin.trim() ? activeStdin : "",
                    });
                    setActiveTab("terminal");
                    return;
                }

                if (["python", "cpp", "java", "sql"].includes(language)) {
                    try {
                        const res = await executeCodeRemote({
                            code: source,
                            language,
                            stdin: activeStdin,
                        });
                        setRunOutput({
                            ok: Boolean(res.ok),
                            language,
                            durationMs: res.durationMs ?? 0,
                            logs: res.logs || [],
                            error: res.error || null,
                            engine: res.engine || "remote",
                            stdinEcho: activeStdin.trim() ? activeStdin : "",
                        });
                    } catch (err) {
                        setRunOutput({
                            ok: false,
                            language,
                            durationMs: 0,
                            logs: [],
                            error:
                                err.response?.data?.message ||
                                `Failed to execute ${language.toUpperCase()} code. Please try again.`,
                            stdinEcho: activeStdin.trim() ? activeStdin : "",
                        });
                    }
                    setActiveTab("terminal");
                    return;
                }

                if (language === "html" || language === "css") {
                    const previewResult = runHtmlCssPreview(source, language);
                    setRunOutput(previewResult);
                    setActiveTab("terminal");
                    return;
                }
            } finally {
                setRunningCode(false);
            }
        },
        [code, language, stdin]
    );

    const submitReview = useCallback(async () => {
        if (!code.trim()) {
            setApiError("Please enter some code to review.");
            return;
        }

        setApiError("");
        setTerminalError(null);
        setActiveHistoryId(null);
        setLoadingReview(true);

        try {
            const res = await requestCodeReview({ code, language, provider, mode });
            setReview(res.review || "");
            setTerminalError(res.error || null);
            setReviewMeta({
                provider: res.provider || null,
                model: res.model || null,
                language: res.language || language,
            });
            setActiveHistoryId(res.id || null);
            setActiveTab(res.error ? "terminal" : "overview");
            await loadHistory();
        } catch (err) {
            const data = err.response?.data;
            setApiError(data?.message || "Failed to generate code review. Please try again.");
            if (data?.error) {
                setTerminalError(data.error);
                setActiveTab("terminal");
            }
        } finally {
            setLoadingReview(false);
        }
    }, [code, language, provider, mode, loadHistory]);

    const loadPresetCode = useCallback((presetCode) => {
        setCode(presetCode);
        setTerminalError(null);
        setRunOutput(null);
        setApiError("");
        setActiveHistoryId(null);
    }, []);

    const selectHistoryItem = useCallback((item) => {
        setCode(item.code || "");
        setLanguage(item.language || "javascript");
        setReview(item.review || "");
        setTerminalError(item.error || null);
        setRunOutput(null);
        setReviewMeta({
            provider: null,
            model: null,
            language: item.language || "javascript",
            date: item.date,
        });
        setApiError("");
        setActiveHistoryId(item.id);
        setActiveTab(item.error ? "terminal" : "overview");
    }, []);

    const removeHistoryItem = useCallback(
        async (id) => {
            try {
                await deleteReviewItem(id);
                setHistory((prev) => {
                    const remaining = prev.filter((item) => item.id !== id);
                    if (activeHistoryId === id) {
                        if (remaining.length > 0) {
                            const next = remaining[0];
                            setCode(next.code || "");
                            setLanguage(next.language || "javascript");
                            setReview(next.review || "");
                            setTerminalError(next.error || null);
                            setActiveHistoryId(next.id);
                        } else {
                            setActiveHistoryId(null);
                            setReview("");
                            setTerminalError(null);
                        }
                    }
                    return remaining;
                });
            } catch (err) {
                setApiError(err.response?.data?.message || "Failed to delete history item.");
            }
        },
        [activeHistoryId]
    );

    const clearAllHistory = useCallback(async () => {
        try {
            await clearReviewHistory();
            setHistory([]);
            setActiveHistoryId(null);
        } catch (err) {
            setApiError(err.response?.data?.message || "Failed to clear history.");
        }
    }, []);

    return {
        code,
        setCode,
        language,
        setLanguage: changeLanguage,
        stdin,
        setStdin,
        provider,
        setProvider,
        mode,
        setMode,
        review,
        terminalError,
        setTerminalError,
        runOutput,
        setRunOutput,
        reviewMeta,
        apiError,
        activeTab,
        setActiveTab,
        loaderStep,
        history,
        activeHistoryId,
        loadingReview,
        runningCode,
        loadingHistory,
        runCode,
        submitReview,
        loadPresetCode,
        selectHistoryItem,
        removeHistoryItem,
        clearAllHistory,
    };
}
