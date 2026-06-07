# 魔法世界积分消费系统 — 设计文档

**日期**: 2026-06-07
**状态**: 已确认待实现

---

## 一、概述

利用哈利波特主题，为现有积分系统增加"消费出口"。三个核心模块：

1. **🐾 宠物养成**：积分购买 → 每日喂养答题 → 升级 → 满级毕业收藏
2. **🪄 魔法道具**：积分买断 → 被动加成
3. **🏛️ 毕业收藏馆**：满级宠物展示墙

---

## 二、道具配置

### 宠物类（每人最多同时养 1 只 active，满级后毕业可买新的）

| ID | 名称 | 价格 | 说明 |
|----|------|------|------|
| puffskein | 蒲绒绒 | 60 | 入门宠物，毛茸茸小球 |
| toad | 蟾蜍 | 120 | 纳威同款 |
| owl | 猫头鹰 | 180 | 经典送信高手 |
| cat | 克鲁克山猫 | 250 | 赫敏的猫，高傲忠诚 |

### 功能道具（买断制，永久生效）

| ID | 名称 | 价格 | 效果 |
|----|------|------|------|
| marauders-map | 活点地图 | 100 | Dashboard 额外显示隐藏单词 |
| nimbus-2000 | 光轮2000 | 160 | Quiz 答题时限 +5 秒 |
| pensieve | 冥想盆 | 220 | 日记回顾时 AI 语法提示 |
| invisibility-cloak | 隐形斗篷 | 300 | Puzzle 答错不扣连击 |

---

## 三、宠物成长曲线（10 级）

| Lv→Lv+1 | 需喂养次数 | 累计 |
|----------|----------|------|
| 1→2 | 3 | 3 |
| 2→3 | 5 | 8 |
| 3→4 | 8 | 16 |
| 4→5 | 12 | 28 |
| 5→6 | 16 | 44 |
| 6→7 | 20 | 64 |
| 7→8 | 25 | 89 |
| 8→9 | 30 | 119 |
| 9→10 | 35 | **154** |

满级约需 154 天持续喂养（~5 个月）。

---

## 四、数据模型

### 现有 state 新增字段

```js
state.pets = [{ id, ownerMemberId, petType, name, level, growthPoints, growthNeeded, purchasedAt, lastFedDate, status: "active"|"graduated" }]
state.items = [{ id, ownerMemberId, itemType, purchasedAt }]
state.purchases = [{ id, memberId, dateKey, type: "shop-buy"|"pet-feed", itemType, pointsSpent: -N, createdAt }]
```

### 积分计算修改

`getMemberTotalPoints` = `logs.pointsAwarded` + `quizRewards.pointsAwarded` + `purchases.pointsSpent`（purchases 为负数）

---

## 五、AI 喂养题目

复用 Edge Function，新增 `mode: "pet-feeding"` 参数：
- 生成 1 道题，融合宠物元素 + 用户日记关键词
- 匹配用户 CEFR 等级

---

## 六、组件结构

| 组件 | 类型 | 路由 |
|------|------|------|
| PetCorner | 🆕 全站右下角常驻 | —（AppShell 引入） |
| PetFeedModal | 🆕 喂养答题弹窗 | — |
| ShopItemCard | 🆕 商店道具卡片 | — |
| ShopPage | 🆕 对角巷商店 | /shop |
| GraduationPage | 🆕 毕业收藏馆 | /graduation |
| AppShell | ✏️ 引入 PetCorner + 导航 | — |
| GamePage | ✏️ 道具效果 | — |
| DashboardPage | ✏️ 道具效果 | — |

---

## 七、实现任务（14 项，按依赖排序）

1. shopConfig.js — 道具定义
2. FamilyContext — pets/items/purchases state
3. FamilyContext — purchaseItem/feedPet/completeFeeding/getMemberPoints
4. 云同步覆盖新字段
5. Edge Function — pet-feeding mode
6. PetCorner 组件
7. PetFeedModal 组件
8. ShopItemCard 组件
9. ShopPage 页面
10. GraduationPage 页面
11. AppShell 集成
12. App.jsx 路由
13. 功能道具效果接入
14. 全套测试
