/**
 * 魔法世界商店配置 — 哈利波特主题道具 & 宠物定义
 *
 * 两类道具：
 * - pet:  宠物养成（买→喂→升级→毕业）
 * - item: 魔法道具（买断，永久被动加成）
 */

const petShop = [
  {
    id: 'puffskein',
    name: '蒲绒绒',
    price: 60,
    type: 'pet',
    icon: '🦔',
    description: '毛茸茸的魔法小宠物，入门首选。非常粘人，喜欢在口袋里睡觉。',
  },
  {
    id: 'toad',
    name: '蟾蜍',
    price: 120,
    type: 'pet',
    icon: '🐸',
    description: '纳威同款！忠诚的魔法伙伴，在霍格沃茨很受欢迎。',
  },
  {
    id: 'owl',
    name: '猫头鹰',
    price: 180,
    type: 'pet',
    icon: '🦉',
    description: '魔法世界最经典的宠物，送信高手，聪明又可靠。',
  },
  {
    id: 'cat',
    name: '克鲁克山猫',
    price: 250,
    type: 'pet',
    icon: '🐱',
    description: '赫敏的克鲁克山！高傲但忠诚，能嗅出可疑之人的气息。',
  },
];

const itemShop = [
  {
    id: 'marauders-map',
    name: '活点地图',
    price: 100,
    type: 'item',
    icon: '🗺️',
    description: '"我庄严宣誓我不干好事"——每天揭示一个隐藏的英语单词。',
    effect: {
      type: 'daily-word',
      description: '每天 Dashboard 额外显示一个隐藏英语单词',
    },
  },
  {
    id: 'nimbus-2000',
    name: '光轮2000',
    price: 160,
    type: 'item',
    icon: '🧹',
    description: '哈利的第一把飞天扫帚，快得令人窒息！',
    effect: {
      type: 'quiz-timer',
      description: 'Quiz 答题时限 +5 秒',
    },
  },
  {
    id: 'pensieve',
    name: '冥想盆',
    price: 220,
    type: 'item',
    icon: '🕯️',
    description: '邓布利多的冥想盆——回顾日记时获得一条 AI 语法提示。',
    effect: {
      type: 'grammar-hint',
      description: '日记回顾时 AI 语法提示',
    },
  },
  {
    id: 'invisibility-cloak',
    name: '隐形斗篷',
    price: 300,
    type: 'item',
    icon: '🧥',
    description: '死亡圣器之一。披上它，连死神都找不到你！',
    effect: {
      type: 'puzzle-streak',
      description: 'Puzzle 答错一次不扣连击（streak 不断）',
    },
  },
];

/** 全部商品（8 件） */
const shopItems = [...petShop, ...itemShop];

/** 宠物成长表：每级需要喂养次数（共 10 级，索引 0 = Lv1→Lv2） */
const petGrowthTable = [3, 5, 8, 12, 16, 20, 25, 30, 35, Infinity];

/**
 * 获取指定等级升级所需的喂养次数
 * @param {number} level - 当前等级 (1-9)
 * @returns {number} 升级所需次数（Lv10 返回 0）
 */
function getGrowthNeeded(level) {
  if (level >= 10) return 0;
  const idx = level - 1;
  if (idx < 0 || idx >= petGrowthTable.length - 1) return petGrowthTable[0];
  return petGrowthTable[idx];
}

export { petShop, itemShop, shopItems, petGrowthTable, getGrowthNeeded };
