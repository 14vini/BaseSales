import { isCategoryId } from '../src/shared/brand-config';
import { prisma } from '../src/infrastructure/prisma';

/** Prices are written as integer cents, never as decimals. */
const products = [
  { name: 'Chocolate Fudge Cake (whole)', category: 'cakes', priceCents: 6890, stockQty: 6, minStockAlert: 3 },
  { name: 'Carrot Cake Slice', category: 'cakes', priceCents: 1290, stockQty: 18, minStockAlert: 5 },
  { name: 'Red Velvet Slice', category: 'cakes', priceCents: 1390, stockQty: 12, minStockAlert: 5 },
  { name: 'Basque Cheesecake Slice', category: 'cakes', priceCents: 1490, stockQty: 2, minStockAlert: 6 }, // low stock
  { name: 'Sourdough Loaf', category: 'breads', priceCents: 1890, stockQty: 14, minStockAlert: 4 },
  { name: 'French Baguette', category: 'breads', priceCents: 990, stockQty: 22, minStockAlert: 6 },
  { name: 'Butter Croissant', category: 'breads', priceCents: 790, stockQty: 30, minStockAlert: 8 },
  { name: 'Cinnamon Roll', category: 'breads', priceCents: 890, stockQty: 16, minStockAlert: 5 },
  { name: 'Espresso', category: 'coffee', priceCents: 590, stockQty: 100, minStockAlert: 20 },
  { name: 'Cappuccino', category: 'coffee', priceCents: 890, stockQty: 80, minStockAlert: 20 },
  { name: 'Iced Latte', category: 'coffee', priceCents: 1090, stockQty: 60, minStockAlert: 15 },
  { name: 'Cold Brew', category: 'coffee', priceCents: 990, stockQty: 8, minStockAlert: 10 }, // low stock
  { name: 'Blueberry Muffin', category: 'other', priceCents: 690, stockQty: 20, minStockAlert: 6 },
  { name: 'Granola Bar', category: 'other', priceCents: 590, stockQty: 35, minStockAlert: 10 },
  { name: 'Bottled Water', category: 'other', priceCents: 390, stockQty: 48, minStockAlert: 12 },
];

async function main() {
  const badCategory = products.find((product) => !isCategoryId(product.category));
  if (badCategory) {
    throw new Error(`Seed category "${badCategory.category}" is not in brand-config.ts`);
  }

  await prisma.saleItem.deleteMany();
  await prisma.sale.deleteMany();
  await prisma.product.deleteMany();
  await prisma.product.createMany({ data: products });

  const lowStock = products.filter((product) => product.stockQty <= product.minStockAlert);
  console.log(`Seeded ${products.length} products (${lowStock.length} at/below alert).`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
