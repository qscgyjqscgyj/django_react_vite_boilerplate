import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, CheckCircle, XCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";

import { useResetPasswordPage } from "./hooks";
import { resetPasswordFormSchema, type ResetPasswordFormData } from "./types";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { isFailure, isLoading, isSuccess } from "@/lib/remote-data";

export function ResetPasswordPage() {
    const { isValidLink, responseRD, onSubmit } = useResetPasswordPage();

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<ResetPasswordFormData>({
        resolver: zodResolver(resetPasswordFormSchema),
    });

    // Invalid link (missing uid or token)
    if (!isValidLink) {
        return <InvalidLinkCard />;
    }

    // Success - password reset
    if (isSuccess(responseRD)) {
        return <SuccessCard />;
    }

    return (
        <Card>
            <CardHeader className="text-center">
                <CardTitle className="text-2xl">Reset your password</CardTitle>
                <CardDescription>Enter your new password below</CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    {isFailure(responseRD) && (
                        <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                            {responseRD.error}
                        </div>
                    )}

                    <div className="space-y-2">
                        <Label htmlFor="password">New Password</Label>
                        <Input
                            id="password"
                            type="password"
                            placeholder="••••••••"
                            aria-invalid={!!errors.password}
                            disabled={isLoading(responseRD)}
                            {...register("password")}
                        />
                        {errors.password && <p className="text-sm text-destructive">{errors.password.message}</p>}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="confirmPassword">Confirm New Password</Label>
                        <Input
                            id="confirmPassword"
                            type="password"
                            placeholder="••••••••"
                            aria-invalid={!!errors.confirmPassword}
                            disabled={isLoading(responseRD)}
                            {...register("confirmPassword")}
                        />
                        {errors.confirmPassword && (
                            <p className="text-sm text-destructive">{errors.confirmPassword.message}</p>
                        )}
                    </div>

                    <Button type="submit" className="w-full" disabled={isLoading(responseRD)}>
                        {isLoading(responseRD) ? "Resetting..." : "Reset password"}
                    </Button>
                </form>
            </CardContent>
            <CardFooter className="justify-center">
                <BackToLogin />
            </CardFooter>
        </Card>
    );
}

function SuccessCard() {
    return (
        <Card>
            <CardHeader className="text-center">
                <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-green-100">
                    <CheckCircle className="size-6 text-green-600" />
                </div>
                <CardTitle className="text-2xl">Password reset successful</CardTitle>
                <CardDescription>
                    Your password has been reset. You can now sign in with your new password.
                </CardDescription>
            </CardHeader>
            <CardFooter className="justify-center">
                <Button asChild>
                    <Link to="/login">Sign in</Link>
                </Button>
            </CardFooter>
        </Card>
    );
}

function InvalidLinkCard() {
    return (
        <Card>
            <CardHeader className="text-center">
                <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-destructive/10">
                    <XCircle className="size-6 text-destructive" />
                </div>
                <CardTitle className="text-2xl">Invalid reset link</CardTitle>
                <CardDescription>
                    This password reset link is invalid or has expired.
                    <br />
                    Please request a new one.
                </CardDescription>
            </CardHeader>
            <CardFooter className="justify-center">
                <Button asChild variant="outline">
                    <Link to="/forgot-password">Request new link</Link>
                </Button>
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
