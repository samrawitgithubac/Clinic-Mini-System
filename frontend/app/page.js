import Link from "next/link";

export default function HomePage() {
  return (
    <main className="container">
      <p className="kicker">Clinic Portal</p>
      <h1>Mini Clinical System</h1>
      <p className="muted">
        Simple and secure patient onboarding for clinic appointment requests.
      </p>

      <section className="hero-visual">
        <img src="/images/clinic-hero.svg" alt="Clinic dashboard illustration" />
      </section>

      <section className="hero-cards">
        <article className="hero-card">
          <img src="/images/medical-card.svg" alt="Patient medical card illustration" />
        </article>
        <article className="hero-card hero-card-text">
          <h3>Get Started</h3>
          <p className="muted">
            Create a patient account or login to continue to your clinic dashboard.
          </p>
        </article>
      </section>

      <div className="row">
        <Link className="btn" href="/login">
          Login
        </Link>
        <Link className="btn ghost" href="/signup">
          Sign Up
        </Link>
      </div>
    </main>
  );
}
