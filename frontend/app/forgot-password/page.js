"use client";

import Link from "next/link";
import { useState } from "react";
import { apiRequest } from "../../lib/api";
import { ActivityIcon } from "../components/Icons";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const data = await apiRequest("/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      setSuccess(
        data.message ||
          "If an account exists for this email, a password reset link has been sent."
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-split-container">
      <div className="auth-sidebar-panel">
        <div className="auth-logo">
          <ActivityIcon size={30} />
          <span>MiniClinic Portal</span>
        </div>
        <div className="auth-showcase">
          <h2>Reset your password securely.</h2>
          <p>
            Enter your registered email and we will send you a link to choose a new password.
          </p>
        </div>
      </div>

      <div className="auth-form-panel">
        <div>
          <p className="kicker">Account recovery</p>
          <h1 style={{ marginBottom: "0.5rem" }}>Forgot password</h1>
          <p className="muted" style={{ marginBottom: "2rem" }}>
            We will email you a reset link if this address is registered.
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

            {error ? <p className="error">{error}</p> : null}
            {success ? (
              <div className="hint-box" style={{ borderColor: "#86efac", background: "#f0fdf4" }}>
                <p style={{ margin: 0, color: "#166534" }}>{success}</p>
              </div>
            ) : null}

            <button
              className="btn"
              type="submit"
              disabled={loading}
              style={{ width: "100%", padding: "0.8rem", marginTop: "0.5rem" }}
            >
              {loading ? "Sending..." : "Send reset link"}
            </button>
          </form>

          <p className="auth-footer" style={{ marginTop: "2rem" }}>
            <Link href="/login">Back to login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
