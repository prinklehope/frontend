import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/hooks/useAuth";

export const metadata: Metadata = {
  title: "MediLink — Smart Hospital Network System",
  description: "Revolutionizing Indian healthcare with smart queue management, unified digital health records, and real-time analytics. Reducing wait times by 50%.",
  keywords: "hospital, healthcare, India, queue management, digital health records, MediLink",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
