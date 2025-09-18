import type { Attendance, IndexRequest, ClockIn, ClockOut } from "@/type/index";
import { getRequest, postRequest, putRequest } from "@/lib/api";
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

export const index = async (params: IndexRequest): Promise<Attendance[]> => {
    const query = queryString.stringify(params);
    const response: AxiosResponse<ApiResponse<Attendance[]>> = await getRequest(
        `/attendances?${query}`,
    );

    return response.data?.data?.length ? response.data.data : [];
};

export const clockIn = async (req: ClockIn): Promise<Attendance> => {
    const response: AxiosResponse<ApiResponse<Attendance>> = await postRequest(
        `/attendances/clock-in`, req
    );

    return response.data.data;
};

export const clockOut = async (req: ClockOut): Promise<Attendance> => {
    const response: AxiosResponse<ApiResponse<Attendance>> = await putRequest(
        `/attendances/clock-out`, req
    );

    return response.data.data;
};