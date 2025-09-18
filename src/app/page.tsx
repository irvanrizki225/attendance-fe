"use client";

import { useState, useCallback, useEffect } from "react";
import {
  Users,
  CheckCircle2,
  Clock,
  XCircle,
  LogIn,
  LogOut,
} from "lucide-react";

import type { ClockIn, ClockOut, Attendance, IndexRequest } from "@/type";
import { index as indexAttendance } from "@/api/attendance";
import { clockIn, clockOut } from "@/api/attendance";
import { toast } from "react-toastify";

export default function Dashboard() {
  // Data statis → gunakan konstanta
  const totalEmployees = 120;
  const presentToday = 85;
  const lateToday = 10;
  const absentToday = 25;

  const [employeeId, setEmployeeId] = useState("");
  const [attendanceData, setAttendanceData] = useState<Attendance[]>([]);

  const formatDateTime = (): string => {
    const date = new Date();
    const pad = (num: number) => String(num).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
      date.getDate()
    )} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(
      date.getSeconds()
    )}`;
  };

  const getAttendanceHistory = useCallback(async () => {
      try {
        const request: IndexRequest = { 
          limit: 9999, 
        } as IndexRequest;
        const response = await indexAttendance(request);
        setAttendanceData(response);
      } catch (error) {
        console.error("Error fetching attendance data:", error);
        toast.error("Gagal mengambil data absensi");
      } 
    }, []);

    useEffect(() => {
      getAttendanceHistory();
    }, [getAttendanceHistory]);

  const handleCheckIn = async () => {
    if (!employeeId) return;

    try {
      const response = await clockIn({
        employee_id: employeeId,
        clock_in: formatDateTime(),
      } as ClockIn);

      if (response == null) {
        setEmployeeId("");
        toast.success("Berhasil melakukan clock in");
      }
    } catch (err) {
      toast.error("Gagal melakukan clock in");
    }
  };

  const handleCheckOut = async () => {
    if (!employeeId) return;

    try {
      const response = await clockOut({
        employee_id: employeeId,
        clock_out: formatDateTime(),
      } as ClockOut);

      if (response == null) {
        setEmployeeId("");
        toast.success("Berhasil melakukan clock out");
      }
    } catch (err) {
      toast.error("Gagal melakukan clock out");
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900">Dashboard</h2>
        <p className="text-gray-600 mt-2">
          Ringkasan data absensi dan statistik karyawan
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          icon={<Users className="w-6 h-6" />}
          title="Total Karyawan"
          value={totalEmployees}
          bg="bg-blue-100"
          color="text-blue-600"
        />
        <StatCard
          icon={<CheckCircle2 className="w-6 h-6" />}
          title="Hadir Hari Ini"
          value={presentToday}
          bg="bg-green-100"
          color="text-green-600"
        />
        <StatCard
          icon={<Clock className="w-6 h-6" />}
          title="Terlambat"
          value={lateToday}
          bg="bg-yellow-100"
          color="text-yellow-600"
        />
        <StatCard
          icon={<XCircle className="w-6 h-6" />}
          title="Tidak Hadir"
          value={absentToday}
          bg="bg-red-100"
          color="text-red-600"
        />
      </div>

      {/* Quick Actions & Recent Attendance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Quick Actions */}
        <div className="glass-effect rounded-xl p-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">
            Absensi Cepat
          </h3>
          <div className="space-y-4">
            <div className="flex items-center space-x-4">
              <input
                type="text"
                placeholder="ID Karyawan (XZY202517090001)"
                className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
              />
            </div>
            <div className="flex space-x-4">
              <button
                onClick={handleCheckIn}
                className="flex-1 bg-green-500 hover:bg-green-600 text-white font-medium py-3 px-6 rounded-lg transition duration-200 transform hover:scale-105"
              >
                <LogIn className="w-5 h-5 inline mr-2" />
                Check In
              </button>
              <button
                onClick={handleCheckOut}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white font-medium py-3 px-6 rounded-lg transition duration-200 transform hover:scale-105"
              >
                <LogOut className="w-5 h-5 inline mr-2" />
                Check Out
              </button>
            </div>
          </div>
        </div>

        {/* Recent Attendance */}
        <div className="glass-effect rounded-xl p-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">
            Absensi Terbaru
          </h3>
          <div className="space-y-3">
            {attendanceData.map((att) => (
              <div
                key={att.employee_id}
                className="flex items-center justify-between py-2 border-b border-gray-200"
              >
                <div className="flex items-center space-x-3">
                  <div>
                    <p className="font-medium text-gray-900">{att.employee.name}</p>
                    <p className="text-sm text-gray-500">{att.employee_id}</p>
                  </div>
                </div>
                {/* <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">{att.date_attendance}</p>
                  <p
                    className={`text-xs ${
                      att.status === "Check In"
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    {att.status}
                  </p>
                </div> */}
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}

interface StatCardProps {
  icon: React.ReactNode;
  title: string;
  value: number;
  bg: string;
  color: string;
}

function StatCard({ icon, title, value, bg, color }: StatCardProps) {
  return (
    <div className="glass-effect rounded-xl p-6 card-hover">
      <div className="flex items-center">
        <div className={`p-3 rounded-full ${bg} ${color} mr-4`}>{icon}</div>
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
        </div>
      </div>
    </div>
  );
}
