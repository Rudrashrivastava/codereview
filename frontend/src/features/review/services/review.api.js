import apiClient from "../../../shared/lib/axios";

export async function requestCodeReview({ code, language, provider, mode }) {
    const payload = { code, language, mode: mode || "beginner" };
    if (provider && provider !== "auto") {
        payload.provider = provider;
    }
    const { data } = await apiClient.post("/api/ai/get-review", payload);
    return data;
}

export async function executeCodeRemote({ code, language, stdin = "" }) {
    const { data } = await apiClient.post("/api/ai/run-code", { code, language, stdin });
    return data;
}

export async function fetchReviewHistory() {
    const { data } = await apiClient.get("/api/ai/history");
    return data.history || [];
}

export async function clearReviewHistory() {
    const { data } = await apiClient.delete("/api/ai/history");
    return data;
}

export async function deleteReviewItem(id) {
    const { data } = await apiClient.delete(`/api/ai/history/${id}`);
    return data;
}
