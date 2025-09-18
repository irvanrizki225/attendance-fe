"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { Plus, Search, Edit, Trash2, X } from "lucide-react";
import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/ui/DataTable";
import {
  index as indexEmployee,
  addEmployee,
  updateEmployee,
  deleteEmployee,
} from "@/api/employee";
import { index as indexDepartment } from "@/api/department";
import type {
  IndexRequest,
  Employee,
  Department,
  EmployeeItem,
} from "@/type/index";
import { toast } from "react-toastify";

export default function Employees() {
  const [showModal, setShowModal] = useState(false);
  const [editEmployee, setEditEmployee] = useState<Employee | null>(null);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [search, setSearch] = useState("");
  const [pageSize, setPageSize] = useState(5);
  // const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);

  const getEmployees = useCallback(
    async () => {
      try {
        setLoading(true);
        const response = await indexEmployee({
          limit: 9999,
        } as IndexRequest);

        if (response.length === 0) {
          toast.error("Data karyawan tidak ditemukan");
        }

        setEmployees(response ?? []);
      } catch (err) {
        toast.error("Gagal mengambil data karyawan");
      } finally {
        setLoading(false);
      }
    },
    [pageSize],
  );

  useEffect(() => {
    getEmployees();
  }, [getEmployees]);

  const getDepartments = useCallback(async () => {
    try {
      const response = await indexDepartment({} as IndexRequest);
      setDepartments(response ?? []);
    } catch {
      toast.error("Gagal mengambil data departemen");
    }
  }, []);

  const handleSave = async (employee: EmployeeItem) => {
    try {
      if (employee?.employee_id) {
        await updateEmployee({
          employee_id: employee?.employee_id,
          name: employee?.name,
          department_id: employee?.department_id,
          address: employee?.address,
        } as Employee);
        toast.success("Data karyawan berhasil diupdate");
      } else {
        await addEmployee({
          employee_id: employee?.employee_id,
          name: employee?.name,
          department_id: employee?.department_id,
          address: employee?.address,
        } as Employee);
        toast.success("Data karyawan berhasil ditambahkan");
      }

      setShowModal(false);
      setEditEmployee(null);
      getEmployees();
    } catch {
      toast.error("Operasi gagal, silakan coba lagi");
    }
  };

  const handleDelete = useCallback(
    async (id: string) => {
      try {
        await deleteEmployee(id);
        toast.success("Data karyawan berhasil dihapus");
        getEmployees();
      } catch {
        toast.error("Gagal menghapus data karyawan");
      }
    },
    [getEmployees],
  );

  const columns: ColumnDef<Employee>[] = useMemo(
    () => [
      { accessorKey: "employee_id", header: "ID Karyawan" },
      { accessorKey: "name", header: "Nama" },
      { accessorKey: "department.department_name", header: "Departemen" },
      { accessorKey: "address", header: "Alamat" },
      {
        id: "actions",
        header: "Aksi",
        cell: ({ row }) => (
          <div className="flex space-x-2">
            <button
              className="text-indigo-600 hover:text-indigo-900 flex items-center"
              onClick={() => {
                setEditEmployee(row.original);
                setShowModal(true);
                getDepartments();
              }}
            >
              <Edit className="w-4 h-4 mr-1" />
            </button>
            <button
              onClick={() => handleDelete(row.original.employee_id)}
              className="text-red-600 hover:text-red-900 flex items-center"
            >
              <Trash2 className="w-4 h-4 mr-1" />
            </button>
          </div>
        ),
      },
    ],
    [getDepartments, handleDelete],
  );

  const filteredEmployees = useMemo(() => {
    if (!search) return employees;
    return employees.filter((emp) =>
      emp.name.toLowerCase().includes(search.toLowerCase()) ||
      emp.employee_id.toLowerCase().includes(search.toLowerCase()) ||
      String(emp.department?.department_name).toLowerCase().includes(search.toLowerCase())
    );
  }, [employees, search]);

  if (loading) {
    return (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Loading...</h2>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="fade-in">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">
              Manajemen Karyawan
            </h2>
            <p className="text-gray-600 mt-2">
              Kelola data karyawan dan informasi departemen
            </p>
          </div>
          <button
            onClick={() => {
              setEditEmployee(null);
              setShowModal(true);
              getDepartments();
            }}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-4 rounded-lg flex items-center space-x-2 transition duration-200"
          >
            <Plus className="w-5 h-5" />
            <span>Tambah Karyawan</span>
          </button>
        </div>

        <div className="glass-effect rounded-xl overflow-hidden">
          <div className="p-6 border-b border-gray-200 flex justify-between items-center">
            <div className="relative">
              <input
                type="text"
                placeholder="Cari karyawan..."
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent w-64"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <Search className="w-5 h-5 text-gray-400 absolute left-3 top-2.5" />
            </div>

            <select
              className="pl-2 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent w-20"
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
            >
              {[5, 10, 20, 50].map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="p-6 text-center text-gray-500">
              Sedang memuat data...
            </div>
          ) : (
            <DataTable
              columns={columns}
              data={filteredEmployees}
              pageSize={pageSize}
              maxDataToShow={1000}
              showDataCount={false}
              showPagination={true}
              emptyMessage="Belum ada data tersedia"
              isLoading={loading}
            />
          )}
        </div>
      </div>

      {showModal && (
        <EmployeeModal
          onClose={() => {
            setShowModal(false);
            setEditEmployee(null);
          }}
          onSave={handleSave}
          employee={editEmployee}
          departments={departments}
        />
      )}
    </main>
  );
}

function EmployeeModal({
  onClose,
  onSave,
  employee,
  departments,
}: {
  onClose: () => void;
  onSave: (employee: EmployeeItem) => void;
  employee: Employee | null;
  departments: Department[];
}) {
  const [form, setForm] = useState<EmployeeItem>(
    {
      employee_id: employee?.employee_id || "",
      name: employee?.name || "",
      department_id: employee?.department_id || 0,
      department: departments.find((dep) => dep.id === employee?.department_id) || departments[0],
      address: employee?.address || ""
    }
  );

  const handleChange = (key: keyof Employee, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-lg p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
        >
          <X className="w-5 h-5" />
        </button>

        <h3 className="text-xl font-bold mb-4">
          {employee ? "Edit Karyawan" : "Tambah Karyawan"}
        </h3>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSave(form);
          }}
          className="space-y-4"
        >
          <input
            type="text"
            placeholder="Nama"
            value={form.name}
            onChange={(e) => handleChange("name", e.target.value)}
            className="w-full border rounded-lg px-3 py-2"
            required
          />

          <select
            value={form.department_id}
            onChange={(e) => handleChange("department_id", e.target.value)}
            className="w-full border rounded-lg px-3 py-2"
            required
          >
            <option value="0">Pilih Departemen</option>
            {departments.map((dept) => (
              <option key={dept.id} value={dept.id}>
                {dept.department_name}
              </option>
            ))}
          </select>

          <input
            type="text"
            placeholder="Alamat"
            value={form.address}
            onChange={(e) => handleChange("address", e.target.value)}
            className="w-full border rounded-lg px-3 py-2"
            required
          />

          <button
            type="submit"
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-4 rounded-lg w-full"
          >
            {employee ? "Simpan" : "Tambah"}
          </button>
        </form>
      </div>
    </div>
  );
}
