import { useState } from "react";
import { useNavigate } from "react-router-dom";

import type { LoginFormData, UseLoginPageReturn } from "./types";

import { ApiError } from "@/services/api";
import { authService, saveTokens } from "@/services/auth";

export function useLoginPage(): UseLoginPageReturn {
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [serverError, setServerError] = useState<string | null>(null);

    const onSubmit = async (data: LoginFormData) => {
        setIsLoading(true);
        setServerError(null);

        try {
            const response = await authService.login({
                email: data.email,
                password: data.password,
            });

            saveTokens(response);
            navigate("/");
        } catch (error) {
            if (error instanceof ApiError) {
                const errorData = error.data as Record<string, string | string[]>;

                if (error.status === 401) {
                    setServerError("Invalid email or password");
                    return;
                }

                if (errorData.detail) {
                    setServerError(String(errorData.detail));
                    return;
                }
            }

            setServerError("Something went wrong. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return {
        isLoading,
        serverError,
        onSubmit,
    };
}
