"use client";
import RequireAuth from "@/components/features/auth/RequireAuth";

export default function ProtectedLayout({ children }) {
  return <RequireAuth>{children}</RequireAuth>;
}
