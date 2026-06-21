import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { fetchMe, getToken, logoutUser } from "@pithii/shared";

export function RequireAuth() {
  const [status, setStatus] = useState<"loading" | "ok" | "fail">("loading");

  useEffect(() => {
    if (!getToken()) {
      setStatus("fail");
      return;
    }
    fetchMe()
      .then(() => setStatus("ok"))
      .catch(() => {
        logoutUser();
        setStatus("fail");
      });
  }, []);

  if (status === "loading") {
    return (
      <div className="flex min-h-dvh items-center justify-center p-8">
        <div className="shimmer h-12 w-48 rounded-2xl" />
      </div>
    );
  }
  if (status === "fail") return <Navigate to="/auth" replace />;
  return <Outlet />;
}

export function RedirectIfAuth() {
  const [status, setStatus] = useState<"loading" | "guest" | "auth">("loading");

  useEffect(() => {
    if (!getToken()) {
      setStatus("guest");
      return;
    }
    fetchMe()
      .then(() => setStatus("auth"))
      .catch(() => {
        logoutUser();
        setStatus("guest");
      });
  }, []);

  if (status === "loading") {
    return (
      <div className="flex min-h-dvh items-center justify-center p-8">
        <div className="shimmer h-12 w-48 rounded-2xl" />
      </div>
    );
  }
  if (status === "auth") return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}
