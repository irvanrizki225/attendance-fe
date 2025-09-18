"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { Plus, Search, Edit, Trash2, X } from "lucide-react";
import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/ui/DataTable";
import { 
  index as indexDepartment,
  addDepartment,
  updateDepartment,
  deleteDepartment
} from "@/api/department";
import type {
  IndexRequest,
  Department,
} from "@/type/index";
import { toast } from "react-toastify";

export default function Departmentss() {
  const [showModal, setShowModal] = useState(false);
  const [editDepartments, setEditDepartments] = useState<Department | null>(null);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [search, setSearch] = useState("");
  const [pageSize, setPageSize] = useState(5);
  // const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);

  const getDepartmentss = useCallback(
    async () => {
      try {
        setLoading(true);
        const response = await indexDepartment({
          limit: 9999,
        } as IndexRequest);

        if (response.length === 0) {
          toast.error("Data karyawan tidak ditemukan");
        }

        setDepartments(response ?? []);
      } catch (err) {
        toast.error("Gagal mengambil data karyawan");
      } finally {
        setLoading(false);
      }
    },
    [pageSize],
  );

  useEffect(() => {
    getDepartmentss();
  }, [getDepartmentss]);

  const getDepartments = useCallback(async () => {
    try {
      const response = await indexDepartment({} as IndexRequest);
      setDepartments(response ?? []);
    } catch {
      toast.error("Gagal mengambil data departemen");
    }
  }, []);

  const handleSave = async (department: Department) => {
    try {
      if (department?.id > 0) {
        await updateDepartment({
          id : department?.id,
          department_name: department?.department_name,
          max_clock_in_time: department?.max_clock_in_time,
          max_clock_out_time: department?.max_clock_out_time
        } as Department);
        toast.success("Data karyawan berhasil diupdate");
      } else {
        await addDepartment({
          id : department?.id,
          department_name: department?.department_name,
          max_clock_in_time: department?.max_clock_in_time,
          max_clock_out_time: department?.max_clock_out_time
        } as Department);
        toast.success("Data karyawan berhasil ditambahkan");
      }

      setShowModal(false);
      setEditDepartments(null);
      getDepartmentss();
    } catch {
      toast.error("Operasi gagal, silakan coba lagi");
    }
  };

  const handleDelete = useCallback(
    async (id: number) => {
      try {
        await deleteDepartment(id);
        toast.success("Data karyawan berhasil dihapus");
        getDepartmentss();
      } catch {
        toast.error("Gagal menghapus data karyawan");
      }
    },
    [getDepartmentss],
  );

  const columns: ColumnDef<Department>[] = useMemo(
    () => [
      { accessorKey: "id", header: "ID Departemen" },
      { accessorKey: "department_name", header: "Nama Departemen" },
      { accessorKey: "max_clock_in_time", header: "Max Jam Masuk" },
      { accessorKey: "max_clock_out_time", header: "Max Jam Keluar" },
      {
        id: "actions",
        header: "Aksi",
        cell: ({ row }) => (
          <div className="flex space-x-2">
            <button
              className="text-indigo-600 hover:text-indigo-900 flex items-center"
              onClick={() => {
                setEditDepartments(row.original);
                setShowModal(true);
                getDepartments();
              }}
            >
              <Edit className="w-4 h-4 mr-1" />
            </button>
            <button
              onClick={() => handleDelete(row.original.id)}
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

  const filteredDepartmentss = useMemo(() => {
    if (!search) return departments;
    return departments.filter((department) =>
      department.department_name.toLowerCase().includes(search.toLowerCase())
    );
  }, [departments, search]);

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
              setEditDepartments(null);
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
              data={filteredDepartmentss}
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
        <DepartmentsModal
          onClose={() => {
            setShowModal(false);
            setEditDepartments(null);
          }}
          onSave={handleSave}
          department={editDepartments}
          departments={departments}
        />
      )}
    </main>
  );
}

function DepartmentsModal({
  onClose,
  onSave,
  department,
}: {
  onClose: () => void;
  onSave: (department: Department) => void;
  department: Department | null;
  departments: Department[];
}) {
  const [form, setForm] = useState<Department>(
  {
    id: department?.id || 0,
    department_name: department?.department_name || "",
    max_clock_in_time: department?.id ? department?.max_clock_in_time.substring(0, 5) : "",
    max_clock_out_time: department?.id ? department?.max_clock_in_time.substring(0, 5) : "",
  }
  );

  const handleChange = (key: keyof Department, value: string) => {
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
          {department ? "Edit Karyawan" : "Tambah Karyawan"}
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
            placeholder="Nama Departemen"
            value={form.department_name}
            onChange={(e) => handleChange("department_name", e.target.value)}
            className="w-full border rounded-lg px-3 py-2"
            required
          />

          <input
            type="time"
            placeholder="Jam Masuk"
            value={form.max_clock_in_time}
            onChange={(e) => handleChange("max_clock_in_time", e.target.value)}
            className="w-full border rounded-lg px-3 py-2"
            required
          />

          <input
            type="time"
            placeholder="Jam Keluar"
            value={form.max_clock_out_time}
            onChange={(e) => handleChange("max_clock_out_time", e.target.value)}
            className="w-full border rounded-lg px-3 py-2"
            required
          />

          <button
            type="submit"
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-4 rounded-lg w-full"
          >
            {department ? "Simpan" : "Tambah"}
          </button>
        </form>
      </div>
    </div>
  );
}
