import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL || "";

export const apiClient = axios.create({
    baseURL: BASE_URL,
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
    },
});

const AUTH_SKIP_REFRESH_PATHS = [
    "/api/auth/login",
    "/api/auth/register",
    "/api/auth/refresh",
    "/api/auth/verify-email",
    "/api/auth/logout",
];

let refreshPromise = null;
let onUnauthorizedCallback = null;

export function setOnUnauthorized(cb) {
    onUnauthorizedCallback = cb;
}

apiClient.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        const status = error.response?.status;
        const code = error.response?.data?.code;
        const reqUrl = originalRequest?.url || "";

        const shouldSkip = AUTH_SKIP_REFRESH_PATHS.some((path) => reqUrl.includes(path));

        if (
            status === 401 &&
            !originalRequest?._retry &&
            !shouldSkip &&
            (code === "TOKEN_EXPIRED" || code === "NO_TOKEN")
        ) {
            originalRequest._retry = true;

            try {
                if (!refreshPromise) {
                    refreshPromise = apiClient.post("/api/auth/refresh").finally(() => {
                        refreshPromise = null;
                    });
                }

                await refreshPromise;
                return apiClient(originalRequest);
            } catch (refreshError) {
                if (typeof onUnauthorizedCallback === "function") {
                    onUnauthorizedCallback();
                }
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export default apiClient;
