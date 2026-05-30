"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "../../lib/api";
import { getStoredToken, getStoredUser, logout } from "../../lib/auth";
import DashboardShell from "../components/DashboardShell";
import { CalendarIcon, ClockIcon, PhoneIcon } from "../components/Icons";

const statuses = ["all", "pending", "accepted", "rejected", "completed"];

export default function AppointmentListPage() {
  const router = useRouter();
  const [appointments, setAppointments] = useState([]);
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [updatingId, setUpdatingId] = useState(null);
  const [rejectModal, setRejectModal] = useState({
    open: false,
    appointmentId: null,
    patientName: "",
    comment: "",
  });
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
        logout(router);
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

  async function handleStatusChange(appointmentId, status, rejectionComment) {
    setUpdatingId(appointmentId);
    try {
      const body = { status };
      if (status === "rejected") {
        body.rejectionComment = rejectionComment;
      }
      await apiRequest(`/appointments/${appointmentId}/status`, {
        method: "PATCH",
        body: JSON.stringify(body),
      });
      loadAppointments();
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  }

  function openRejectModal(appointment) {
    setRejectModal({
      open: true,
      appointmentId: appointment.id,
      patientName: appointment.patient_full_name || appointment.patient_name,
      comment: "",
    });
  }

  function closeRejectModal() {
    setRejectModal({
      open: false,
      appointmentId: null,
      patientName: "",
      comment: "",
    });
  }

  async function confirmReject() {
    const comment = rejectModal.comment.trim();
    if (!comment) {
      setError("Please enter a rejection comment for the patient.");
      return;
    }
    const id = rejectModal.appointmentId;
    setUpdatingId(id);
    setError("");
    try {
      await apiRequest(`/appointments/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: "rejected", rejectionComment: comment }),
      });
      closeRejectModal();
      loadAppointments();
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <DashboardShell user={user}>
      {/* Welcome Banner */}
      <div style={{ marginBottom: "2rem" }}>
        <p className="kicker" style={{ fontSize: "0.85rem", marginBottom: "0.25rem" }}>
          Overview Panel
        </p>
        <h1 style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>
          Welcome back, {user?.full_name || "User"}
        </h1>
        <p className="muted" style={{ fontSize: "0.95rem" }}>
          You are signed in as an {user?.role === "admin" ? "Administrator clinician" : "onboarded Patient"}.
        </p>
      </div>

      {/* Summary Vitals / Stats Cards */}
      <section className="stats-grid">
        <article className="stat-card">
          <p>Total Consults</p>
          <strong>{summary.appointments.total}</strong>
        </article>
        <article className="stat-card">
          <p>Pending Review</p>
          <strong>{summary.appointments.pending}</strong>
        </article>
        <article className="stat-card">
          <p>Accepted Visits</p>
          <strong>{summary.appointments.accepted}</strong>
        </article>
        <article className="stat-card">
          <p>Rejected Requests</p>
          <strong>{summary.appointments.rejected}</strong>
        </article>
        <article className="stat-card">
          <p>Completed Visits</p>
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

      {/* Filters Area */}
      <section className="filters">
        <div style={{ display: "flex", gap: "0.75rem", alignItems: "center", width: "100%", flexWrap: "wrap" }}>
          <span style={{ fontSize: "0.9rem", fontWeight: "700", color: "var(--text-main)" }}>
            Filter Appointments:
          </span>
          <select
            className="input"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ maxWidth: "200px" }}
          >
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </option>
            ))}
          </select>
          <button
            className="btn secondary"
            onClick={() => loadAppointments(statusFilter)}
            style={{ padding: "0.62rem 1.25rem" }}
          >
            Apply Filter
          </button>
        </div>
      </section>

      {/* Content Area */}
      {loading ? (
        <div style={{ padding: "2rem", textAlign: "center" }}>
          <p className="muted">Refreshing schedule lists...</p>
        </div>
      ) : null}

      {error ? (
        <div className="hint-box" style={{ borderColor: "var(--color-danger)" }}>
          <p className="error">{error}</p>
        </div>
      ) : null}

      {!loading && appointments.length === 0 ? (
        <div className="hint-box" style={{ textAlign: "center", padding: "3rem 1.5rem" }}>
          <p className="muted" style={{ fontSize: "1.05rem", fontWeight: "500" }}>
            No appointments found matching this status query.
          </p>
          {user?.role === "patient" ? (
            <Link className="btn" href="/appointments/new" style={{ marginTop: "1rem" }}>
              Request Your First Appointment
            </Link>
          ) : null}
        </div>
      ) : null}

      {!loading &&
      user?.role === "patient" &&
      appointments.some((a) => a.status === "rejected") ? (
        <div className="patient-rejection-alert">
          <strong>Appointment rejected</strong>
          <p>
            One or more of your requests were not approved. Read the clinic message below on each
            rejected card for the reason.
          </p>
        </div>
      ) : null}

      {!loading && appointments.map((appointment) => {
        const appointmentDate = new Date(appointment.appointment_date);
        const isPatientRejected =
          user?.role === "patient" && appointment.status === "rejected";
        return (
          <article
            className={`card ${isPatientRejected ? "card-rejected-patient" : ""}`}
            key={appointment.id}
          >
            <div className="row spread" style={{ marginBottom: "1rem" }}>
              <div>
                <h3 style={{ fontSize: "1.1rem", fontWeight: "700", color: "var(--text-main)" }}>
                  {user?.role === "admin" ? (
                    <span>Patient: {appointment.patient_full_name}</span>
                  ) : (
                    <span>Doctor: {appointment.doctor_name}</span>
                  )}
                </h3>
                {user?.role === "admin" ? (
                  <p className="muted" style={{ fontSize: "0.8rem", marginTop: "0.15rem" }}>
                    Requesting Doctor: {appointment.doctor_name}
                  </p>
                ) : null}
              </div>
              <span className={`badge ${appointment.status}`}>{appointment.status}</span>
            </div>

            {isPatientRejected ? (
              <div className="rejection-notice patient-rejection-notice">
                <span className="rejection-label">Why your appointment was rejected</span>
                <p>
                  {appointment.rejection_comment?.trim() ||
                    "The clinic did not leave a written reason. Please contact the clinic for details."}
                </p>
              </div>
            ) : null}

            <div className="appointment-grid">
              <p>
                <CalendarIcon size={16} style={{ color: "var(--color-primary)" }} />
                <span>
                  <span className="label">Date: </span>
                  {appointmentDate.toLocaleDateString(undefined, {
                    weekday: "short",
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              </p>
              <p>
                <ClockIcon size={16} style={{ color: "var(--color-primary)" }} />
                <span>
                  <span className="label">Time: </span>
                  {appointmentDate.toLocaleTimeString(undefined, {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </p>
              <p style={{ gridColumn: "1 / -1" }}>
                <span className="label" style={{ fontWeight: "600", marginRight: "0.5rem" }}>
                  Reason:
                </span>
                {appointment.reason}
              </p>
              {appointment.phone_number ? (
                <p>
                  <PhoneIcon size={16} style={{ color: "var(--color-primary)" }} />
                  <span>
                    <span className="label">Phone: </span>
                    {appointment.phone_number}
                  </span>
                </p>
              ) : null}
              {user?.role === "admin" ? (
                <p>
                  <span className="label">Email: </span>
                  {appointment.patient_email}
                </p>
              ) : null}
            </div>

            {appointment.notes ? (
              <div
                style={{
                  marginTop: "1rem",
                  padding: "0.85rem 1rem",
                  backgroundColor: "var(--bg-app)",
                  borderRadius: "8px",
                  borderLeft: "3px solid var(--border-color-dark)",
                }}
              >
                <span
                  style={{
                    fontSize: "0.78rem",
                    fontWeight: "700",
                    color: "var(--text-muted)",
                    display: "block",
                    textTransform: "uppercase",
                    letterSpacing: "0.04em",
                    marginBottom: "0.25rem",
                  }}
                >
                  Notes from Patient:
                </span>
                <p style={{ fontSize: "0.9rem", color: "var(--text-main)", margin: 0 }}>
                  {appointment.notes}
                </p>
              </div>
            ) : null}

            {user?.role === "admin" &&
            appointment.status === "rejected" &&
            appointment.rejection_comment ? (
              <div className="rejection-notice">
                <span className="rejection-label">
                  Your rejection comment (visible to patient)
                </span>
                <p>{appointment.rejection_comment}</p>
              </div>
            ) : null}

            {user?.role === "admin" ? (
              <div className="actions">
                <span style={{ fontSize: "0.825rem", fontWeight: "700", color: "var(--text-muted)", display: "flex", alignItems: "center", marginRight: "0.5rem" }}>
                  Action Status:
                </span>
                {["accepted", "completed"].map((status) => (
                  <button
                    key={status}
                    className={`btn tiny ${status === "accepted" ? "ghost" : "secondary"}`}
                    disabled={updatingId === appointment.id || appointment.status === status}
                    onClick={() => handleStatusChange(appointment.id, status)}
                    style={{ textTransform: "capitalize" }}
                  >
                    {status}
                  </button>
                ))}
                <button
                  className="btn tiny danger"
                  disabled={updatingId === appointment.id || appointment.status === "rejected"}
                  onClick={() => openRejectModal(appointment)}
                  style={{ textTransform: "capitalize" }}
                >
                  rejected
                </button>
              </div>
            ) : null}
          </article>
        );
      })}

      {rejectModal.open ? (
        <div className="modal-overlay" onClick={closeRejectModal}>
          <div
            className="modal-card"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="reject-modal-title"
          >
            <h3 id="reject-modal-title">Reject appointment</h3>
            <p className="muted" style={{ marginBottom: "1rem" }}>
              Add a comment for{" "}
              <strong>{rejectModal.patientName}</strong>. The patient will see this on their
              appointments list.
            </p>
            <div className="form-group">
              <label>Rejection comment</label>
              <textarea
                className="textarea"
                value={rejectModal.comment}
                onChange={(e) =>
                  setRejectModal((prev) => ({ ...prev, comment: e.target.value }))
                }
                placeholder="e.g. Doctor unavailable at this time. Please choose another date."
                required
                autoFocus
              />
            </div>
            <div className="row" style={{ justifyContent: "flex-end", marginTop: "1rem" }}>
              <button type="button" className="btn secondary" onClick={closeRejectModal}>
                Cancel
              </button>
              <button
                type="button"
                className="btn danger"
                disabled={!rejectModal.comment.trim() || updatingId === rejectModal.appointmentId}
                onClick={confirmReject}
              >
                {updatingId === rejectModal.appointmentId ? "Rejecting..." : "Confirm reject"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </DashboardShell>
  );
}
