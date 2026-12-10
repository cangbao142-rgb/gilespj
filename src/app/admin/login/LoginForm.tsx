"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { login } from "../actions";

export function LoginForm() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get("email") ?? "");
    const password = String(fd.get("password") ?? "");

    setLoading(true);
    setError("");
    const res = await login(email, password);
    if (res.error) {
      setError(res.error);
      setLoading(false);
    } else {
      router.push("/admin/dashboard");
      router.refresh();
    }
  }

  return (
    <form className="admin-form" onSubmit={handleSubmit}>
      <label htmlFor="email">邮箱</label>
      <input
        id="email"
        name="email"
        type="email"
        required
        autoComplete="email"
        placeholder="you@example.com"
      />

      <label htmlFor="password">密码</label>
      <input
        id="password"
        name="password"
        type="password"
        required
        autoComplete="current-password"
        placeholder="••••••••"
      />

      {error && <p className="admin-form-error">{error}</p>}

      <button type="submit" className="btn btn-primary" disabled={loading}>
        {loading ? "登录中..." : "登录"}
      </button>
    </form>
  );
}
