"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "../../../lib/api";
import { getStoredToken, getStoredUser } from "../../../lib/auth";
import DashboardShell from "../../components/DashboardShell";

export default function CreateAppointmentPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [doctorName, setDoctorName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [appointmentDate, setAppointmentDate] = useState("");
  const [reason, setReason] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!getStoredToken()) {
      router.push("/login");
      return;
    }
    const currentUser = getStoredUser();
    setUser(currentUser);
  }, [router]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    if (new Date(appointmentDate).getTime() < Date.now()) {
      setError("Appointment date must be in the future.");
      setLoading(false);
      return;
    }

    try {
      await apiRequest("/appointments", {
        method: "POST",
        body: JSON.stringify({
          doctorName,
          phoneNumber,
          appointmentDate,
          reason,
          notes,
        }),
      });
      router.push("/appointments");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <DashboardShell user={user}>
      <div style={{ maxWidth: "720px", margin: "0 auto" }}>
        {/* Page Header */}
        <div style={{ marginBottom: "2rem" }}>
          <p className="kicker" style={{ fontSize: "0.85rem", marginBottom: "0.25rem" }}>
            Patient Workflow
          </p>
          <h1 style={{ fontSize: "1.85rem", marginBottom: "0.5rem" }}>Create Appointment</h1>
          <p className="muted" style={{ fontSize: "0.95rem" }}>
            Submit a scheduling request for a consultation. Staff will review and update the status.
          </p>
        </div>

        {/* Form Card */}
        <form onSubmit={handleSubmit} className="card" style={{ padding: "2rem" }}>
          <p className="form-section-title">Appointment Information</p>
          
          <div className="form-grid" style={{ marginBottom: "1rem" }}>
            <div className="form-group">
              <label>Doctor Name</label>
              <input
                className="input"
                value={doctorName}
                onChange={(e) => setDoctorName(e.target.value)}
                placeholder="e.g. Dr. Blackwell"
                required
              />
            </div>
            
            <div className="form-group">
              <label>Phone Number (Optional)</label>
              <input
                className="input"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="+251..."
              />
            </div>

            <div className="form-group">
              <label>Preferred Date & Time</label>
              <input
                className="input"
                type="datetime-local"
                value={appointmentDate}
                onChange={(e) => setAppointmentDate(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Visit Reason</label>
              <input
                className="input"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="General checkup, consult, etc."
                required
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: "1.5rem" }}>
            <label>Patient Notes & Symptoms Description (Optional)</label>
            <textarea
              className="textarea"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Describe any symptoms or secondary details for the doctor..."
            />
          </div>

          {error ? (
            <p className="error" style={{ fontSize: "0.9rem", marginBottom: "1.25rem" }}>
              {error}
            </p>
          ) : null}

          <div className="row" style={{ gap: "1rem" }}>
            <button className="btn" type="submit" disabled={loading} style={{ minWidth: "150px" }}>
              {loading ? "Submitting..." : "Submit Visit Request"}
            </button>
            <Link className="btn secondary" href="/appointments">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </DashboardShell>
  );
}
