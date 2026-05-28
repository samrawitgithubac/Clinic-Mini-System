"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "../../lib/api";
import { clearSession, getStoredToken, getStoredUser } from "../../lib/auth";
import AppNav from "../components/AppNav";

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
    <main className="container">
      <div className="page-header">
        <div>
          <p className="kicker">Clinical Module</p>
          <h1>Medical Records</h1>
          <p className="muted">Patient history, vitals, and diagnosis notes.</p>
        </div>
        <button
          className="btn secondary"
          onClick={() => {
            clearSession();
            router.push("/login");
          }}
        >
          Logout
        </button>
      </div>
      <AppNav role={user?.role} />

      {user?.role === "admin" ? (
        <form className="card" onSubmit={submitRecord}>
          <p className="form-section-title">Create Clinical Record</p>
          <div className="form-grid">
            <div className="form-group">
              <label>Patient</label>
              <select
                className="input"
                value={form.patientId}
                onChange={(e) => setForm({ ...form, patientId: e.target.value })}
                required
              >
                <option value="">Select patient</option>
                {patients.map((patient) => (
                  <option key={patient.id} value={patient.id}>
                    {patient.full_name} ({patient.email})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Diagnosis</label>
              <input
                className="input"
                value={form.diagnosis}
                onChange={(e) => setForm({ ...form, diagnosis: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Blood Pressure</label>
              <input
                className="input"
                value={form.bloodPressure}
                onChange={(e) => setForm({ ...form, bloodPressure: e.target.value })}
                placeholder="120/80"
              />
            </div>
            <div className="form-group">
              <label>Heart Rate (bpm)</label>
              <input
                className="input"
                type="number"
                value={form.heartRate}
                onChange={(e) => setForm({ ...form, heartRate: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Temperature (C)</label>
              <input
                className="input"
                type="number"
                step="0.1"
                value={form.temperature}
                onChange={(e) => setForm({ ...form, temperature: e.target.value })}
              />
            </div>
          </div>
          <div className="form-group">
            <label>Clinical Notes</label>
            <textarea
              className="textarea"
              value={form.clinicalNotes}
              onChange={(e) => setForm({ ...form, clinicalNotes: e.target.value })}
            />
          </div>
          <button className="btn" type="submit">
            Save Record
          </button>
        </form>
      ) : null}

      {loading ? <p>Loading records...</p> : null}
      {error ? <p className="error">{error}</p> : null}

      {records.map((record) => (
        <article className="card" key={record.id}>
          <div className="row">
            <strong>{record.patient_name}</strong>
            <span className="muted">{new Date(record.created_at).toLocaleString()}</span>
          </div>
          <div className="appointment-grid">
            <p>Diagnosis: {record.diagnosis}</p>
            <p>Blood Pressure: {record.blood_pressure || "N/A"}</p>
            <p>Heart Rate: {record.heart_rate || "N/A"}</p>
            <p>Temperature: {record.temperature || "N/A"}</p>
          </div>
          {record.clinical_notes ? <p>Notes: {record.clinical_notes}</p> : null}
          <p className="muted">Added by: {record.clinician_name}</p>
        </article>
      ))}
    </main>
  );
}
