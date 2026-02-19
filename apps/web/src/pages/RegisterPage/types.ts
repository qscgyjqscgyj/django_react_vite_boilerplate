import { z } from "zod";

export const registerFormSchema = z
    .object({
        email: z.string().min(1, "Email is required").email("Invalid email format"),
        password: z.string().min(8, "Password must be at least 8 characters"),
        confirmPassword: z.string().min(1, "Please confirm your password"),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"],
    });

export type RegisterFormData = z.infer<typeof registerFormSchema>;

export type UseRegisterPageReturn = {
    isLoading: boolean;
    serverError: string | null;
    onSubmit: (data: RegisterFormData) => Promise<void>;
};
