import { useCallback } from "react";
import { useSearchParams } from "react-router-dom";

import type { ResetPasswordFormData } from "./types";

import { useMutation } from "@/hooks/useService";
import { api } from "@/services/api";

export function useResetPasswordPage() {
    const [searchParams] = useSearchParams();

    const uid = searchParams.get("uid") || "";
    const token = searchParams.get("token") || "";

    const isValidLink = Boolean(uid && token);

    const [responseRD, { execute }] = useMutation(
        (params: { uid: string; token: string; password: string; password_confirm: string }) =>
            api.POST("/api/auth/password/reset/confirm/", { body: params }),
    );

    const onSubmit = useCallback(
        async (data: ResetPasswordFormData) => {
            await execute({
                uid,
                token,
                password: data.password,
                password_confirm: data.confirmPassword,
            });
        },
        [execute, uid, token],
    );

    return {
        isValidLink,
        responseRD,
        onSubmit,
    };
}
