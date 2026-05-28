"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "../../../lib/api";
import { getStoredToken } from "../../../lib/auth";

export default function CreateAppointmentPage() {
  const router = useRouter();
  const [doctorName, setDoctorName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [appointmentDate, setAppointmentDate] = useState("");
  const [reason, setReason] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    if (!getStoredToken()) {
      router.push("/login");
      return;
    }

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
    <main className="container">
      <div className="page-header">
        <div>
          <p className="kicker">Patient Workflow</p>
          <h1>Create Appointment</h1>
          <p className="muted">Submit your visit request for clinic review.</p>
        </div>
      </div>
      <form onSubmit={handleSubmit}>
        <p className="form-section-title">Appointment Details</p>
        <div className="form-grid">
          <div className="form-group">
            <label>Doctor Name</label>
            <input
              className="input"
              value={doctorName}
              onChange={(e) => setDoctorName(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>Phone Number</label>
            <input
              className="input"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="+251..."
            />
          </div>
          <div className="form-group">
            <label>Appointment Date</label>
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
              placeholder="General checkup, follow-up, etc."
              required
            />
          </div>
        </div>
        <div className="form-group">
          <label>Notes</label>
          <textarea
            className="textarea"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        {error ? <p className="error">{error}</p> : null}

        <div className="row">
          <button className="btn" type="submit" disabled={loading}>
            {loading ? "Submitting..." : "Submit Request"}
          </button>
          <Link className="btn ghost" href="/appointments">
            Cancel
          </Link>
        </div>
      </form>
    </main>
  );
}
