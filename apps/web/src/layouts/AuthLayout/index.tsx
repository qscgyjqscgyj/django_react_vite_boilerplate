import { Outlet, Link } from "react-router-dom";

export function AuthLayout() {
    return (
        <div className="min-h-svh flex flex-col items-center justify-center bg-muted/40 p-4">
            <div className="mb-8">
                <Link to="/" className="flex items-center gap-2 text-2xl font-bold">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 font-bold text-white shadow-lg shadow-blue-500/25">
                        B
                    </div>
                    <span>Boilerplate</span>
                </Link>
            </div>
            <div className="w-full max-w-md">
                <Outlet />
            </div>
        </div>
    );
}
