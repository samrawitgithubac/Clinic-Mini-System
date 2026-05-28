import "./globals.css";

export const metadata = {
  title: "Clinic Mini System",
  description: "Simple clinic appointment app",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
