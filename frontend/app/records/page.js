"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "../../lib/api";
import { getStoredToken, getStoredUser, logout } from "../../lib/auth";
import DashboardShell from "../components/DashboardShell";
import { HeartIcon, TempIcon, BPIcon } from "../components/Icons";

export default function RecordsPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [patients, setPatients] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    patientId: "",
    diagnosis: "",
    bloodPressure: "",
    heartRate: "",
    temperature: "",
    clinicalNotes: "",
  });

  async function loadData(currentUser) {
    setLoading(true);
    setError("");
    try {
      const recordsData = await apiRequest("/medical-records");
      setRecords(recordsData);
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

  async function submitRecord(event) {
    event.preventDefault();
    try {
      await apiRequest("/medical-records", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setForm({
        patientId: "",
        diagnosis: "",
        bloodPressure: "",
        heartRate: "",
        temperature: "",
        clinicalNotes: "",
      });
      loadData(user);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <DashboardShell user={user}>
      {/* Page Description */}
      <div style={{ marginBottom: "2.5rem" }}>
        <p className="kicker" style={{ fontSize: "0.85rem", marginBottom: "0.25rem" }}>
          Clinical Module
        </p>
        <h1 style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>Medical Histories</h1>
        <p className="muted" style={{ fontSize: "0.95rem" }}>
          Browse diagnosis logs, doctor consultations transcripts, and vitals check statistics.
        </p>
      </div>

      {error ? (
        <div className="hint-box" style={{ borderColor: "var(--color-danger)", marginBottom: "1.5rem" }}>
          <p className="error">{error}</p>
        </div>
      ) : null}

      {/* Admin record writing panel */}
      {user?.role === "admin" ? (
        <form className="card" onSubmit={submitRecord} style={{ padding: "2rem", marginBottom: "2.5rem" }}>
          <p className="form-section-title">Log New Clinical Record Entry</p>
          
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
              <label>Diagnosis Title</label>
              <input
                className="input"
                value={form.diagnosis}
                onChange={(e) => setForm({ ...form, diagnosis: e.target.value })}
                placeholder="e.g. Acute Rhinitis, Stage I Hypertension"
                required
              />
            </div>
            
            <div className="form-group">
              <label>Blood Pressure (BP)</label>
              <input
                className="input"
                value={form.bloodPressure}
                onChange={(e) => setForm({ ...form, bloodPressure: e.target.value })}
                placeholder="e.g. 120/80 mmHg"
              />
            </div>
            
            <div className="form-group">
              <label>Heart Rate (bpm)</label>
              <input
                className="input"
                type="number"
                value={form.heartRate}
                onChange={(e) => setForm({ ...form, heartRate: e.target.value })}
                placeholder="e.g. 72"
              />
            </div>
            
            <div className="form-group" style={{ gridColumn: "1 / -1" }}>
              <label>Body Temperature (°C)</label>
              <input
                className="input"
                type="number"
                step="0.1"
                value={form.temperature}
                onChange={(e) => setForm({ ...form, temperature: e.target.value })}
                placeholder="e.g. 36.8"
                style={{ maxWidth: "calc(50% - 0.625rem)" }}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: "1.5rem" }}>
            <label>Clinician Assessment Notes & Prescription Summary</label>
            <textarea
              className="textarea"
              value={form.clinicalNotes}
              onChange={(e) => setForm({ ...form, clinicalNotes: e.target.value })}
              placeholder="Record detailed observations, instructions, and diagnostics assessments here..."
            />
          </div>

          <button className="btn" type="submit" style={{ minWidth: "150px" }}>
            Save Patient Record
          </button>
        </form>
      ) : null}

      {/* Records Entries Listing */}
      <h2 style={{ fontSize: "1.25rem", fontWeight: "700", marginBottom: "1.25rem" }}>
        Past Records ({records.length})
      </h2>

      {loading ? (
        <div style={{ padding: "2rem", textAlign: "center" }}>
          <p className="muted">Retrieving patient medical charts...</p>
        </div>
      ) : null}

      {!loading && records.length === 0 ? (
        <div className="hint-box" style={{ textAlign: "center", padding: "2.5rem 1.5rem" }}>
          <p className="muted">No historical medical records compiled on file.</p>
        </div>
      ) : null}

      {!loading && records.map((record) => (
        <article className="card" key={record.id} style={{ borderLeft: "4px solid var(--color-info)" }}>
          <div className="row spread" style={{ marginBottom: "0.75rem" }}>
            <div>
              <strong style={{ fontSize: "1.1rem", color: "var(--text-main)" }}>
                {user?.role === "admin" ? `Patient: ${record.patient_name}` : `Diagnosis: ${record.diagnosis}`}
              </strong>
              {user?.role === "admin" ? (
                <p className="muted" style={{ fontSize: "0.825rem" }}>
                  Diagnosis: {record.diagnosis}
                </p>
              ) : null}
            </div>
            <span className="muted" style={{ fontSize: "0.85rem" }}>
              {new Date(record.created_at).toLocaleDateString(undefined, {
                year: "numeric",
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </div>

          {/* Vitals Badges Panel */}
          <div className="vitals-strip">
            {record.blood_pressure ? (
              <span className="vital-badge bp">
                <BPIcon size={14} />
                <span>BP: {record.blood_pressure}</span>
              </span>
            ) : null}
            
            {record.heart_rate ? (
              <span className="vital-badge pulse">
                <HeartIcon size={14} />
                <span>Pulse: {record.heart_rate} bpm</span>
              </span>
            ) : null}
            
            {record.temperature ? (
              <span className="vital-badge temp">
                <TempIcon size={14} />
                <span>Temp: {record.temperature}°C</span>
              </span>
            ) : null}

            {!record.blood_pressure && !record.heart_rate && !record.temperature ? (
              <span className="muted" style={{ fontSize: "0.825rem" }}>No physical vitals logged</span>
            ) : null}
          </div>

          {record.clinical_notes ? (
            <div
              style={{
                marginTop: "1rem",
                padding: "1rem",
                backgroundColor: "var(--bg-app)",
                borderRadius: "8px",
                border: "1px solid var(--border-color)",
              }}
            >
              <span style={{ fontSize: "0.78rem", fontWeight: "700", color: "var(--text-muted)", display: "block", textTransform: "uppercase", marginBottom: "0.25rem" }}>
                Assessment Observations:
              </span>
              <p style={{ fontSize: "0.92rem", color: "var(--text-main)", margin: 0, whiteSpace: "pre-line" }}>
                {record.clinical_notes}
              </p>
            </div>
          ) : null}

          <div style={{ marginTop: "1rem", textAlign: "right" }}>
            <p className="muted" style={{ fontSize: "0.8rem", fontStyle: "italic" }}>
              Registered by: Dr. {record.clinician_name}
            </p>
          </div>
        </article>
      ))}
    </DashboardShell>
  );
}
