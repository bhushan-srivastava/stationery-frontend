export type StationeryItemResponse = {
  itemCode: string;
  itemName: string;
  category: string;
  description: string | null;
  availableQuantity: number;
  unitPrice: number;
  createdAt: string;
  updatedAt: string;
};

export type CreateStationeryItemRequest = {
  itemCode: string;
  itemName: string;
  category: string;
  description: string | null;
  availableQuantity: number;
  unitPrice: number;
};

export type ReplaceStationeryItemRequest = {
  itemName: string;
  category: string;
  description: string | null;
  availableQuantity: number;
  unitPrice: number;
};
