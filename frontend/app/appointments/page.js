"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "../../lib/api";
import { clearSession, getStoredToken, getStoredUser } from "../../lib/auth";
import AppNav from "../components/AppNav";

const statuses = ["all", "pending", "accepted", "rejected", "completed"];

export default function AppointmentListPage() {
  const router = useRouter();
  const [appointments, setAppointments] = useState([]);
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [updatingId, setUpdatingId] = useState(null);
  const [summary, setSummary] = useState({
    appointments: { total: 0, pending: 0, accepted: 0, rejected: 0, completed: 0 },
    medicalRecords: 0,
    prescriptions: 0,
  });

  async function loadAppointments(nextStatus = statusFilter) {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams();
      if (nextStatus !== "all") params.set("status", nextStatus);
      const queryString = params.toString();
      const data = await apiRequest(`/appointments${queryString ? `?${queryString}` : ""}`);
      setAppointments(data);
      const summaryData = await apiRequest("/dashboard/summary");
      setSummary(summaryData);
    } catch (err) {
      setError(err.message);
      if (err.message.toLowerCase().includes("unauthorized")) {
        clearSession();
        router.push("/login");
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      router.push("/login");
      return;
    }
    const currentUser = getStoredUser();
    setUser(currentUser);
    loadAppointments();
  }, [router]);

  function handleLogout() {
    clearSession();
    router.push("/login");
  }

  async function handleStatusChange(appointmentId, status) {
    setUpdatingId(appointmentId);
    try {
      await apiRequest(`/appointments/${appointmentId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      loadAppointments();
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <main className="container">
      <div className="page-header">
        <div>
          <p className="kicker">{user?.role === "admin" ? "Admin Panel" : "Patient Portal"}</p>
          <h1>Mini Clinical Dashboard</h1>
          <p className="muted">
            Welcome back, {user?.full_name || "User"} ({user?.role || "patient"}).
          </p>
        </div>
        <div className="row">
          {user?.role === "patient" ? (
            <Link className="btn" href="/appointments/new">
              Create Appointment
            </Link>
          ) : null}
          <button className="btn secondary" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>
      <AppNav role={user?.role} />

      <section className="stats-grid">
        <article className="stat-card">
          <p>Total</p>
          <strong>{summary.appointments.total}</strong>
        </article>
        <article className="stat-card">
          <p>Pending</p>
          <strong>{summary.appointments.pending}</strong>
        </article>
        <article className="stat-card">
          <p>Accepted</p>
          <strong>{summary.appointments.accepted}</strong>
        </article>
        <article className="stat-card">
          <p>Rejected</p>
          <strong>{summary.appointments.rejected}</strong>
        </article>
        <article className="stat-card">
          <p>Completed</p>
          <strong>{summary.appointments.completed}</strong>
        </article>
        <article className="stat-card">
          <p>Medical Records</p>
          <strong>{summary.medicalRecords}</strong>
        </article>
        <article className="stat-card">
          <p>Prescriptions</p>
          <strong>{summary.prescriptions}</strong>
        </article>
      </section>

      <section className="filters">
        <select
          className="input"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          {statuses.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
        <button
          className="btn secondary"
          onClick={() => loadAppointments(statusFilter)}
        >
          Apply
        </button>
      </section>

      {loading ? <p>Loading appointments...</p> : null}
      {error ? <p className="error">{error}</p> : null}

      {!loading && appointments.length === 0 ? (
        <p>No appointments yet.</p>
      ) : null}

      {appointments.map((appointment) => (
        <article className="card" key={appointment.id}>
          <div className="row">
            <strong>{appointment.patient_name}</strong>
            <span className={`badge ${appointment.status}`}>{appointment.status}</span>
          </div>
          <div className="appointment-grid">
            {user?.role === "admin" ? <p>Patient Email: {appointment.patient_email}</p> : <p />}
            <p>Doctor: {appointment.doctor_name}</p>
            <p>Date: {new Date(appointment.appointment_date).toLocaleString()}</p>
            <p>Reason: {appointment.reason}</p>
            {appointment.phone_number ? <p>Phone: {appointment.phone_number}</p> : <p />}
          </div>
          {appointment.notes ? <p style={{ marginTop: "0.55rem" }}>Notes: {appointment.notes}</p> : null}
          {user?.role === "admin" ? (
            <div className="row actions">
              {["accepted", "rejected", "completed"].map((status) => (
                <button
                  key={status}
                  className="btn tiny"
                  disabled={updatingId === appointment.id || appointment.status === status}
                  onClick={() => handleStatusChange(appointment.id, status)}
                >
                  {status}
                </button>
              ))}
            </div>
          ) : null}
        </article>
      ))}
    </main>
  );
}
