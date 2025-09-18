import type { Metadata } from "next";
import "./globals.css";
import dynamic from "next/dynamic";
import Navbar from "@/components/Navbar";
import { ToastContainer } from 'react-toastify';

const Header = dynamic(() => import("@/components/Header"));

export const metadata: Metadata = {
  title: "Sistem Manajemen Absensi",
  description: "Sistem Manajemen Absensi",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-gray-50">
        <Header />
        <Navbar />
        <ToastContainer />
        {children}
      </body>
    </html>
  );
}