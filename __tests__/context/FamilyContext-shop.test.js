import { describe, it, expect } from 'vitest';
import { petShop, itemShop } from '../../src/config/shopConfig';
import {
  createInitialState,
  getTotalPoints,
  purchaseItem,
  feedPet,
  completeFeeding,
} from '../../src/context/familyShopLogic';

// ========== createInitialState ==========

describe('FamilyContext — initialState', () => {
  it('should include pets, items, and purchases arrays', () => {
    const state = createInitialState();
    expect(Array.isArray(state.pets)).toBe(true);
    expect(Array.isArray(state.items)).toBe(true);
    expect(Array.isArray(state.purchases)).toBe(true);
  });
});

// ========== purchaseItem ==========

describe('purchaseItem(memberId, itemType)', () => {
  const memberId = 'baby';

  it('should deduct points and add a pet record when buying a pet', () => {
    const state = createInitialState({
      logs: [{ id: 'l1', memberId, dateKey: '2026-06-01', monthKey: '2026-06', pointsAwarded: 200 }],
    });

    const shopItem = petShop.find((p) => p.id === 'owl');
    const result = purchaseItem(state, memberId, 'owl', '2026-06-07');

    expect(result.purchases).toHaveLength(1);
    expect(result.purchases[0].pointsSpent).toBe(-shopItem.price);
    expect(result.purchases[0].type).toBe('shop-buy');
    expect(result.pets).toHaveLength(1);
    expect(result.pets[0].petType).toBe('owl');
    expect(result.pets[0].level).toBe(1);
    expect(result.pets[0].status).toBe('active');
  });

  it('should deduct points and add an item record when buying an item', () => {
    const state = createInitialState({
      logs: [{ id: 'l1', memberId, dateKey: '2026-06-01', monthKey: '2026-06', pointsAwarded: 200 }],
    });

    const result = purchaseItem(state, memberId, 'marauders-map', '2026-06-07');
    expect(result.items).toHaveLength(1);
    expect(result.items[0].itemType).toBe('marauders-map');
  });

  it('should throw if member already has an active pet', () => {
    const state = createInitialState({
      logs: [{ id: 'l1', memberId, dateKey: '2026-06-01', monthKey: '2026-06', pointsAwarded: 300 }],
      pets: [{ id: 'p1', ownerMemberId: memberId, petType: 'owl', level: 3, status: 'active' }],
    });

    expect(() => purchaseItem(state, memberId, 'cat', '2026-06-07')).toThrow('active pet');
  });

  it('should throw if member already owns the item', () => {
    const state = createInitialState({
      logs: [{ id: 'l1', memberId, dateKey: '2026-06-01', monthKey: '2026-06', pointsAwarded: 300 }],
      items: [{ id: 'i1', ownerMemberId: memberId, itemType: 'marauders-map' }],
    });

    expect(() => purchaseItem(state, memberId, 'marauders-map', '2026-06-07')).toThrow('already own');
  });

  it('should throw if insufficient points', () => {
    const state = createInitialState({
      logs: [{ id: 'l1', memberId, dateKey: '2026-06-01', monthKey: '2026-06', pointsAwarded: 30 }],
    });

    expect(() => purchaseItem(state, memberId, 'owl', '2026-06-07')).toThrow('not enough');
  });
});

// ========== feedPet ==========

describe('feedPet(petId)', () => {
  const memberId = 'baby';
  const todayKey = '2026-06-07';

  it('should throw if pet was already fed today', () => {
    const state = createInitialState({
      logs: [{ id: 'l1', memberId, dateKey: '2026-06-01', monthKey: '2026-06', pointsAwarded: 50 }],
      pets: [{ id: 'p1', ownerMemberId: memberId, petType: 'owl', level: 1, status: 'active', lastFedDate: todayKey }],
    });

    expect(() => feedPet(state, memberId, 'p1', todayKey)).toThrow('already fed');
  });

  it('should throw if insufficient points to feed', () => {
    const state = createInitialState({
      pets: [{ id: 'p1', ownerMemberId: memberId, petType: 'owl', level: 1, status: 'active', lastFedDate: null }],
    });

    expect(() => feedPet(state, memberId, 'p1', todayKey)).toThrow('not enough');
  });

  it('should deduct 1 point and set lastFedDate on successful feed', () => {
    const state = createInitialState({
      logs: [{ id: 'l1', memberId, dateKey: '2026-06-01', monthKey: '2026-06', pointsAwarded: 50 }],
      pets: [{ id: 'p1', ownerMemberId: memberId, petType: 'owl', level: 1, status: 'active', lastFedDate: null }],
    });

    const result = feedPet(state, memberId, 'p1', todayKey);

    expect(result.purchases[0].type).toBe('pet-feed');
    expect(result.purchases[0].pointsSpent).toBe(-1);
    expect(result.pets[0].lastFedDate).toBe(todayKey);
  });
});

// ========== completeFeeding ==========

describe('completeFeeding(petId, success)', () => {
  const memberId = 'baby';
  const todayKey = '2026-06-07';

  it('should add growthPoints and level up when threshold met', () => {
    const state = createInitialState({
      pets: [{
        id: 'p1', ownerMemberId: memberId, petType: 'owl',
        level: 1, growthPoints: 2, growthNeeded: 3, status: 'active', lastFedDate: todayKey,
      }],
    });

    const result = completeFeeding(state, 'p1', true);

    expect(result.pets[0].level).toBe(2);
    expect(result.pets[0].growthPoints).toBe(0);
    expect(result.pets[0].growthNeeded).toBe(5);
  });

  it('should NOT add growthPoints on wrong answer', () => {
    const state = createInitialState({
      pets: [{
        id: 'p1', ownerMemberId: memberId, petType: 'owl',
        level: 1, growthPoints: 0, growthNeeded: 3, status: 'active', lastFedDate: todayKey,
      }],
    });

    const result = completeFeeding(state, 'p1', false);

    expect(result.pets[0].level).toBe(1);
    expect(result.pets[0].growthPoints).toBe(0);
  });

  it('should graduate pet when reaching Lv10', () => {
    const state = createInitialState({
      pets: [{
        id: 'p1', ownerMemberId: memberId, petType: 'owl',
        level: 9, growthPoints: 34, growthNeeded: 35, status: 'active', lastFedDate: todayKey,
      }],
    });

    const result = completeFeeding(state, 'p1', true);

    expect(result.pets[0].level).toBe(10);
    expect(result.pets[0].status).toBe('graduated');
  });
});

// ========== Point Calculation ==========

describe('getTotalPoints — includes purchases', () => {
  const memberId = 'baby';

  it('should include purchases (negative) in total', () => {
    const state = {
      logs: [{ id: 'l1', memberId, dateKey: '2026-06-01', monthKey: '2026-06', pointsAwarded: 200 }],
      quizRewards: [{ id: 'r1', memberId, dateKey: '2026-06-02', monthKey: '2026-06', pointsAwarded: 20 }],
      purchases: [
        { id: 'p1', memberId, dateKey: '2026-06-03', type: 'shop-buy', itemType: 'owl', pointsSpent: -180 },
        { id: 'p2', memberId, dateKey: '2026-06-04', type: 'pet-feed', itemType: 'owl', pointsSpent: -1 },
      ],
    };

    expect(getTotalPoints(state, memberId)).toBe(39);
  });
});
