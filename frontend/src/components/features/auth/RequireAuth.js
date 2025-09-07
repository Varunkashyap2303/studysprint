"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@features/auth/AuthProvider";

export default function RequireAuth({ children }) {
  const { isLoggedIn, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !isLoggedIn) router.replace("/");
  }, [loading, isLoggedIn, router]);

  if (loading || !isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-500">
        Checking session...
      </div>
    );
  }
  return children;
}
