import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import prisma from '../config/db.js';
import { FIX_NAME, groupPrice, setDrinksRegularPrices } from './drinks-regular-prices-nov-2026.js';

const integrationDescribe = process.env.RUN_POSTGRES_INTEGRATION === 'true' ? describe : describe.skip;
const NAMES = ['Castle Lager', 'Stella Artois', 'Malibu Coconut Rum Liqueur', 'Jameson Original Irish', 'Sol', "Redd's Dry"];

describe('group price under a regular shop price', () => {
  it('sits 5 to 15% under the shop price', () => {
    expect(groupPrice(299.99, 325.92)).toBe(284.99);
    expect(groupPrice(4799.88, 3000)).toBe(4079.9);
    expect(groupPrice(4799.88, 4300)).toBe(4300);
    expect(groupPrice(100, null)).toBe(90);
  });
});

integrationDescribe('drinks re-checked against the shops (real database)', () => {
  beforeAll(async () => {
    await prisma.dataFix.deleteMany({ where: { name: FIX_NAME } });
    await prisma.sku.deleteMany({ where: { name: { in: NAMES } } });
    const beer = { category: 'BEER', productType: 'BEVERAGE', unitsPerCase: 24, retailPriceSource: 'ESTIMATE' };
    await prisma.sku.create({ data: { ...beer, name: 'Castle Lager', bottleFormat: 'Dumpy (330ml)', casePriceZAR: 325.92, retailPriceZAR: 553.63 } });
    await prisma.sku.create({ data: { ...beer, name: 'Stella Artois', bottleFormat: 'Can (500ml)', casePriceZAR: 442.32, retailPriceZAR: 622.86 } });
    await prisma.sku.create({ data: { ...beer, name: 'Sol', bottleFormat: 'Dumpy (330ml)' } });
    await prisma.sku.create({ data: { ...beer, category: 'CIDER_RTD', name: "Redd's Dry", bottleFormat: 'Dumpy (330ml)', casePriceZAR: 372.48, retailPriceZAR: 622.86 } });
    const spirit = { productType: 'BEVERAGE', bottleFormat: '750ml Bottle', unitsPerCase: 12, retailPriceSource: 'ESTIMATE' };
    await prisma.sku.create({ data: { ...spirit, category: 'LIQUEUR', name: 'Malibu Coconut Rum Liqueur', casePriceZAR: 2073.6, retailPriceZAR: 3597.6 } });
    await prisma.sku.create({ data: { ...spirit, category: 'WHISKY', name: 'Jameson Original Irish', casePriceZAR: 3000, retailPriceZAR: 4199.88 } });
  });
  afterAll(async () => {
    await prisma.sku.deleteMany({ where: { name: { in: NAMES } } });
    await prisma.dataFix.deleteMany({ where: { name: FIX_NAME } });
    await prisma.$disconnect();
  });

  it('sets regular shop prices, sizes and case sizes, keeps group prices under them and above specials, once', async () => {
    const result = await setDrinksRegularPrices();
    expect(result.skipped).toBe(false);
    const get = (name) => prisma.sku.findFirst({ where: { name } });

    const castle = await get('Castle Lager');
    expect([Number(castle.retailPriceZAR), castle.retailPriceSource, Number(castle.casePriceZAR)]).toEqual([299.99, 'VERIFIED', 284.99]);

    const stella = await get('Stella Artois');
    expect(stella.bottleFormat).toBe('Can (410ml)');
    expect(Number(stella.retailPriceZAR)).toBe(369.99);
    expect(Number(stella.casePriceZAR)).toBe(351.49);

    const sol = await get('Sol');
    expect([Number(sol.retailPriceZAR), Number(sol.casePriceZAR)]).toEqual([374.99, 337.49]);

    // A sister flavour's price: kept as an estimate, not shown as a shop price.
    const redds = await get("Redd's Dry");
    expect([redds.retailPriceSource, Number(redds.retailPriceZAR), Number(redds.casePriceZAR)]).toEqual(['ESTIMATE', 254.99, 242.24]);

    const malibu = await get('Malibu Coconut Rum Liqueur');
    expect([malibu.unitsPerCase, Number(malibu.retailPriceZAR), Number(malibu.casePriceZAR)]).toEqual([6, 1199.94, 1036.8]);

    // Jameson: 85% of R4799.88 is R4079.90, but Tops sells it at R359.99 a bottle.
    const jameson = await get('Jameson Original Irish');
    expect(Number(jameson.casePriceZAR)).toBe(4319.88);
    expect(jameson.retailPriceSource).toBe('VERIFIED');

    expect(await setDrinksRegularPrices()).toMatchObject({ skipped: true });
  });
});
