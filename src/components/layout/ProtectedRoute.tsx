// components/layout/ProtectedRoute.tsx

import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAppStore } from '../../store/appStore'

export function ProtectedRoute() {
    const { isAuthenticated, isLoading } = useAppStore()
    const location = useLocation()

    if (isLoading) {
        return (
            <div className="loading-screen">
                <div className="spinner" />
                <p>در حال بارگذاری...</p>
            </div>
        )
    }

    if (!isAuthenticated) {
        return <Navigate to="/auth/login" replace state={{ from: location }} />
    }
    
    return <Outlet />
}