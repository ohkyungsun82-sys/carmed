import type { ReactNode } from "react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import Landing from "./pages/Landing";
import AuthPage from "./pages/AuthPage";
import ChatApp from "./pages/ChatApp";
import OAuthCallback from "./pages/OAuthCallback";
import { useAuthState } from "./lib/auth";
import "./styles.css";

function Protected({ children }: { children: ReactNode }) {
  const { user, ready } = useAuthState();
  const location = useLocation();
  if (!ready) return <div className="auth-loading">로그인 확인 중…</div>;
  const next = `${location.pathname}${location.search}${location.hash}`;
  return user ? <>{children}</> : <Navigate to={`/login?${new URLSearchParams({ next })}`} replace />;
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/signup" element={<AuthPage mode="signup" />} />
        <Route path="/auth/callback" element={<OAuthCallback />} />
        <Route path="/app" element={<Protected><ChatApp /></Protected>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
