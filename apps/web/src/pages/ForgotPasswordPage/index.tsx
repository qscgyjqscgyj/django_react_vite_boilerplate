import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, CheckCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";

import { useForgotPasswordPage } from "./hooks";
import { forgotPasswordFormSchema, type ForgotPasswordFormData } from "./types";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { isFailure, isLoading, isSuccess } from "@/lib/remote-data";

export function ForgotPasswordPage() {
    const { responseRD, onSubmit } = useForgotPasswordPage();

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<ForgotPasswordFormData>({
        resolver: zodResolver(forgotPasswordFormSchema),
    });

    if (isSuccess(responseRD)) {
        return (
            <Card>
                <CardHeader className="text-center">
                    <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-green-100">
                        <CheckCircle className="size-6 text-green-600" />
                    </div>
                    <CardTitle className="text-2xl">Check your email</CardTitle>
                    <CardDescription>
                        If an account exists with that email, we've sent a password reset link.
                    </CardDescription>
                </CardHeader>
                <CardFooter className="justify-center">
                    <BackToLogin />
                </CardFooter>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader className="text-center">
                <CardTitle className="text-2xl">Forgot your password?</CardTitle>
                <CardDescription>Enter your email and we'll send you a reset link</CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    {isFailure(responseRD) && (
                        <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                            {responseRD.error}
                        </div>
                    )}

                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                            id="email"
                            type="email"
                            placeholder="you@example.com"
                            aria-invalid={!!errors.email}
                            disabled={isLoading(responseRD)}
                            {...register("email")}
                        />
                        {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
                    </div>

                    <Button type="submit" className="w-full" disabled={isLoading(responseRD)}>
                        {isLoading(responseRD) ? "Sending..." : "Send reset link"}
                    </Button>
                </form>
            </CardContent>
            <CardFooter className="justify-center">
                <BackToLogin />
            </CardFooter>
        </Card>
    );
}

function BackToLogin() {
    return (
        <Link to="/login" className="inline-flex items-center text-sm text-primary hover:underline">
            <ArrowLeft className="mr-2 size-4" />
            Back to sign in
        </Link>
    );
}
