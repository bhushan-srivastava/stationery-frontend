export type OrderStatus =
  | "CREATED"
  | "APPROVED"
  | "REJECTED"
  | "FULFILLED"
  | "CANCELLED";

export type CreateOrderItemRequest = {
  itemCode: string;
  quantity: number;
};

export type CreateOrderRequest = {
  employeeCode: string;
  projectCode: string;
  items: CreateOrderItemRequest[];
};

export type OrderItemResponse = {
  itemCode: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
};

export type OrderResponse = {
  orderCode: string;
  employeeCode: string;
  projectCode: string;
  status: OrderStatus;
  totalAmount: number;
  items: OrderItemResponse[];
  createdAt: string;
  updatedAt: string;
};
