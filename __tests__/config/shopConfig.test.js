import { describe, it, expect } from 'vitest';
import { petShop, itemShop, shopItems, petGrowthTable, getGrowthNeeded } from '../../src/config/shopConfig';

describe('shopConfig', () => {

  // ========== petShop ==========

  describe('petShop', () => {
    it('should contain 4 pets with complete fields', () => {
      expect(petShop).toHaveLength(4);

      petShop.forEach((pet) => {
        expect(pet).toHaveProperty('id');
        expect(pet).toHaveProperty('name');
        expect(pet).toHaveProperty('price');
        expect(pet).toHaveProperty('type');
        expect(pet.type).toBe('pet');
        expect(pet).toHaveProperty('icon');
        expect(pet).toHaveProperty('description');
      });
    });

    it('should have unique IDs', () => {
      const ids = petShop.map((p) => p.id);
      expect(ids.length).toBe(new Set(ids).size);
    });

    it('should have positive integer prices sorted ascending', () => {
      petShop.forEach((pet) => {
        expect(Number.isInteger(pet.price)).toBe(true);
        expect(pet.price).toBeGreaterThan(0);
      });

      const prices = petShop.map((p) => p.price);
      expect(prices).toEqual([...prices].sort((a, b) => a - b));
    });
  });

  // ========== itemShop ==========

  describe('itemShop', () => {
    it('should contain 4 items with complete fields', () => {
      expect(itemShop).toHaveLength(4);

      itemShop.forEach((item) => {
        expect(item).toHaveProperty('id');
        expect(item).toHaveProperty('name');
        expect(item).toHaveProperty('price');
        expect(item).toHaveProperty('type');
        expect(item.type).toBe('item');
        expect(item).toHaveProperty('icon');
        expect(item).toHaveProperty('description');
        expect(item).toHaveProperty('effect');
      });
    });

    it('should have unique IDs', () => {
      const ids = itemShop.map((i) => i.id);
      expect(ids.length).toBe(new Set(ids).size);
    });

    it('should have positive integer prices sorted ascending', () => {
      itemShop.forEach((item) => {
        expect(Number.isInteger(item.price)).toBe(true);
        expect(item.price).toBeGreaterThan(0);
      });

      const prices = itemShop.map((i) => i.price);
      expect(prices).toEqual([...prices].sort((a, b) => a - b));
    });
  });

  // ========== shopItems (combined) ==========

  describe('shopItems', () => {
    it('should combine petShop and itemShop (8 items total)', () => {
      expect(shopItems).toHaveLength(8);
    });

    it('should have unique IDs across all items', () => {
      const allIds = shopItems.map((item) => item.id);
      expect(allIds.length).toBe(new Set(allIds).size);
    });
  });

  // ========== growth table ==========

  describe('petGrowthTable', () => {
    it('should have 10 levels', () => {
      expect(petGrowthTable).toHaveLength(10);
    });

    it('should have increasing growthNeeded per level', () => {
      for (let i = 1; i < petGrowthTable.length; i++) {
        expect(petGrowthTable[i] > petGrowthTable[i - 1]).toBe(true);
      }
    });
  });

  describe('getGrowthNeeded', () => {
    it('should return correct growth needed for levels 1-9', () => {
      expect(getGrowthNeeded(1)).toBe(petGrowthTable[0]);
      expect(getGrowthNeeded(5)).toBe(petGrowthTable[4]);
      expect(getGrowthNeeded(9)).toBe(petGrowthTable[8]);
    });

    it('should return 0 for level >= 10 (max level)', () => {
      expect(getGrowthNeeded(10)).toBe(0);
      expect(getGrowthNeeded(11)).toBe(0);
    });
  });
});
