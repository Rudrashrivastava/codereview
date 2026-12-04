import { Navigate, Outlet } from "react-router-dom";
import Spinner from "../../../shared/components/Spinner";
import { useAuth } from "../hooks/useAuth";

export default function PublicRoute() {
    const { isAuthenticated, loading } = useAuth();

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-950">
                <Spinner size="lg" label="Loading CodeReview..." />
            </div>
        );
    }

    if (isAuthenticated) {
        return <Navigate to="/workspace" replace />;
    }

    return <Outlet />;
}
