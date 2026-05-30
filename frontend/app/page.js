import Link from "next/link";
import {
  ActivityIcon,
  CalendarIcon,
  RecordsIcon,
  PrescriptionIcon,
} from "./components/Icons";

export default function HomePage() {
  return (
    <div style={{ backgroundColor: "#ffffff", minHeight: "100vh", position: "relative", overflow: "hidden" }}>
      {/* Decorative Floating Blobs */}
      <div className="landing-hero-bg"></div>
      <div className="landing-blob landing-blob-1"></div>
      <div className="landing-blob landing-blob-2"></div>

      {/* Navbar */}
      <header className="landing-navbar" style={{ position: "relative", zIndex: 10 }}>
        <div className="auth-logo" style={{ color: "var(--text-main)" }}>
          <ActivityIcon size={28} style={{ color: "var(--color-primary)" }} />
          <span style={{ fontWeight: 800, background: "linear-gradient(135deg, var(--text-main), var(--color-primary))", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>MiniClinic</span>
        </div>
        <div className="row" style={{ gap: "1rem" }}>
          <Link href="/login" className="btn secondary tiny" style={{ padding: "0.55rem 1.2rem", borderRadius: "8px" }}>
            Sign In
          </Link>
          <Link href="/signup" className="btn tiny btn-glowing" style={{ padding: "0.55rem 1.2rem", borderRadius: "8px" }}>
            Get Started
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="landing-hero" style={{ position: "relative", zIndex: 10 }}>
        <div className="landing-hero-content">
          <span className="kicker" style={{ fontSize: "0.85rem", letterSpacing: "0.15em", color: "var(--color-primary)" }}>Modern Healthcare Management</span>
          <h1 className="gradient-text-blue" style={{ fontSize: "3.75rem", fontWeight: "800", lineHeight: "1.15", letterSpacing: "-0.03em" }}>
            Your health, simplified and secure.
          </h1>
          <p className="muted" style={{ fontSize: "1.15rem", lineHeight: "1.6", color: "var(--text-muted)", marginTop: "0.5rem" }}>
            Welcome to the MiniClinic portal. Request appointments, check your medical history,
            monitor lab vitals, and view your prescription details, all in one premium dashboard designed for you.
          </p>
          <div className="landing-hero-actions" style={{ marginTop: "1.5rem" }}>
            <Link className="btn btn-glowing" href="/signup" style={{ padding: "0.9rem 2rem", borderRadius: "10px", fontSize: "0.95rem" }}>
              Register Patient Account
            </Link>
            <Link className="btn secondary" href="/login" style={{ padding: "0.9rem 2rem", borderRadius: "10px", fontSize: "0.95rem" }}>
              Clinician Login
            </Link>
          </div>
        </div>

        <div className="landing-hero-visual">
          <div className="landing-glass-panel landing-hero-illustration">
            {/* Custom Interactive Mock Dashboard Graphic in CSS */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
              <div className="row" style={{ gap: "0.5rem" }}>
                <span className="auth-mock-dot" style={{ display: "inline-block", width: "10px", height: "10px", borderRadius: "50%", backgroundColor: "var(--color-primary)", boxShadow: "0 0 8px var(--color-primary)" }}></span>
                <strong style={{ fontSize: "0.9rem", color: "var(--text-main)" }}>Live Patient Queue</strong>
              </div>
              <span className="badge accepted" style={{ fontSize: "0.7rem", padding: "0.25rem 0.6rem" }}>System Status: OK</span>
            </div>

            <div style={{ display: "flex", gap: "0.75rem", marginBottom: "1.25rem" }}>
              <div style={{ flex: 1, padding: "1rem", background: "rgba(37, 99, 235, 0.05)", borderRadius: "12px", border: "1px solid rgba(37, 99, 235, 0.1)" }}>
                <p style={{ fontSize: "0.75rem", margin: 0, fontWeight: "600", color: "var(--color-primary)" }}>Appointments</p>
                <strong style={{ fontSize: "1.4rem", color: "var(--text-main)", fontWeight: "800" }}>12</strong>
              </div>
              <div style={{ flex: 1, padding: "1rem", background: "rgba(5, 150, 105, 0.05)", borderRadius: "12px", border: "1px solid rgba(5, 150, 105, 0.1)" }}>
                <p style={{ fontSize: "0.75rem", margin: 0, fontWeight: "600", color: "var(--color-success)" }}>Healthy Vitals</p>
                <strong style={{ fontSize: "1.4rem", color: "var(--text-main)", fontWeight: "800" }}>98%</strong>
              </div>
            </div>

            <div style={{ border: "1px solid var(--border-color)", borderRadius: "10px", padding: "0.85rem 1rem", marginBottom: "0.75rem", background: "#ffffff", boxShadow: "0 2px 4px rgba(0,0,0,0.02)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <strong style={{ fontSize: "0.85rem", color: "var(--text-main)" }}>Dr. Elizabeth Blackwell</strong>
                <span className="badge accepted" style={{ fontSize: "0.65rem", padding: "0.2rem 0.5rem" }}>accepted</span>
              </div>
              <p style={{ fontSize: "0.78rem", margin: "0.35rem 0 0", color: "var(--text-muted)" }}>Checkup Request: Today, 3:00 PM</p>
            </div>
            
            <div style={{ border: "1px solid var(--border-color)", borderRadius: "10px", padding: "0.85rem 1rem", background: "#ffffff", opacity: 0.8, boxShadow: "0 2px 4px rgba(0,0,0,0.02)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <strong style={{ fontSize: "0.85rem", color: "var(--text-main)" }}>Dr. Jonas Salk</strong>
                <span className="badge pending" style={{ fontSize: "0.65rem", padding: "0.2rem 0.5rem" }}>pending</span>
              </div>
              <p style={{ fontSize: "0.78rem", margin: "0.35rem 0 0", color: "var(--text-muted)" }}>Vaccination Consultation: Tomorrow</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="landing-features" style={{ position: "relative", zIndex: 10, background: "#f8fafc" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto 3.5rem", textAlign: "center" }}>
          <span className="kicker" style={{ color: "var(--color-primary)", letterSpacing: "0.15em" }}>Features Suite</span>
          <h2 style={{ fontSize: "2.25rem", fontWeight: "800", marginBottom: "1rem", color: "var(--text-main)", letterSpacing: "-0.02em" }}>Unified Clinical Management</h2>
          <p style={{ maxWidth: "600px", margin: "0 auto", fontSize: "1.05rem", color: "var(--text-muted)" }}>
            Designed for both active patients seeking quick consultations and clinicians keeping track of treatment cycles.
          </p>
        </div>

        <div className="landing-features-grid">
          <div className="landing-feature-card">
            <div className="landing-feature-icon">
              <CalendarIcon size={24} />
            </div>
            <h3 style={{ fontSize: "1.25rem", fontWeight: "700", color: "var(--text-main)" }}>Smart Scheduling</h3>
            <p style={{ fontSize: "0.95rem", marginTop: "0.75rem", lineHeight: "1.6", color: "var(--text-muted)" }}>
              Request, filter, and track doctor consultations. Get real-time status updates from the clinical staff.
            </p>
          </div>

          <div className="landing-feature-card">
            <div className="landing-feature-icon" style={{ backgroundColor: "var(--color-success-light)", color: "var(--color-success)" }}>
              <RecordsIcon size={24} />
            </div>
            <h3 style={{ fontSize: "1.25rem", fontWeight: "700", color: "var(--text-main)" }}>Medical Histories</h3>
            <p style={{ fontSize: "0.95rem", marginTop: "0.75rem", lineHeight: "1.6", color: "var(--text-muted)" }}>
              Access diagnosis logs and monitor vital stats including blood pressure, heart rates, and body temperature.
            </p>
          </div>

          <div className="landing-feature-card">
            <div className="landing-feature-icon" style={{ backgroundColor: "var(--color-info-light)", color: "var(--color-info)" }}>
              <PrescriptionIcon size={24} />
            </div>
            <h3 style={{ fontSize: "1.25rem", fontWeight: "700", color: "var(--text-main)" }}>Prescription Tracking</h3>
            <p style={{ fontSize: "0.95rem", marginTop: "0.75rem", lineHeight: "1.6", color: "var(--text-muted)" }}>
              Follow active medication dosage guidelines and instructions written directly by your primary clinician.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: "1px solid var(--border-color)", padding: "2.5rem 2rem", textAlign: "center", backgroundColor: "#ffffff", position: "relative", zIndex: 10 }}>
        <p style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}>&copy; {new Date().getFullYear()} MiniClinic System. All patient data secured and encrypted.</p>
      </footer>
    </div>
  );
}
