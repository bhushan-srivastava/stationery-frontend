import { apiRequest } from "../../shared/api/apiClient";
import type {
  CreateUserRequest,
  ReplaceUserRequest,
  UserResponse,
} from "./userTypes";

export const userApi = {
  getAll() {
    return apiRequest<UserResponse[]>("/users");
  },

  getByEmployeeCode(employeeCode: string) {
    return apiRequest<UserResponse>(`/users/employee-code/${employeeCode}`);
  },

  create(payload: CreateUserRequest) {
    return apiRequest<UserResponse>("/users", {
      method: "POST",
      body: payload,
    });
  },

  replace(employeeCode: string, payload: ReplaceUserRequest) {
    return apiRequest<UserResponse>(`/users/employee-code/${employeeCode}`, {
      method: "PUT",
      body: payload,
    });
  },

  remove(employeeCode: string) {
    return apiRequest<void>(`/users/employee-code/${employeeCode}`, {
      method: "DELETE",
    });
  },
};
