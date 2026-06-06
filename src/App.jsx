import { useState, useEffect } from "react";
import { ThemeProvider } from "./context/ThemeContext";
import { AuthProvider, useAuth } from "./context/AuthContext";
import MainSite from "./pages/MainSite";
import AuthPage from "./pages/AuthPage";
import ProfilePage from "./pages/ProfilePage";
import AdminPanel from "./pages/AdminPanel";
import "./index.css";

function AppInner() {
  const { user, logout } = useAuth();
  const [view, setView] = useState("site"); // site | auth | profile | admin
  const [authMode, setAuthMode] = useState("login");
  const [pendingService, setPendingService] = useState(null);

  // Handle #admin hash
  useEffect(() => {
    const check = () => {
      if (window.location.hash === "#admin") setView("admin");
    };
    check();
    window.addEventListener("hashchange", check);
    return () => window.removeEventListener("hashchange", check);
  }, []);

  // After login, redirect to profile if pending service
  useEffect(() => {
    if (user && view === "auth") {
      setView("profile");
    }
  }, [user]);

  const handleServiceClick = (service) => {
    setPendingService(service);
    if (!user) {
      setAuthMode("login");
      setView("auth");
    } else {
      setView("profile");
    }
  };

  const handleLogout = async () => {
    await logout();
    setPendingService(null);
    setView("site");
    window.location.hash = "";
  };

  if (view === "admin") {
    return <AdminPanel onBack={() => { setView("site"); window.location.hash = ""; }} />;
  }

  if (view === "auth") {
    return (
      <AuthPage
        mode={authMode}
        onBack={() => { setView("site"); setPendingService(null); }}
      />
    );
  }

  if (view === "profile" && user) {
    return (
      <ProfilePage
        pendingService={pendingService}
        clearPendingService={() => setPendingService(null)}
        onBack={() => setView("site")}
      />
    );
  }

  return (
    <MainSite
      onServiceClick={handleServiceClick}
      onLoginClick={() => { setAuthMode("login"); setView("auth"); }}
      onProfileClick={() => setView("profile")}
      onLogout={handleLogout}
    />
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppInner />
      </AuthProvider>
    </ThemeProvider>
  );
}
