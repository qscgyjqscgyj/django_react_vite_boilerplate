import { ApiError, createApiClient } from "@boilerplate/shared";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

function getAccessToken() {
    return localStorage.getItem("access_token");
}

function setAccessToken(token: string) {
    localStorage.setItem("access_token", token);
}

function getRefreshToken() {
    return localStorage.getItem("refresh_token");
}

function clearTokens() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
}

export const api = createApiClient({
    baseUrl: API_BASE_URL,
    getAccessToken,
    setAccessToken,
    getRefreshToken,
    clearTokens,
});

export { ApiError, clearTokens };
