"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "../../lib/api";
import { saveSession } from "../../lib/auth";
import { ActivityIcon, EyeIcon, EyeOffIcon } from "../components/Icons";

export default function SignupPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await apiRequest("/auth/signup", {
        method: "POST",
        body: JSON.stringify({ fullName, email, password }),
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
          <h2>Create your profile and book instantly.</h2>
          <p>
            Patients can manage their own health history, view clinician details, and track all past visits on demand.
          </p>

          <div className="auth-mock-dashboard">
            <div className="auth-mock-row">
              <div className="auth-mock-item">
                <span className="auth-mock-dot" style={{ backgroundColor: "#3b82f6" }}></span>
                <span style={{ fontSize: "0.85rem", fontWeight: "600" }}>Onboarding Wizard</span>
              </div>
              <span style={{ fontSize: "0.8rem", color: "#3b82f6" }}>Step 1 of 2</span>
            </div>
            <div className="auth-mock-row" style={{ opacity: 0.6 }}>
              <div className="auth-mock-item">
                <span className="auth-mock-dot" style={{ backgroundColor: "gray" }}></span>
                <span style={{ fontSize: "0.85rem", fontWeight: "600" }}>Verify Account</span>
              </div>
              <span style={{ fontSize: "0.8rem", color: "var(--text-sidebar)" }}>Pending</span>
            </div>
          </div>
        </div>

        <div style={{ fontSize: "0.825rem", color: "rgba(255,255,255,0.4)" }}>
          &copy; {new Date().getFullYear()} MiniClinic. Encrypted Database Storage.
        </div>
      </div>

      {/* Right panel */}
      <div className="auth-form-panel">
        <div>
          <p className="kicker">Patient Registration</p>
          <h1 style={{ marginBottom: "0.5rem" }}>Register Account</h1>
          <p className="muted" style={{ marginBottom: "2rem" }}>
            Sign up below to setup your secure electronic patient profile.
          </p>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Full Name</label>
              <input
                className="input"
                type="text"
                placeholder="John Doe"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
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
              <label>Password (min 6 characters)</label>
              <div className="password-input-container">
                <input
                  className="input"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  minLength={6}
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

            {error ? <p className="error" style={{ fontSize: "0.9rem" }}>{error}</p> : null}

            <div className="row" style={{ alignItems: "stretch", marginTop: "1rem" }}>
              <button
                className="btn"
                type="submit"
                disabled={loading}
                style={{ flex: 1, padding: "0.8rem" }}
              >
                {loading ? "Registering..." : "Create Account"}
              </button>
              <Link className="btn secondary" href="/login" style={{ padding: "0.8rem" }}>
                Login Instead
              </Link>
            </div>
          </form>

          <p className="auth-footer" style={{ marginTop: "2rem", textAlign: "left" }}>
            Already registered? <Link href="/login">Sign in here</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
