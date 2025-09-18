export interface IndexRequest {
    page: number | null;
    limit: number | null;
    search: string | null;
    sort_by: string | null;
    order_by: string | null;
    date: string | null;
    department_id: number | null;
}
export interface Employee {
  employee_id: string;
  name: string;
  department_id: number;
  department: Department;
  address: string;
}

export interface EmployeeItem {
  employee_id: string;
  name: string;
  department_id: number;
  department: Department;
  address: string;
}

export interface Department {
  id: number;
  department_name: string;
  max_clock_in_time: string;
  max_clock_out_time: string;
}

export interface Attendance {
  employee_id: string;
  employee: Employee;
  department_id: number;
  department: Department;
  attendance : AttendanceItem;
  date_attendance: string;
  attendance_type: number;
}

export interface AttendanceItem {
  clock_in: string;
  clock_out: string;
}

export interface AttendanceHistory {
  date_attendance: string;
}

export interface ClockIn {
  employee_id: string;
  clock_in: string;
}

export interface ClockOut {
  employee_id: string;
  clock_out: string;
}