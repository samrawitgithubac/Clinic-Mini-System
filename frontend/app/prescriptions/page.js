"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "../../lib/api";
import { getStoredToken, getStoredUser, logout } from "../../lib/auth";
import DashboardShell from "../components/DashboardShell";
import { CalendarIcon, ClockIcon } from "../components/Icons";

export default function PrescriptionsPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [patients, setPatients] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    patientId: "",
    medicationName: "",
    dosage: "",
    frequency: "",
    durationDays: "",
    instructions: "",
    priority: "medium",
  });

  async function loadData(currentUser) {
    setLoading(true);
    setError("");
    try {
      const list = await apiRequest("/prescriptions");
      setPrescriptions(list);
      if (currentUser?.role === "admin") {
        const patientsData = await apiRequest("/patients");
        setPatients(patientsData);
      }
    } catch (err) {
      setError(err.message);
      if (err.message.toLowerCase().includes("unauthorized")) {
        logout(router);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!getStoredToken()) {
      router.push("/login");
      return;
    }
    const currentUser = getStoredUser();
    setUser(currentUser);
    loadData(currentUser);
  }, [router]);

  async function submitPrescription(event) {
    event.preventDefault();
    try {
      await apiRequest("/prescriptions", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setForm({
        patientId: "",
        medicationName: "",
        dosage: "",
        frequency: "",
        durationDays: "",
        instructions: "",
        priority: "medium",
      });
      loadData(user);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <DashboardShell user={user}>
      {/* Page Title */}
      <div style={{ marginBottom: "2.5rem" }}>
        <p className="kicker" style={{ fontSize: "0.85rem", marginBottom: "0.25rem" }}>
          Clinical Module
        </p>
        <h1 style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>Prescription Orders</h1>
        <p className="muted" style={{ fontSize: "0.95rem" }}>
          Track active pharmaceutical dosages, administration frequencies, and duration courses.
        </p>
      </div>

      {error ? (
        <div className="hint-box" style={{ borderColor: "var(--color-danger)", marginBottom: "1.5rem" }}>
          <p className="error">{error}</p>
        </div>
      ) : null}

      {/* Admin prescription building card */}
      {user?.role === "admin" ? (
        <form className="card" onSubmit={submitPrescription} style={{ padding: "2rem", marginBottom: "2.5rem" }}>
          <p className="form-section-title">Authorise New Patient Prescription</p>
          
          <div className="form-grid" style={{ marginBottom: "1.25rem" }}>
            <div className="form-group">
              <label>Select Patient Profile</label>
              <select
                className="input"
                value={form.patientId}
                onChange={(e) => setForm({ ...form, patientId: e.target.value })}
                required
              >
                <option value="">Choose registered patient</option>
                {patients.map((patient) => (
                  <option key={patient.id} value={patient.id}>
                    {patient.full_name} ({patient.email})
                  </option>
                ))}
              </select>
            </div>
            
            <div className="form-group">
              <label>Medication Name (Generic/Brand)</label>
              <input
                className="input"
                value={form.medicationName}
                onChange={(e) => setForm({ ...form, medicationName: e.target.value })}
                placeholder="e.g. Amoxicillin, Ibuprofen"
                required
              />
            </div>
            
            <div className="form-group">
              <label>Dosage Volume</label>
              <input
                className="input"
                value={form.dosage}
                onChange={(e) => setForm({ ...form, dosage: e.target.value })}
                placeholder="e.g. 500 mg, 10 ml"
                required
              />
            </div>
            
            <div className="form-group">
              <label>Administration Frequency</label>
              <input
                className="input"
                value={form.frequency}
                onChange={(e) => setForm({ ...form, frequency: e.target.value })}
                placeholder="e.g. Twice daily after meals"
                required
              />
            </div>
            
            <div className="form-group">
              <label>Duration Course (Days)</label>
              <input
                className="input"
                type="number"
                value={form.durationDays}
                onChange={(e) => setForm({ ...form, durationDays: e.target.value })}
                placeholder="e.g. 7"
                required
              />
            </div>
            
            <div className="form-group">
              <label>Priority Class</label>
              <select
                className="input"
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
              >
                <option value="low">Low (Maintenance)</option>
                <option value="medium">Medium (Standard Care)</option>
                <option value="high">High (Urgent Administration)</option>
              </select>
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: "1.5rem" }}>
            <label>Detailed Pharmacist Directions & Caution Instructions</label>
            <textarea
              className="textarea"
              value={form.instructions}
              onChange={(e) => setForm({ ...form, instructions: e.target.value })}
              placeholder="e.g. Avoid dairy within 2 hours of ingestion. Complete entire course."
            />
          </div>

          <button className="btn" type="submit" style={{ minWidth: "150px" }}>
            Authorise Prescription
          </button>
        </form>
      ) : null}

      {/* Prescriptions Listing */}
      <h2 style={{ fontSize: "1.25rem", fontWeight: "700", marginBottom: "1.25rem" }}>
        Active Prescriptions ({prescriptions.length})
      </h2>

      {loading ? (
        <div style={{ padding: "2rem", textAlign: "center" }}>
          <p className="muted">Retrieving pharmacy logs...</p>
        </div>
      ) : null}

      {!loading && prescriptions.length === 0 ? (
        <div className="hint-box" style={{ textAlign: "center", padding: "2.5rem 1.5rem" }}>
          <p className="muted">No pharmaceutical logs registered on file.</p>
        </div>
      ) : null}

      {!loading && prescriptions.map((item) => (
        <article className="card" key={item.id} style={{ borderLeft: "4px solid var(--color-warning)" }}>
          <div className="row spread" style={{ marginBottom: "0.75rem" }}>
            <div>
              <strong style={{ fontSize: "1.1rem", color: "var(--text-main)" }}>
                {item.medication_name}
              </strong>
              <p className="muted" style={{ fontSize: "0.825rem" }}>
                Patient Name: {item.patient_name}
              </p>
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "0.25rem" }}>
              <span className={`badge ${item.priority}`}>{item.priority} priority</span>
              <span className="muted" style={{ fontSize: "0.75rem" }}>
                Prescribed: {new Date(item.created_at).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })}
              </span>
            </div>
          </div>

          <div className="appointment-grid">
            <p>
              <span className="label">Dosage Volume:</span>
              <strong style={{ color: "var(--text-main)" }}>{item.dosage}</strong>
            </p>
            <p>
              <span className="label">Frequency:</span>
              <strong style={{ color: "var(--text-main)" }}>{item.frequency}</strong>
            </p>
            <p>
              <CalendarIcon size={16} style={{ color: "var(--color-primary)" }} />
              <span>
                <span className="label">Duration Course: </span>
                <strong>{item.duration_days} days</strong>
              </span>
            </p>
            <p>
              <span className="label">Authorized By: </span>
              <strong>Dr. {item.clinician_name}</strong>
            </p>
          </div>

          {item.instructions ? (
            <div
              style={{
                marginTop: "1.25rem",
                padding: "1rem",
                backgroundColor: "var(--bg-app)",
                borderRadius: "8px",
                border: "1px solid var(--border-color)",
              }}
            >
              <span style={{ fontSize: "0.78rem", fontWeight: "700", color: "var(--text-muted)", display: "block", textTransform: "uppercase", marginBottom: "0.25rem" }}>
                Pharmacist Directions:
              </span>
              <p style={{ fontSize: "0.92rem", color: "var(--text-main)", margin: 0, whiteSpace: "pre-line" }}>
                {item.instructions}
              </p>
            </div>
          ) : null}
        </article>
      ))}
    </DashboardShell>
  );
}
