import type { IndexRequest, Department } from "@/type/index";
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

export const index = async (params: IndexRequest): Promise<Department[]> => {
  const query = queryString.stringify(params);
  const response: AxiosResponse<ApiResponse<Department[]>> = await getRequest(
    `/departments?${query}`,
  );

  return response.data?.data?.length ? response.data.data : [];
};

export const updateDepartment = async (
  employee: Department,
): Promise<Department> => {
  const response: AxiosResponse<ApiResponse<Department>> = await putRequest(
    `/departments/${employee.id}`,
    employee,
  );

  return handleResponse<Department>(response);
};

export const getDepartmentById = async (id: number): Promise<Department> => {
  const response: AxiosResponse<ApiResponse<Department>> = await getRequest(
    `/departments/${id}`,
  );

  return response.data.data;
};

export const addDepartment = async (employee: Department): Promise<Department> => {
  const response: AxiosResponse<ApiResponse<Department>> = await postRequest(
    "/departments",
    employee,
  );

  return handleResponse<Department>(response);
};

export const deleteDepartment = async (id: number): Promise<boolean> => {
  const response: AxiosResponse<ApiResponse<null>> = await deleteRequest(
    `/departments/${id}`,
  );

  handleResponse<null>(response);
  return true;
};