import { productRepository } from '../features/products/repository';
import {
  createProduct as createProductUseCase,
  restockProduct as restockProductUseCase,
  updateProduct as updateProductUseCase,
} from '../features/products/use-cases';
import type { ActionResult } from '../shared/action-types';

/** Function to create a product. */
export function createProduct(
  formData: FormData,
): Promise<ActionResult<{ id: string }>> {
  return createProductUseCase(formData, productRepository);
}

/** Function to update a product. */
export function updateProduct(
  formData: FormData,
): Promise<ActionResult<{ id: string }>> {
  return updateProductUseCase(formData, productRepository);
}

/** Function to add stock to a product. */
export function restockProduct(
  formData: FormData,
): Promise<ActionResult<{ id: string; stockQty: number }>> {
  return restockProductUseCase(formData, productRepository);
}
