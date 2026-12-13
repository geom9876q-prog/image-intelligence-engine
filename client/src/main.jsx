
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import Admin from "./admin/Admin.jsx";

const isAdminRoute = window.location.pathname === "/admin";

createRoot(document.getElementById("root")).render(
    <StrictMode>
        {isAdminRoute ? <Admin /> : <App />}
    </StrictMode>
);
