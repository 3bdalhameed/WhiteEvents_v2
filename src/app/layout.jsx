// src/app/layout.jsx
import "./globals.css";

export const metadata = {
  title: "WhiteEvents by Farah | Luxury Wedding Planning Lebanon",
  description:
    "Bespoke luxury wedding planning, decoration, and coordination in Beirut and Lebanon. Over 200 weddings crafted with passion and precision.",
  openGraph: {
    title: "WhiteEvents by Farah",
    description: "Luxury wedding planning in Lebanon",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
