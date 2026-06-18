import { useCallback } from "react";
import { useApi } from "../../shared/hooks/useApi";
import { stationeryApi } from "./stationeryApi";
import type {
  CreateStationeryItemRequest,
  ReplaceStationeryItemRequest,
  StationeryItemResponse,
} from "./stationeryTypes";

export function useStationery() {
  const fetchItems = useCallback(() => stationeryApi.getAll(), []);
  const stationeryState = useApi<StationeryItemResponse[]>(fetchItems);

  async function createItem(payload: CreateStationeryItemRequest) {
    const createdItem = await stationeryApi.create(payload);

    stationeryState.setData((currentItems) => {
      if (!currentItems) {
        return [createdItem];
      }

      return [createdItem, ...currentItems];
    });

    return createdItem;
  }

  async function replaceItem(
    itemCode: string,
    payload: ReplaceStationeryItemRequest,
  ) {
    const updatedItem = await stationeryApi.replace(itemCode, payload);

    stationeryState.setData((currentItems) => {
      if (!currentItems) {
        return [updatedItem];
      }

      return currentItems.map((item) =>
        item.itemCode === itemCode ? updatedItem : item,
      );
    });

    return updatedItem;
  }

  async function deleteItem(itemCode: string) {
    await stationeryApi.remove(itemCode);

    stationeryState.setData((currentItems) => {
      if (!currentItems) {
        return [];
      }

      return currentItems.filter((item) => item.itemCode !== itemCode);
    });
  }

  return {
    items: stationeryState.data || [],
    loading: stationeryState.loading,
    error: stationeryState.error,
    refetch: stationeryState.refetch,
    createItem,
    replaceItem,
    deleteItem,
  };
}
