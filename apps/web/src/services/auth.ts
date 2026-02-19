import type { components } from "@boilerplate/shared";

import { api } from "./api";

type Me = components["schemas"]["Me"];

type AuthResponse = {
    user: Me;
    tokens: {
        access: string;
        refresh: string;
    };
};

export type { Me, AuthResponse };

export const authService = {
    // Note: OpenAPI schema doesn't include tokens in response, but Django returns them
    // Using type assertion until schema is fixed
    login: async (data: { email: string; password: string }) => {
        const { data: result, error } = await api.POST("/api/auth/login/", { body: data });
        if (error || !result) throw error || new Error("Login failed");
        return result as unknown as AuthResponse;
    },

    register: async (data: { email: string; password: string; password_confirm: string }) => {
        const { data: result, error } = await api.POST("/api/auth/register/", { body: data });
        if (error || !result) throw error || new Error("Registration failed");
        return result as unknown as AuthResponse;
    },

    getMe: () => api.GET("/api/auth/me/"),
};

export function saveTokens(response: AuthResponse) {
    localStorage.setItem("access_token", response.tokens.access);
    localStorage.setItem("refresh_token", response.tokens.refresh);
}

export function clearTokens() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
}

export function getAccessToken(): string | null {
    return localStorage.getItem("access_token");
}

export function isAuthenticated(): boolean {
    return !!getAccessToken();
}
