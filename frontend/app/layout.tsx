import type { Metadata } from "next";
import { NavbarClient } from "@/components/layout/navbar-client";
import "./globals.css";

export const metadata: Metadata = {
  title: "FocusHub",
  description: "Real-time collaborative study rooms for focus, accountability, and momentum."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <NavbarClient />
        {children}
      </body>
    </html>
  );
}
