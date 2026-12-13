
import { useState } from "react";
import AdminLogin from "./AdminLogin";
import AdminDashboard from "./AdminDashboard";

function Admin() {
    const [token, setToken] = useState(null);

    function handleLogout() {
        setToken(null);
    }

    if (!token) {
        return <AdminLogin onLogin={setToken} />;
    }

    return (
        <AdminDashboard
            token={token}
            onLogout={handleLogout}
        />
    );
}

export default Admin;
