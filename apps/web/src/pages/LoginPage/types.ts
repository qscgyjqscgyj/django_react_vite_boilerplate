import { z } from "zod";

export const loginFormSchema = z.object({
    email: z.string().min(1, "Email is required").email("Invalid email format"),
    password: z.string().min(1, "Password is required"),
});

export type LoginFormData = z.infer<typeof loginFormSchema>;

export type UseLoginPageReturn = {
    isLoading: boolean;
    serverError: string | null;
    onSubmit: (data: LoginFormData) => Promise<void>;
};
