import type { IndexRequest, Employee } from "@/type/index";
import { getRequest, postRequest, putRequest, deleteRequest } from "@/lib/api";
import queryString from "query-string";
import type { AxiosResponse } from "axios";

interface ApiResponse<T> {
  data: T;
  meta: {
    code: number;
    message: string;
    status: string;
  };
}

const handleResponse = <T>(response: AxiosResponse<ApiResponse<T>>): T => {
  const { data } = response.data;
  return data;
};

export const index = async (params: IndexRequest): Promise<Employee[]> => {
  const query = queryString.stringify(params);
  const response: AxiosResponse<ApiResponse<Employee[]>> = await getRequest(
    `/employees?${query}`,
  );

  return response.data?.data?.length ? response.data.data : [];
};

export const updateEmployee = async (
  employee: Employee,
): Promise<Employee> => {
  const response: AxiosResponse<ApiResponse<Employee>> = await putRequest(
    `/employees/${employee.employee_id}`,
    employee,
  );

  return handleResponse<Employee>(response);
};

export const getEmployeeById = async (id: string): Promise<Employee> => {
  const response: AxiosResponse<ApiResponse<Employee>> = await getRequest(
    `/employees/${id}`,
  );

  return response.data.data;
};

export const addEmployee = async (employee: Employee): Promise<Employee> => {
  const response: AxiosResponse<ApiResponse<Employee>> = await postRequest(
    "/employees",
    employee,
  );

  return handleResponse<Employee>(response);
};

export const deleteEmployee = async (id: string): Promise<boolean> => {
  const response: AxiosResponse<ApiResponse<null>> = await deleteRequest(
    `/employees/${id}`,
  );

  handleResponse<null>(response);
  return true;
};