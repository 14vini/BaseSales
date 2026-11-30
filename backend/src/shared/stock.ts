/** Function to check if a product is low on stock. */
export function isLowStock(product: {
  stockQty: number;
  minStockAlert: number;
}): boolean {
  return product.stockQty <= product.minStockAlert;
}
