import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// 🔐 Put YOUR email here — only this email can access /admin
const ADMIN_EMAIL = "johnwick.j6969@gmail.com";

const AdminRoute = ({ children }) => {
    const { user, loading } = useAuth();

    // Still loading auth — show nothing yet
    if (loading) {
        return (
            <div style={{
                display: 'flex', alignItems: 'center',
                justifyContent: 'center', minHeight: '60vh'
            }}>
                <p style={{ color: '#717171' }}>Loading...</p>
            </div>
        );
    }

    // Not logged in at all → go to login
    if (!user) {
        return <Navigate to="/login" replace />;
    }

    // Logged in but NOT the admin email → go to home
    if (user.email !== ADMIN_EMAIL) {
        return <Navigate to="/" replace />;
    }

    // ✅ You are the admin — show the page
    return children;
};

export default AdminRoute;