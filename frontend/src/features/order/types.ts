export type OrderProduct = {
  id: string;
  name: string;
  category: string;
  priceCents: number;
  stockQty: number;
  imageUrl: string | null;
};

export type OrderCategory = {
  id: string;
  label: string;
  products: OrderProduct[];
};
