import { apiRequest } from "../../shared/api/apiClient";
import type {
  CreateStationeryItemRequest,
  ReplaceStationeryItemRequest,
  StationeryItemResponse,
} from "./stationeryTypes";

export const stationeryApi = {
  getAll() {
    return apiRequest<StationeryItemResponse[]>("/stationery-items");
  },

  getByItemCode(itemCode: string) {
    return apiRequest<StationeryItemResponse>(
      `/stationery-items/item-code/${itemCode}`,
    );
  },

  getByCategory(category: string) {
    return apiRequest<StationeryItemResponse[]>(
      `/stationery-items/category/${category}`,
    );
  },

  create(payload: CreateStationeryItemRequest) {
    return apiRequest<StationeryItemResponse>("/stationery-items", {
      method: "POST",
      body: payload,
    });
  },

  replace(itemCode: string, payload: ReplaceStationeryItemRequest) {
    return apiRequest<StationeryItemResponse>(
      `/stationery-items/item-code/${itemCode}`,
      {
        method: "PUT",
        body: payload,
      },
    );
  },

  remove(itemCode: string) {
    return apiRequest<void>(`/stationery-items/item-code/${itemCode}`, {
      method: "DELETE",
    });
  },
};
