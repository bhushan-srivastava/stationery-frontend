import { useCallback } from "react";
import { useApi } from "../../shared/hooks/useApi";
import { orderApi } from "./orderApi";
import type {
  CreateOrderRequest,
  OrderResponse,
  OrderStatus,
} from "./orderTypes";

export function useOrder() {
  const fetchOrders = useCallback(() => orderApi.getAll(), []);
  const ordersState = useApi<OrderResponse[]>(fetchOrders);

  async function createOrder(payload: CreateOrderRequest) {
    const createdOrder = await orderApi.create(payload);

    ordersState.setData((currentOrders) => {
      if (!currentOrders) {
        return [createdOrder];
      }

      return [createdOrder, ...currentOrders];
    });

    return createdOrder;
  }

  async function updateOrderStatus(orderCode: string, status: OrderStatus) {
    const updatedOrder = await orderApi.updateStatus(orderCode, status);

    ordersState.setData((currentOrders) => {
      if (!currentOrders) {
        return [updatedOrder];
      }

      return currentOrders.map((order) =>
        order.orderCode === orderCode ? updatedOrder : order,
      );
    });

    return updatedOrder;
  }

  async function getOrderByOrderCode(orderCode: string) {
    return orderApi.getByOrderCode(orderCode);
  }

  async function getOrdersByEmployeeCode(employeeCode: string) {
    return orderApi.getByEmployeeCode(employeeCode);
  }

  async function getOrdersByProjectCode(projectCode: string) {
    return orderApi.getByProjectCode(projectCode);
  }

  async function getOrdersByStatus(status: OrderStatus) {
    return orderApi.getByStatus(status);
  }

  return {
    orders: ordersState.data || [],
    loading: ordersState.loading,
    error: ordersState.error,
    refetch: ordersState.refetch,
    createOrder,
    updateOrderStatus,
    getOrderByOrderCode,
    getOrdersByEmployeeCode,
    getOrdersByProjectCode,
    getOrdersByStatus,
  };
}
