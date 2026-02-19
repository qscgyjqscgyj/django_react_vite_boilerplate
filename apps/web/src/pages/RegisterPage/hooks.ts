import { useState } from "react";
import { useNavigate } from "react-router-dom";

import type { RegisterFormData, UseRegisterPageReturn } from "./types";

import { ApiError } from "@/services/api";
import { authService, saveTokens } from "@/services/auth";

export function useRegisterPage(): UseRegisterPageReturn {
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [serverError, setServerError] = useState<string | null>(null);

    const onSubmit = async (data: RegisterFormData) => {
        setIsLoading(true);
        setServerError(null);

        try {
            const response = await authService.register({
                email: data.email,
                password: data.password,
                password_confirm: data.confirmPassword,
            });

            saveTokens(response);
            navigate("/");
        } catch (error) {
            if (error instanceof ApiError) {
                const errorData = error.data as Record<string, string | string[]>;

                if (errorData.email) {
                    const emailError = Array.isArray(errorData.email) ? errorData.email[0] : errorData.email;
                    setServerError(emailError);
                    return;
                }

                if (errorData.password) {
                    const passwordError = Array.isArray(errorData.password)
                        ? errorData.password[0]
                        : errorData.password;
                    setServerError(passwordError);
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
