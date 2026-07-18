import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/authStore.js";

export default function DashboardRedirect() {
  const { user } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) return;
    
    switch (user.role) {
      case "student":
        navigate("/student", { replace: true });
        break;
      case "faculty":
        navigate("/faculty", { replace: true });
        break;
      case "hod":
        navigate("/hod", { replace: true });
        break;
      case "admin":
        navigate("/admin", { replace: true });
        break;
      case "super_admin":
        navigate("/super-admin", { replace: true });
        break;
      default:
        navigate("/", { replace: true });
    }
  }, [user, navigate]);

  return (
    <div className="flex h-full items-center justify-center text-gray-400">
      <div className="text-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent mx-auto mb-4"></div>
        <p className="text-sm">Routing to your workspace...</p>
      </div>
    </div>
  );
}
