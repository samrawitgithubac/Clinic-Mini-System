"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "../../lib/api";
import { clearSession, getStoredToken, getStoredUser } from "../../lib/auth";
import AppNav from "../components/AppNav";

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
    <main className="container">
      <div className="page-header">
        <div>
          <p className="kicker">Clinical Module</p>
          <h1>Prescriptions</h1>
          <p className="muted">Medication plans and treatment instructions.</p>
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
        <form className="card" onSubmit={submitPrescription}>
          <p className="form-section-title">Create Prescription</p>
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
              <label>Medication</label>
              <input
                className="input"
                value={form.medicationName}
                onChange={(e) => setForm({ ...form, medicationName: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Dosage</label>
              <input
                className="input"
                value={form.dosage}
                onChange={(e) => setForm({ ...form, dosage: e.target.value })}
                placeholder="500 mg"
                required
              />
            </div>
            <div className="form-group">
              <label>Frequency</label>
              <input
                className="input"
                value={form.frequency}
                onChange={(e) => setForm({ ...form, frequency: e.target.value })}
                placeholder="Twice daily"
                required
              />
            </div>
            <div className="form-group">
              <label>Duration (days)</label>
              <input
                className="input"
                type="number"
                value={form.durationDays}
                onChange={(e) => setForm({ ...form, durationDays: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Priority</label>
              <select
                className="input"
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>Instructions</label>
            <textarea
              className="textarea"
              value={form.instructions}
              onChange={(e) => setForm({ ...form, instructions: e.target.value })}
            />
          </div>
          <button className="btn" type="submit">
            Save Prescription
          </button>
        </form>
      ) : null}

      {loading ? <p>Loading prescriptions...</p> : null}
      {error ? <p className="error">{error}</p> : null}

      {prescriptions.map((item) => (
        <article className="card" key={item.id}>
          <div className="row">
            <strong>{item.medication_name}</strong>
            <span className={`badge ${item.priority === "high" ? "rejected" : "pending"}`}>
              {item.priority}
            </span>
          </div>
          <div className="appointment-grid">
            <p>Patient: {item.patient_name}</p>
            <p>Dosage: {item.dosage}</p>
            <p>Frequency: {item.frequency}</p>
            <p>Duration: {item.duration_days} days</p>
          </div>
          {item.instructions ? <p>Instructions: {item.instructions}</p> : null}
          <p className="muted">Prescribed by: {item.clinician_name}</p>
        </article>
      ))}
    </main>
  );
}
