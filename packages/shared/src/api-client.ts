import createClient, { type Middleware } from "openapi-fetch";
import type { paths } from "./api-types";

export type ApiClientOptions = {
    baseUrl: string;
    getAccessToken?: () => string | null;
    setAccessToken?: (token: string) => void;
    getRefreshToken?: () => string | null;
    clearTokens?: () => void;
};

export class ApiError extends Error {
    status: number;
    data: unknown;

    constructor(status: number, data: unknown) {
        super(`API Error ${status}`);
        this.name = "ApiError";
        this.status = status;
        this.data = data;
    }
}

export function createApiClient(options: ApiClientOptions) {
    const client = createClient<paths>({ baseUrl: options.baseUrl });

    const authMiddleware: Middleware = {
        async onRequest({ request }) {
            const token = options.getAccessToken?.();
            if (token) {
                request.headers.set("Authorization", `Bearer ${token}`);
            }
            return request;
        },
        async onResponse({ response, request }) {
            if (response.status === 401 && options.getAccessToken?.()) {
                const refreshToken = options.getRefreshToken?.();
                if (!refreshToken) {
                    options.clearTokens?.();
                    return response;
                }

                try {
                    const refreshResponse = await fetch(
                        `${options.baseUrl}/api/auth/token/refresh/`,
                        {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ refresh: refreshToken }),
                        },
                    );

                    if (refreshResponse.ok) {
                        const data = await refreshResponse.json();
                        options.setAccessToken?.(data.access);

                        request.headers.set("Authorization", `Bearer ${data.access}`);
                        return fetch(request);
                    } else {
                        options.clearTokens?.();
                    }
                } catch {
                    options.clearTokens?.();
                }
            }

            if (!response.ok) {
                const data = await response.clone().json().catch(() => null);
                throw new ApiError(response.status, data);
            }

            return response;
        },
    };

    client.use(authMiddleware);
    return client;
}
