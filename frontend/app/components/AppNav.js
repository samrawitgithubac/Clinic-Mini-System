"use client";

import Link from "next/link";

export default function AppNav({ role }) {
  return (
    <nav className="app-nav">
      <Link href="/appointments">Appointments</Link>
      <Link href="/records">Medical Records</Link>
      <Link href="/prescriptions">Prescriptions</Link>
      {role === "patient" ? <Link href="/appointments/new">New Appointment</Link> : null}
    </nav>
  );
}
