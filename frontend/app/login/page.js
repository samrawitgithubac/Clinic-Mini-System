"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "../../lib/api";
import { getStoredToken, saveSession } from "../../lib/auth";
import { ActivityIcon, UserIcon, EyeIcon, EyeOffIcon } from "../components/Icons";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (getStoredToken()) {
      router.replace("/appointments");
    }
  }, [router]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      saveSession(data.token, data.user);
      router.push("/appointments");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-split-container">
      {/* Left panel */}
      <div className="auth-sidebar-panel">
        <div className="auth-logo">
          <ActivityIcon size={30} />
          <span>MiniClinic Portal</span>
        </div>

        <div className="auth-showcase">
          <h2>Access your medical dashboard instantly.</h2>
          <p>
            Review clinical appointments, check prescription details, and verify diagnostic health logs securely.
          </p>

          <div className="auth-mock-dashboard">
            <div className="auth-mock-row">
              <div className="auth-mock-item">
                <span className="auth-mock-dot"></span>
                <span style={{ fontSize: "0.85rem", fontWeight: "600" }}>System Core API</span>
              </div>
              <span style={{ fontSize: "0.8rem", color: "#10b981" }}>Connected</span>
            </div>
            <div className="auth-mock-row">
              <div className="auth-mock-item">
                <span className="auth-mock-dot pending"></span>
                <span style={{ fontSize: "0.85rem", fontWeight: "600" }}>Patient Queue</span>
              </div>
              <span style={{ fontSize: "0.8rem", color: "var(--text-sidebar)" }}>3 Active</span>
            </div>
          </div>
        </div>

        <div style={{ fontSize: "0.825rem", color: "rgba(255,255,255,0.4)" }}>
          &copy; {new Date().getFullYear()} MiniClinic. Secure SSL Encryption.
        </div>
      </div>

      {/* Right panel */}
      <div className="auth-form-panel">
        <div>
          <p className="kicker">Security Center</p>
          <h1 style={{ marginBottom: "0.5rem" }}>Welcome Back</h1>
          <p className="muted" style={{ marginBottom: "2rem" }}>
            Sign in below as either a patient or clinic staff administrator to continue.
          </p>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Email Address</label>
              <input
                className="input"
                type="email"
                placeholder="you@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Password</label>
              <div className="password-input-container">
                <input
                  className="input"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOffIcon size={20} /> : <EyeIcon size={20} />}
                </button>
              </div>
            </div>

            <p style={{ textAlign: "right", margin: "0.25rem 0 0.75rem" }}>
              <Link href="/forgot-password" style={{ fontSize: "0.88rem", color: "var(--color-primary)" }}>
                Forgot password?
              </Link>
            </p>

            {error ? <p className="error" style={{ fontSize: "0.9rem" }}>{error}</p> : null}

            <button
              className="btn"
              type="submit"
              disabled={loading}
              style={{ width: "100%", padding: "0.8rem", marginTop: "0.5rem" }}
            >
              {loading ? "Authenticating Session..." : "Login to Portal"}
            </button>
          </form>

          <p className="auth-footer" style={{ marginTop: "2rem", textAlign: "left" }}>
            New patient? <Link href="/signup">Create account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
