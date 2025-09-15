"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/features/auth/AuthProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import "@mantine/core/styles.css";
import "@mantine/dropzone/styles.css";

export default function LoginPage() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();
  const { isLoggedIn, loading, login } = useAuth();

  useEffect(() => {
    if (!loading && isLoggedIn) router.replace("/Home");
  }, [loading, isLoggedIn, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const res = await login(password);
    if (res.ok) router.push("/Home");
    else setError(res.error);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm bg-white p-6 rounded-xl shadow"
      >
        <h1 className="text-2xl font-bold text-center">Login</h1>
        <div className="mt-4 space-y-2">
          <Label htmlFor="pw">Password</Label>
          <Input
            id="pw"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        {error && <p className="text-sm text-red-500 mt-2">{error}</p>}
        <Button type="submit" className="w-full mt-4">
          Login
        </Button>
      </form>
    </div>
  );
}
