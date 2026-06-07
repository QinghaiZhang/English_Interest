/**
 * 魔法世界积分消费 — 核心纯函数
 *
 * 这些函数将在 FamilyContext 中被调用（包裹 setState + saveStateToCloud）。
 * 纯函数设计确保可测试、可预测。
 */

import { shopItems, getGrowthNeeded } from '../config/shopConfig';

/**
 * 创建带默认值的初始状态（用于测试和初始化）
 */
export function createInitialState(overrides = {}) {
  return {
    activeMemberId: null,
    members: [],
    logs: [],
    quizRewards: [],
    monthlySettlements: [],
    familyLogs: [],
    abilityModels: {},
    pets: [],
    items: [],
    purchases: [],
    ...overrides,
  };
}

/**
 * 计算成员的可用积分（含消费扣减）
 */
export function getTotalPoints(state, memberId) {
  const logPoints = (state.logs || [])
    .filter((item) => item.memberId === memberId)
    .reduce((sum, item) => sum + (item.pointsAwarded || 0), 0);
  const gamePoints = (state.quizRewards || [])
    .filter((item) => item.memberId === memberId)
    .reduce((sum, item) => sum + (item.pointsAwarded || 0), 0);
  const purchasePoints = (state.purchases || [])
    .filter((item) => item.memberId === memberId)
    .reduce((sum, item) => sum + (item.pointsSpent || 0), 0);
  return logPoints + gamePoints + purchasePoints;
}

/**
 * 购买宠物或魔法道具
 * @throws {Error} 已有 active 宠物 / 已拥有道具 / 积分不足
 */
export function purchaseItem(state, memberId, itemType, dateKey) {
  const shopItem = shopItems.find((s) => s.id === itemType);
  if (!shopItem) throw new Error(`Unknown item: ${itemType}`);

  const isPet = shopItem.type === 'pet';

  if (isPet) {
    const hasActivePet = (state.pets || []).some(
      (p) => p.ownerMemberId === memberId && p.status === 'active'
    );
    if (hasActivePet) throw new Error('already have active pet');
  } else {
    const alreadyOwns = (state.items || []).some(
      (i) => i.ownerMemberId === memberId && i.itemType === itemType
    );
    if (alreadyOwns) throw new Error('already own this item');
  }

  const currentPoints = getTotalPoints(state, memberId);
  if (currentPoints < shopItem.price) throw new Error('not enough points');

  const purchase = {
    id: `purchase_${Date.now()}`,
    memberId,
    dateKey,
    type: 'shop-buy',
    itemType,
    pointsSpent: -shopItem.price,
    createdAt: new Date().toISOString(),
  };

  if (isPet) {
    const pet = {
      id: `pet_${itemType}_${Date.now()}`,
      ownerMemberId: memberId,
      petType: itemType,
      name: null,
      level: 1,
      growthPoints: 0,
      growthNeeded: getGrowthNeeded(1),
      purchasedAt: new Date().toISOString(),
      lastFedDate: null,
      status: 'active',
    };
    return {
      ...state,
      purchases: [purchase, ...(state.purchases || [])],
      pets: [pet, ...(state.pets || [])],
    };
  }

  const item = {
    id: `item_${itemType}_${Date.now()}`,
    ownerMemberId: memberId,
    itemType,
    purchasedAt: new Date().toISOString(),
  };
  return {
    ...state,
    purchases: [purchase, ...(state.purchases || [])],
    items: [item, ...(state.items || [])],
  };
}

/**
 * 喂养宠物（扣 1 分 + 记录日期）
 * @throws {Error} 今日已喂 / 积分不足
 */
export function feedPet(state, memberId, petId, todayKey) {
  const pet = (state.pets || []).find((p) => p.id === petId);
  if (!pet) throw new Error('pet not found');
  if (pet.lastFedDate === todayKey) throw new Error('already fed today');

  const currentPoints = getTotalPoints(state, memberId);
  if (currentPoints < 1) throw new Error('not enough points to feed');

  const purchase = {
    id: `feed_${Date.now()}`,
    memberId,
    dateKey: todayKey,
    type: 'pet-feed',
    itemType: pet.petType,
    pointsSpent: -1,
    createdAt: new Date().toISOString(),
  };

  return {
    ...state,
    purchases: [purchase, ...(state.purchases || [])],
    pets: (state.pets || []).map((p) =>
      p.id === petId ? { ...p, lastFedDate: todayKey } : p
    ),
  };
}

/**
 * 处理喂养答题结果
 * - 答对：growthPoints +1，检查升级 & 毕业
 * - 答错：不变化
 */
export function completeFeeding(state, petId, correct) {
  const petIndex = (state.pets || []).findIndex((p) => p.id === petId);
  if (petIndex === -1) throw new Error('pet not found');

  const pet = { ...state.pets[petIndex] };
  if (!correct) {
    return {
      ...state,
      pets: state.pets.map((p, i) => (i === petIndex ? pet : p)),
    };
  }

  pet.growthPoints += 1;

  // Check level up (can happen multiple times if fed a huge amount)
  while (pet.level < 10 && pet.growthPoints >= pet.growthNeeded) {
    pet.growthPoints -= pet.growthNeeded;
    pet.level += 1;
    pet.growthNeeded = getGrowthNeeded(pet.level);
  }

  // Graduation
  if (pet.level >= 10) {
    pet.status = 'graduated';
  }

  return {
    ...state,
    pets: state.pets.map((p, i) => (i === petIndex ? pet : p)),
  };
}
