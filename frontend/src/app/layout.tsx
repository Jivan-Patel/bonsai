import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import DashboardLayout from "@/components/DashboardLayout";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter"
});

export const metadata: Metadata = {
  title: "bonsai — Client & Project Management Platform",
  description: "Modern Client & Project Management Platform for Clients, Projects, Tasks, Deliverables, and Payments."
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-white text-neutral-900 antialiased selection:bg-[#eefaf0] selection:text-[#1b8e1d]">
        <DashboardLayout>{children}</DashboardLayout>
      </body>
    </html>
  );
}
