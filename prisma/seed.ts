import { PrismaClient, ProductType, UserRole } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('[seed] Seeding Apotek Sarasehat database...');

  // 1. System Settings
  const settings = [
    { key: 'defaultTaxRate', value: '11', description: 'Tarif PPN default (%)' },
    {
      key: 'defaultPriceTaxIncluded',
      value: 'false',
      description: 'Default harga jual master belum termasuk PPN (raw price)',
    },
    {
      key: 'allowNegativeStock',
      value: 'true',
      description: 'Izinkan stok minus sementara saat transaksi POS',
    },
    { key: 'timezone', value: 'Asia/Jakarta', description: 'Timezone operasional apotek' },
    { key: 'currency', value: 'IDR', description: 'Mata uang default' },
    {
      key: 'locationName',
      value: 'GL25047 - Sarasehat',
      description: 'Nama lokasi/cabang apotek',
    },
  ];

  for (const setting of settings) {
    await prisma.systemSetting.upsert({
      where: { key: setting.key },
      update: {},
      create: setting,
    });
  }

  // 2. Default Users (3 Roles: SUPER_ADMIN, OWNER, CASHIER)
  const superAdminPasswordHash = await bcrypt.hash('MochKahfi2', 10);
  const defaultPasswordHash = await bcrypt.hash('Sarasehat123!', 10);

  const users = [
    {
      username: 'sarasehat-admin',
      email: 'admin@sarasehat.com',
      fullName: 'Sarasehat Admin',
      role: UserRole.SUPER_ADMIN,
      passwordHash: superAdminPasswordHash,
    },
    {
      username: 'owner',
      email: 'owner@sarasehat.local',
      fullName: 'Owner Sarasehat',
      role: UserRole.OWNER,
      passwordHash: defaultPasswordHash,
    },
    {
      username: 'kasir1',
      email: 'kasir1@sarasehat.local',
      fullName: 'Kasir Sarasehat 1',
      role: UserRole.CASHIER,
      passwordHash: defaultPasswordHash,
    },
  ];

  for (const user of users) {
    await prisma.user.upsert({
      where: { username: user.username },
      update:
        user.username === 'sarasehat-admin'
          ? {
              email: user.email,
              fullName: user.fullName,
              role: user.role,
              passwordHash: user.passwordHash,
              isActive: true,
            }
          : {},
      create: user,
    });
  }

  // 3. Default Units
  const unitDefs = [
    { code: 'BOX', name: 'BOX' },
    { code: 'STR', name: 'STRIP' },
    { code: 'KAPLET', name: 'KAPSULE TABLET' },
    { code: 'TAB', name: 'TABLET' },
    { code: 'AMP', name: 'AMPUL' },
    { code: 'BTL', name: 'BOTOL' },
    { code: 'PCS', name: 'PCS' },
  ];

  const unitMap = new Map<string, string>();
  for (const unit of unitDefs) {
    const saved = await prisma.unit.upsert({
      where: { code: unit.code },
      update: {},
      create: unit,
    });
    unitMap.set(unit.code, saved.id);
  }

  // 4. Default Customer (Regular) & Doctor (Internal)
  await prisma.customer.upsert({
    where: { code: 'REGULAR' },
    update: {},
    create: {
      code: 'REGULAR',
      type: '01 - Regular',
      name: 'Regular',
      address: '-',
      phone: '-',
    },
  });

  const existingInternalDoctor = await prisma.doctor.findFirst({
    where: { isInternal: true },
  });
  if (!existingInternalDoctor) {
    await prisma.doctor.create({
      data: {
        name: 'Internal',
        isInternal: true,
      },
    });
  }

  // 5. Sample Product from GPOS Reference (CITICOLINE MAHAKAM 1000 MG BOX 5 STR @ 6 KAPL)
  const boxId = unitMap.get('BOX')!;
  const strId = unitMap.get('STR')!;
  const kapletId = unitMap.get('KAPLET')!;

  const sampleProduct = await prisma.product.upsert({
    where: { plu: '306066' },
    update: {},
    create: {
      plu: '306066',
      sku: '306066',
      barcode: '306066',
      name: 'CITICOLINE MAHAKAM 1000 MG BOX 5 STR @ 6 KAPL',
      productType: ProductType.INVENTORY,
      rackLocation: 'A-01',
      baseUnitId: kapletId,
      purchasePrice: 0,
      marginPercent: 0,
      stockQtyBase: 0,
      isBatchTracked: true,
      isOnlineSku: false,
    },
  });

  const conversions = [
    { unitId: boxId, conversionToBase: 30, isLargest: true, isPurchaseDefault: true },
    { unitId: strId, conversionToBase: 6, isLargest: false, isPurchaseDefault: false },
    { unitId: kapletId, conversionToBase: 1, isLargest: false, isPurchaseDefault: false },
  ];

  for (const conv of conversions) {
    await prisma.productUnitConversion.upsert({
      where: {
        productId_unitId: {
          productId: sampleProduct.id,
          unitId: conv.unitId,
        },
      },
      update: {},
      create: {
        productId: sampleProduct.id,
        ...conv,
      },
    });
  }

  await prisma.productPrice.upsert({
    where: {
      productId_unitId_tierName: {
        productId: sampleProduct.id,
        unitId: kapletId,
        tierName: 'Harga Jual 1',
      },
    },
    update: {},
    create: {
      productId: sampleProduct.id,
      unitId: kapletId,
      tierName: 'Harga Jual 1',
      price: 0,
      isTaxIncluded: false,
    },
  });

  console.log('[seed] Seeding completed successfully.');
}

main()
  .catch((err) => {
    console.error('[seed] Failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
