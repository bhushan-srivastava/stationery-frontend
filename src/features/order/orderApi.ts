import { apiRequest } from "../../shared/api/apiClient";
import type {
  CreateOrderRequest,
  OrderResponse,
  OrderStatus,
} from "./orderTypes";

export const orderApi = {
  getAll() {
    return apiRequest<OrderResponse[]>("/orders");
  },

  getByOrderCode(orderCode: string) {
    return apiRequest<OrderResponse>(`/orders/order-code/${orderCode}`);
  },

  getByEmployeeCode(employeeCode: string) {
    return apiRequest<OrderResponse[]>(`/orders/employee-code/${employeeCode}`);
  },

  getByProjectCode(projectCode: string) {
    return apiRequest<OrderResponse[]>(`/orders/project-code/${projectCode}`);
  },

  getByStatus(status: OrderStatus) {
    return apiRequest<OrderResponse[]>(`/orders/status/${status}`);
  },

  create(payload: CreateOrderRequest) {
    return apiRequest<OrderResponse>("/orders", {
      method: "POST",
      body: payload,
    });
  },

  updateStatus(orderCode: string, status: OrderStatus) {
    return apiRequest<OrderResponse>(`/orders/order-code/${orderCode}/status`, {
      method: "PATCH",
      body: { status },
    });
  },
};
