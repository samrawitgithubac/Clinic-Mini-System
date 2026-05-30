import "./globals.css";

export const metadata = {
  title: "Clinic Mini System - Patient & Administration Portal",
  description: "Secure patient onboarding, clinic appointment requests, medical records, and prescription management.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
