import { Link, Outlet, useNavigate } from "react-router-dom";

import { useMainLayout } from "./hooks";

import { Button } from "@/components/ui/button";

export function MainLayout() {
    const { user, isAuthenticated, handleLogout } = useMainLayout();
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/30">
            <header className="sticky top-0 z-50 border-b border-slate-200/60 bg-white/80 backdrop-blur-md">
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                    <Link to="/" className="flex items-center gap-2">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 font-bold text-white shadow-lg shadow-blue-500/25">
                            B
                        </div>
                        <span className="text-xl font-semibold tracking-tight text-slate-900">Boilerplate</span>
                    </Link>

                    <nav className="hidden items-center gap-6 md:flex">
                        <Link
                            to="/"
                            className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
                        >
                            Home
                        </Link>
                    </nav>

                    <div className="flex items-center gap-3">
                        {isAuthenticated ? (
                            <>
                                <Link
                                    to="/profile"
                                    className="flex items-center gap-2 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
                                >
                                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-slate-100 to-slate-200 text-xs font-semibold uppercase text-slate-600">
                                        {user?.first_name?.[0] || user?.email?.[0] || "U"}
                                    </div>
                                    <span className="hidden sm:inline">
                                        {user?.first_name || user?.email?.split("@")[0]}
                                    </span>
                                </Link>
                                <Button variant="ghost" size="sm" onClick={handleLogout}>
                                    Sign out
                                </Button>
                            </>
                        ) : (
                            <>
                                <Button variant="ghost" size="sm" onClick={() => navigate("/login")}>
                                    Sign in
                                </Button>
                                <Button size="sm" onClick={() => navigate("/register")}>
                                    Get started
                                </Button>
                            </>
                        )}
                    </div>
                </div>
            </header>

            <main>
                <Outlet />
            </main>

            <footer className="border-t border-slate-200/60 bg-white/50">
                <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                    <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
                        <p className="text-sm text-slate-500">&copy; {new Date().getFullYear()} Boilerplate</p>
                        <div className="flex gap-6">
                            <a href="#" className="text-sm text-slate-500 hover:text-slate-700">
                                Privacy
                            </a>
                            <a href="#" className="text-sm text-slate-500 hover:text-slate-700">
                                Terms
                            </a>
                            <a href="#" className="text-sm text-slate-500 hover:text-slate-700">
                                Contact
                            </a>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}
