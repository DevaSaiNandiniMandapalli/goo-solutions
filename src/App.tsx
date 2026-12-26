import { useEffect } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useStore } from "@/lib/store";
import { AppLayout } from "@/components/layout/AppLayout";
import { LoadingBlock } from "@/components/ui";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import ForgotPassword from "@/pages/ForgotPassword";
import ResetPassword from "@/pages/ResetPassword";
import Dashboard from "@/pages/Dashboard";
import Users from "@/pages/Users";
import Projects from "@/pages/Projects";
import Reports from "@/pages/Reports";
import Settings from "@/pages/Settings";
import Help from "@/pages/Help";
import NotFound from "@/pages/NotFound";

function Protected({ children }: { children: React.ReactNode }) {
  const { ready, user, db } = useStore();
  const location = useLocation();

  useEffect(() => {
    if (ready && user && db) {
      const landing = db.settings.defaultLanding;
      if (location.pathname === "/") window.location.replace(landing);
    }
  }, [ready, user, db, location.pathname]);

  if (!ready || !db) return <div className="min-h-screen bg-background"><LoadingBlock label="Loading G∞ Solutions…" /></div>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <AppLayout user={user}>{children}</AppLayout>;
}

function GuestOnly({ children }: { children: React.ReactNode }) {
  const { ready, user, db } = useStore();
  if (!ready || !db) return <div className="min-h-screen bg-background"><LoadingBlock label="Loading G∞ Solutions…" /></div>;
  if (user) return <Navigate to={db.settings.defaultLanding} replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
      <Route path="/register" element={<GuestOnly><Register /></GuestOnly>} />
      <Route path="/forgot-password" element={<GuestOnly><ForgotPassword /></GuestOnly>} />
      <Route path="/reset-password" element={<GuestOnly><ResetPassword /></GuestOnly>} />

      <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
      <Route path="/users" element={<Protected><Users /></Protected>} />
      <Route path="/projects" element={<Protected><Projects /></Protected>} />
      <Route path="/reports" element={<Protected><Reports /></Protected>} />
      <Route path="/settings" element={<Protected><Settings /></Protected>} />
      <Route path="/help" element={<Protected><Help /></Protected>} />
      <Route path="/" element={<RootRedirect />} />
      <Route path="*" element={<Protected><NotFound /></Protected>} />
    </Routes>
  );
}

function RootRedirect() {
  const { ready, user, db } = useStore();
  if (!ready || !db) return <div className="min-h-screen bg-background"><LoadingBlock label="Loading G∞ Solutions…" /></div>;
  return <Navigate to={user ? db.settings.defaultLanding : "/login"} replace />;
}
