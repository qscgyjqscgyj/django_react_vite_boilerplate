import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import type { User } from "./types";

import { clearTokens } from "@/services/api";
import { authService } from "@/services/auth";

function getInitialAuthState(): boolean {
    return !!localStorage.getItem("access_token");
}

export function useMainLayout() {
    const navigate = useNavigate();
    const [user, setUser] = useState<User | null>(null);
    const [isAuthenticated, setIsAuthenticated] = useState(getInitialAuthState);

    useEffect(() => {
        const token = localStorage.getItem("access_token");
        if (!token) {
            return;
        }

        authService
            .getMe()
            .then(({ data, error }) => {
                if (data) {
                    setUser(data);
                    setIsAuthenticated(true);
                } else if (error) {
                    clearTokens();
                    setIsAuthenticated(false);
                }
            })
            .catch(() => {
                clearTokens();
                setIsAuthenticated(false);
            });
    }, []);

    const handleLogout = () => {
        clearTokens();
        setUser(null);
        setIsAuthenticated(false);
        navigate("/");
    };

    return {
        user,
        isAuthenticated,
        handleLogout,
    };
}
