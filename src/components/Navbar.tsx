"use client";

import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, Building2, CalendarCheck, FileText } from "lucide-react";
import Link from 'next/link';

type TabKey = "/" | "employees" | "departments" | "attendances" | "reports";

const navItems: { key: TabKey; label: string; icon: React.ReactNode }[] = [
  { key: "/", label: "Dashboard", icon: <LayoutDashboard className="w-4 h-4 inline mr-2" /> },
  { key: "employees", label: "Karyawan", icon: <Users className="w-4 h-4 inline mr-2" /> },
  { key: "departments", label: "Departemen", icon: <Building2 className="w-4 h-4 inline mr-2" /> },
  { key: "attendances", label: "Absensi", icon: <CalendarCheck className="w-4 h-4 inline mr-2" /> },
  { key: "reports", label: "Laporan", icon: <FileText className="w-4 h-4 inline mr-2" /> },
];

export default function Navigation() {
  const pathname = usePathname();

  const isActive = (key: TabKey): boolean => {
    if (pathname === null) {
      return false; // or handle the null case as needed
    }

    if (key === "/") {
      return pathname === "/";
    }
    return pathname === `/${key}` || pathname.startsWith(`/${key}/`);
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex space-x-8">
          {navItems.map((item) => (
            <Link
              href={item.key === "/" ? "/" : `/${item.key}`}
              key={item.key}
              className={`nav-btn px-4 py-4 text-sm font-medium border-b-2 transition-colors ${isActive(item.key)
                  ? "border-indigo-500 text-indigo-600"
                  : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
            >
              {item.icon}
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}