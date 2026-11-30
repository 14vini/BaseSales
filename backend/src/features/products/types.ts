/** Product data shared by use-cases and repository. */

export interface ProductInput {
  name: string;
  category: string;
  imageUrl: string | null;
  priceCents: number;
  stockQty: number;
  minStockAlert: number;
  active: boolean;
}

export interface ProductIdResult {
  id: string;
}

export interface RestockResult {
  id: string;
  stockQty: number;
}
