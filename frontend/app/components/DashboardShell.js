"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { logout } from "../../lib/auth";
import {
  CalendarIcon,
  RecordsIcon,
  PrescriptionIcon,
  PlusIcon,
  LogoutIcon,
  MenuIcon,
  XIcon,
  ActivityIcon,
} from "./Icons";

export default function DashboardShell({ children, user }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  function handleLogout() {
    setSidebarOpen(false);
    logout(router);
  }

  const navItems = [
    {
      name: "Appointments",
      href: "/appointments",
      icon: CalendarIcon,
    },
    {
      name: "Medical Records",
      href: "/records",
      icon: RecordsIcon,
    },
    {
      name: "Prescriptions",
      href: "/prescriptions",
      icon: PrescriptionIcon,
    },
  ];

  if (user?.role === "patient") {
    navItems.push({
      name: "New Appointment",
      href: "/appointments/new",
      icon: PlusIcon,
    });
  }

  const initials = user?.full_name
    ? user.full_name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "US";

  return (
    <div className="dashboard-container">
      {sidebarOpen ? (
        <button
          type="button"
          className="dashboard-sidebar-backdrop"
          aria-label="Close menu"
          onClick={() => setSidebarOpen(false)}
        />
      ) : null}
      {/* Sidebar */}
      <aside className={`dashboard-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="dashboard-sidebar-header">
          <div className="auth-logo">
            <ActivityIcon size={24} />
            <span>MiniClinic</span>
          </div>
          <button
            className="menu-toggle"
            onClick={() => setSidebarOpen(false)}
            style={{ color: "#ffffff" }}
          >
            <XIcon size={20} />
          </button>
        </div>

        <nav className="dashboard-sidebar-nav">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`dashboard-sidebar-link ${isActive ? "active" : ""}`}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon size={18} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="dashboard-sidebar-footer">
          <div className="dashboard-user-card">
            <div className="dashboard-user-avatar">{initials}</div>
            <div className="dashboard-user-info">
              <span className="dashboard-user-name">{user?.full_name || "Guest"}</span>
              <span className="dashboard-user-role">{user?.role || "Patient"}</span>
            </div>
          </div>
          <button
            type="button"
            className="btn danger"
            onClick={handleLogout}
            style={{ width: "100%", padding: "0.6rem", fontSize: "0.88rem", display: "inline-flex", gap: "0.5rem", alignItems: "center", justifyContent: "center" }}
          >
            <LogoutIcon size={16} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Area */}
      <div className="dashboard-main">
        {/* Header */}
        <header className="dashboard-header">
          <div style={{ display: "flex", alignItems: "center" }}>
            <button className="menu-toggle" onClick={() => setSidebarOpen(true)}>
              <MenuIcon size={24} />
            </button>
            <h2 style={{ fontSize: "1.25rem", fontWeight: "700" }}>
              {pathname === "/appointments"
                ? "Appointments Dashboard"
                : pathname === "/records"
                ? "Clinical Medical Records"
                : pathname === "/prescriptions"
                ? "Prescribed Treatment Plans"
                : pathname === "/appointments/new"
                ? "Schedule New Appointment"
                : "Clinic Portal"}
            </h2>
          </div>
          
          <div className="row" style={{ gap: "0.75rem" }}>
            {user?.role === "patient" && pathname !== "/appointments/new" ? (
              <Link className="btn" href="/appointments/new">
                <PlusIcon size={16} />
                <span>New Appointment</span>
              </Link>
            ) : null}
            <button
              type="button"
              className="btn danger"
              onClick={handleLogout}
              style={{ display: "inline-flex", gap: "0.45rem", alignItems: "center" }}
            >
              <LogoutIcon size={16} />
              <span>Logout</span>
            </button>
          </div>
        </header>

        {/* Content */}
        <main className="dashboard-content">{children}</main>
      </div>
    </div>
  );
}
