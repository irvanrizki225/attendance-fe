"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { Filter } from "lucide-react";
import { DataTable } from "@/components/ui/DataTable";
import { ColumnDef } from "@tanstack/react-table";
import type { Attendance, Department, IndexRequest } from "@/type/index";
import { index as indexAttendance } from "@/api/attendance";
import { index as indexDepartment } from "@/api/department";
import { toast } from "react-toastify";

export default function AttendancePage() {
  // Get current date in YYYY-MM-DD format
  const currentDate = useMemo(() => {
    return new Date().toISOString().slice(0, 10);
  }, []);

  // States
  const [date, setDate] = useState<string>(currentDate);
  const [department, setDepartment] = useState<number | null>(null);
  const [attendanceData, setAttendanceData] = useState<Attendance[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Fetch attendance data
  const getAttendanceHistory = useCallback(async () => {
    try {
      setIsLoading(true);
      const request: IndexRequest = { 
        limit: 9999, 
        date: date, 
        department_id: department 
      } as IndexRequest;
      const response = await indexAttendance(request);
      setAttendanceData(response);
    } catch (error) {
      console.error("Error fetching attendance data:", error);
      toast.error("Gagal mengambil data absensi");
    } finally {
      setIsLoading(false);
    }
  }, [date, department]);

  // Fetch departments data
  const getDepartments = useCallback(async () => {
    try {
      const response = await indexDepartment({} as IndexRequest);
      setDepartments(response);
    } catch (error) {
      console.error("Error fetching departments:", error);
      toast.error("Gagal mengambil data departemen");
    }
  }, []);

  // Effects
  useEffect(() => {
    getDepartments();
  }, [getDepartments]);

  useEffect(() => {
    getAttendanceHistory();
  }, [getAttendanceHistory]);

  // Memoized filtered data (remove redundant filtering since API already filters)
  const filteredData = useMemo(() => {
    return attendanceData;
  }, [attendanceData]);

  // Memoized columns definition
  const columns: ColumnDef<Attendance>[] = useMemo(() => [
    {
      accessorKey: "attendance.attendance_id",
      header: "ID Absensi",
    },
    {
      accessorKey: "employee.name",
      header: "Nama Karyawan",
    },
    {
      accessorKey: "employee.department.department_name",
      header: "Departemen",
    },
    {
      accessorKey: "date_attendance",
      header: "Tanggal Absensi",
    },
    {
      accessorKey: "attendance_type",
      header: "Tipe",
      cell: ({ row }) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          row.original.attendance_type === 1 
            ? 'bg-green-100 text-green-800' 
            : 'bg-red-100 text-red-800'
        }`}>
          {row.original.attendance_type === 1 ? "Masuk" : "Keluar"}
        </span>
      ),
    },
    {
      accessorKey: "clock_time",
      header: "Waktu Absensi",
      cell: ({ row }) => (
        <span className="font-mono">
          {row.original.attendance_type === 1 
            ? row.original.attendance.clock_in 
            : row.original.attendance.clock_out}
        </span>
      ),
    },
  ], []);

  // Handlers
  const handleDateChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setDate(e.target.value);
  }, []);

  const handleDepartmentChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setDepartment(value === "all" ? null : Number(value));
  }, []);

  const handleReset = useCallback(() => {
    setDate(currentDate);
    setDepartment(null);
  }, [currentDate]);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-gray-900">Data Absensi</h2>
        <p className="text-gray-600 mt-2">
          Monitor dan kelola data absensi karyawan
        </p>
      </div>

      {/* Filter Section */}
      <div className="glass-effect rounded-xl p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div>
            <label htmlFor="date-filter" className="block text-sm font-medium text-gray-700 mb-2">
              Tanggal
            </label>
            <input
              id="date-filter"
              type="date"
              value={date}
              onChange={handleDateChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors"
            />
          </div>

          <div>
            <label htmlFor="department-filter" className="block text-sm font-medium text-gray-700 mb-2">
              Departemen
            </label>
            <select
              id="department-filter"
              value={department === null ? "all" : String(department)}
              onChange={handleDepartmentChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors"
            >
              <option value="all">Semua Departemen</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.department_name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <button
              onClick={handleReset}
              disabled={isLoading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 disabled:cursor-not-allowed text-white font-medium py-2 px-4 rounded-lg flex items-center justify-center space-x-2 transition-colors duration-200"
              aria-label="Reset filter"
            >
              <Filter className="w-5 h-5" />
              <span>Reset Filter</span>
            </button>
          </div>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <DataTable
          columns={columns}
          data={filteredData}
          pageSize={10}
          showPagination={true}
          showDataCount={true}
          maxDataToShow={10}
          emptyMessage="Tidak ada data absensi ditemukan"
          isLoading={isLoading}
        />
      </div>
    </main>
  );
}