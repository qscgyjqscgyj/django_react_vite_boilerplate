import { useCallback } from "react";

import type { ForgotPasswordFormData } from "./types";

import { useMutation } from "@/hooks/useService";
import { api } from "@/services/api";

export function useForgotPasswordPage() {
    const [responseRD, { execute }] = useMutation((params: { email: string }) =>
        api.POST("/api/auth/password/reset/", { body: params }),
    );

    const onSubmit = useCallback(
        async (data: ForgotPasswordFormData) => {
            await execute({ email: data.email });
        },
        [execute],
    );

    return {
        responseRD,
        onSubmit,
    };
}
