import { catalogRepository } from '../features/catalog/repository';
import { getPosCatalog as getPosCatalogUseCase } from '../features/catalog/use-cases';
import type { PosCatalog } from '../features/catalog/use-cases';

export type { PosCatalog, PosCatalogProduct } from '../features/catalog/use-cases';

/** Function to get the POS catalog. */
export function getPosCatalog(): Promise<PosCatalog> {
  return getPosCatalogUseCase(catalogRepository);
}
