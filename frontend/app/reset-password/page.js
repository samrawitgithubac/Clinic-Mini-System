"use client";

import Link from "next/link";
import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { apiRequest } from "../../lib/api";
import { ActivityIcon, EyeIcon, EyeOffIcon } from "../components/Icons";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [validating, setValidating] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);

  useEffect(() => {
    async function validateToken() {
      if (!token) {
        setError("Missing reset token. Request a new link from forgot password.");
        setValidating(false);
        return;
      }

      try {
        await apiRequest(`/auth/reset-password/validate?token=${encodeURIComponent(token)}`);
        setTokenValid(true);
      } catch (err) {
        setError(err.message || "Invalid or expired reset link.");
      } finally {
        setValidating(false);
      }
    }

    validateToken();
  }, [token]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    try {
      const data = await apiRequest("/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ token, password }),
      });
      setSuccess(data.message || "Password updated successfully.");
      setTimeout(() => router.push("/login"), 2500);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-form-panel">
      <div>
        <p className="kicker">Account recovery</p>
        <h1 style={{ marginBottom: "0.5rem" }}>Set new password</h1>

        {validating ? (
          <p className="muted">Checking reset link...</p>
        ) : null}

        {!validating && tokenValid && !success ? (
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>New password</label>
              <div className="password-input-container">
                <input
                  className="input"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={6}
                  required
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOffIcon size={20} /> : <EyeIcon size={20} />}
                </button>
              </div>
            </div>
            <div className="form-group">
              <label>Confirm password</label>
              <input
                className="input"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                minLength={6}
                required
              />
            </div>

            {error ? <p className="error">{error}</p> : null}

            <button
              className="btn"
              type="submit"
              disabled={loading}
              style={{ width: "100%", padding: "0.8rem" }}
            >
              {loading ? "Updating..." : "Update password"}
            </button>
          </form>
        ) : null}

        {!validating && !tokenValid && !success ? (
          <>
            {error ? <p className="error">{error}</p> : null}
            <p className="auth-footer" style={{ marginTop: "1rem" }}>
              <Link href="/forgot-password">Request a new reset link</Link>
            </p>
          </>
        ) : null}

        {success ? (
          <div className="hint-box" style={{ borderColor: "#86efac", background: "#f0fdf4" }}>
            <p style={{ margin: 0, color: "#166534" }}>{success}</p>
            <p className="muted" style={{ marginTop: "0.5rem", fontSize: "0.85rem" }}>
              Redirecting to login...
            </p>
          </div>
        ) : null}

        <p className="auth-footer" style={{ marginTop: "2rem" }}>
          <Link href="/login">Back to login</Link>
        </p>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="auth-split-container">
      <div className="auth-sidebar-panel">
        <div className="auth-logo">
          <ActivityIcon size={30} />
          <span>MiniClinic Portal</span>
        </div>
        <div className="auth-showcase">
          <h2>Choose a strong new password.</h2>
          <p>Your reset link is valid for one hour only.</p>
        </div>
      </div>
      <Suspense fallback={<div className="auth-form-panel"><p className="muted">Loading...</p></div>}>
        <ResetPasswordForm />
      </Suspense>
    </div>
  );
}
