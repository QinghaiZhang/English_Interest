# English Interest — AI 智能出题 v2 产品方案

> **版本**: v2.0 | **日期**: 2026-05-05 | **状态**: 方案定稿
> **核心定位**: 从「按角色出题(v1)」升级为**「角色 + 日志 + 能力模型」三维度驱动的 AI 智能出题系统**

---

## 一、产品背景与现状分析

### 1.1 现有系统架构

```
┌─────────────────────────────────────────────────────┐
│                  English Interest SPA                │
│              (React 18 + Vite + Supabase)            │
├─────────────────────────────────────────────────────┤
│                                                     │
│  ┌──────────┐  ┌──────────┐  ┌──────────────────┐  │
│  │ 日志系统  │  │ 词库系统  │  │   Quiz 答题系统    │  │
│  │ DiaryLog │  │WordBank  │  │   quizBank.js    │  │
│  │          │  │ (90词)   │  │  (46题/静态随机)   │  │
│  ├──────────┤  ├──────────┤  ├──────────────────┤  │
│  │ learned  │  │ animals  │  │ vocabulary: 11题  │  │
│  │difficulty│  │ colors   │  │ grammar: 11题     │  │
│  │ story    │  │ numbers  │  │ comprehension:11题│  │
│  └────┬─────┘  │ family   │  │ reading: 9题      │  │
│       │        │ food     │  │                  │  │
│       ▼        │ body     │  │ getRandomQuiz()  │  │
│  extractEnglishWords()     nature  │  → 纯随机 shuffle  │
│  buildNotebook()           actions │  → 无角色感知      │
│       │        │ school   │  → 无日志关联       │  │
│       ▼        │ common   │                    │  │
│  memberNotebook          └──────────┘                    │
│  todayNotebook                                          │
│       ⚠️ 仅展示，从未用于出题                              │
│                                                     │
├─────────────────────────────────────────────────────┤
│  FamilyContext: 角色区分仅停留在 UI 层 (getRoleScene)   │
│  → 三人看到的题目完全相同                               │
└─────────────────────────────────────────────────────┘
```

### 1.2 核心问题诊断

| 问题域 | 现状 | 影响 |
|--------|------|------|
| **数据浪费** | 每日日志 `diaryForm = { learned, difficulty, story }` 是用户最真实的学习输入，但 `memberNotebook` / `todayNotebook` 计算后仅做展示 | 出题系统完全忽略了用户当天学了什么 |
| **角色同质化** | `getRoleScene()` 只切换 UI 文案（"小魔法师"/"职场巫师"/"家庭魔女"），`quizBank.getRandomQuiz()` 对三人返回相同题目 | 宝宝和爸爸做一样的语法题 |
| **能力无追踪** | 没有「能力模型」概念，无法知道某人在某知识点上是否薄弱 | 错过的题型下次仍可能重复出现 |
| **无闭环反馈** | 答题结果只记分，不回传到能力模型 | 无法实现「哪里弱练哪里」 |

### 1.2.1 已有但未利用的数据资产

```javascript
// FamilyContext.jsx 中已实现的函数

// ① 从日志文本提取英文单词 (L125-130)
extractEnglishWords(text)
  → regex 匹配英文单词 ≥3字符
  → 过滤 stopWords 停用词表
  → 去重返回唯一单词列表

// ② 构建个人词频本 (L132-152)
buildNotebook(logs, memberId)
  → 返回 [{ word, count, latestDate, sample }]
  → 按频率降序排列

// ③ 已计算的派生状态（仅展示）
memberNotebook  // 当前成员全部历史词频
todayNotebook   // 今日学习词频
```

**关键洞察：v1 是「因人施教」，v2 是「因人 + 因时 + 因材施教」——日志就是那个「材」。**

---

## 二、用户画像与角色定义

### 2.1 家庭成员档案

| 属性 | 👧 Sophia (宝宝) | 👩 Huiying (妈妈) | 👨 Qinghai (爸爸) |
|------|------------------|-------------------|-------------------|
| **年龄** | 8岁 (二年级) | 35+ | 35+ |
| **CEFR等级** | Pre-A1 | A2 → B1 | B1 → B2 |
| **英语场景** | 校内英语课、绘本阅读 | 日常生活、亲子辅导、偶尔出国游 | 职场邮件、技术文档、国际会议 |
| **核心痛点** | 单词记不住、觉得枯燥 | 多年不用退化、不敢开口、辅导孩子时露怯 | 表达不够精准、写作偏中式、时间碎片化 |
| **学习动机** | 游戏、奖励、成就感 | 辅导孩子、自我提升、旅行需求 | 工作效率、职业发展 |
| **可用时长** | 10-15分钟/天 | 15-20分钟/天 | 10-15分钟/天 |
| **偏好形式** | 图文选择、拖拽填空、语音跟读 | 场景对话、实用句型、中英对照 | 实用写作、邮件修正、商务表达 |

### 2.2 CEFR 能力对标

```
Pre-A1 (Sophia)          A2 (Huiying 入门)         B1 (Huiying 目标/Qinghai 入门)
├─ 认识基础单词            ├─ 理解日常句子             ├─ 处理旅行中的意外情况
├─ 简单的自我介绍          ├─ 简单的交流(购物/问路)    ├─ 描述经历/梦想
└─ 跟随慢速指令            ├─ 描述家庭/环境            └─ 写简单的连贯文章

B2 (Qinghai 目标)
├─ 理解复杂文章主旨
├─ 流利地与母语者交流
└─ 就广泛话题写出清晰详细的文章
```

---

## 三、日志驱动智能出题 — 核心机制

### 3.1 出题流水线 (4-Stage Pipeline)

```
┌──────────┐    ┌──────────┐    ┌──────────────┐    ┌─────────────┐
│ Stage 1   │    │ Stage 2   │    │ Stage 3      │    │ Stage 4     │
│ 身份识别   │ →  │ 上下文组装  │ →  │ LLM 生成      │ →  │ 验证 & 缓存  │
└──────────┘    └──────────┘    └──────────────┘    └─────────────┘
     │                │                 │                   │
     ▼                ▼                 ▼                   ▼
 activeMember    roleProfile       Edge Function       题目校验
 .role           + diaryLog        (LLM Proxy)        格式/安全/
                                  OpenAI/DeepSeek     重复过滤
                                   Qwen               → 存入缓存
                                                       → 返回前端
```

### 3.2 Prompt 四层结构

每一道题的生成 prompt 都遵循以下四层结构：

```
┌──────────────────────────────────────────────────────────┐
│ Layer 1: System Role（系统角色定义）                        │
│ "你是一位经验丰富的 {role} 英语教练，专门为 {CEFR} 级别     │
│  的学习者设计练习题。你的风格是 {tone}。"                    │
│                                                          │
│ Layer 2: Context（今日日志 ★ 核心）                        │
│ "学员今天的日记记录如下："                                  │
│ - learned: {今天学的单词/短语}                              │
│ - difficulty: {自评难度}                                   │
│ - story: {学习故事/例句}                                   │
│ "请基于以上内容出题，让练习与今日学习强相关。"                │
│                                                          │
│ Layer 3: History（能力模型）                               │
│ "学员的历史表现："                                         │
│ - 强项: {高频正确知识点}                                    │
│ - 弱项: {高频错误知识点}                                   │
│ - 近期趋势: {进步/退步的知识领域}                           │
│                                                          │
│ Layer 4: Task（出题指令）                                  │
│ 请生成 {count} 道 {category} 类型的题目：                   │
│ - 格式要求: {JSON schema}                                  │
│ - 难度范围: {minLevel} - {maxLevel}                        │
│ - 禁止: {excluded topics}                                  │
└──────────────────────────────────────────────────────────┘
```

### 3.3 日志字段 → 出题策略映射

#### 通用映射规则

| 日志字段 | 数据示例 | 出题转化策略 |
|----------|----------|-------------|
| `learned` | `"cat, dog, run, big"` | **核心词锚定** — 这些词必须出现在题目中（作为题干或选项），围绕它们展开变形、近义词、反义词、造句 |
| `difficulty` | `"有点难"` / `"还行"` / `"很简单"` | **难度调节器** — 「简单」→ 降低干扰项迷惑度、增加图文辅助；「难」→ 拆解为多小题、提供更多 hint |
| `story` | `"Today I saw a big cat"` | **情境还原** — 直接用学员自己的句子作为完形填空/改错/翻译的素材，增强代入感 |

#### 分角色定制映射

##### 🧒 Sophia (宝宝) — 游戏化 + 图文结合

```
learned 示例: "cat, dog, elephant, big, small"
  ↓ 出题转化
┌─────────────────────────────────────────────────┐
│ 题型1: 🖼️ 看图选词                                 │
│  显示 [cat] 的图片，选项: A.cat  B.car  C.cap     │
│  → 用 emoji 替代真实图片 (MVP阶段)                 │
│                                                  │
│ 题型2: ✏️ 用自己的故事填空                          │
│  "Today I saw a ___ cat."  →  big / small / red  │
│  → 直接取 story 字段的句子                         │
│                                                  │
│ 题型3: 🔗 同类词联想                                │
│  "cat 和 dog 都属于什么类别?"                       │
│  → 关联 wordBank.js 中的 category 字段             │
│  → 利用已有的 90 词/10 分类体系                     │
└─────────────────────────────────────────────────┘
```

##### 👩 Huiying (妈妈) — 场景化 + 亲子联动

```
learned 示例: "went, bought, shopping, expensive"
  ↓ 出题转化
┌─────────────────────────────────────────────────┐
│ 题型1: 🔁 动词时态变换                             │
│  "I ___ (go) shopping yesterday."                │
│  → went / go / going / gone                      │
│  → 围绕 learned 中的动词展开                      │
│                                                  │
│ 题型2: 🌍 场景泛化                                 │
│  日志是 shopping 场景 → 泛化到 restaurant/bank    │
│  "At a restaurant, you would ___ the menu."      │
│  → 让她学会迁移应用                               │
│                                                  │
│ 题型3: 👨‍👩‍👧 亲子关联标签                            │
│  "Sophia 今天也在学 'go' 的过去式哦！你们可以一起   │
│   练习：'Sophia ___ to school today.'"           │
│  → 在妈妈的题中嵌入宝宝的学习内容，促进共同学习     │
└─────────────────────────────────────────────────┘
```

##### 👨 Qinghai (爸爸) — 职场实战 + 效率导向

```
learned 示例: "passive voice, status report, reviewed"
  ↓ 出题转化
┌─────────────────────────────────────────────────┐
│ 颏型1: ↔️ 主动/被动转换                              │
│  Active: "The team completed the project."       │
│  Passive: "The project ___ by the team."         │
│  → was completed / is completing / completed      │
│                                                  │
│ 题型2: ✉️ 邮件/报告纠错                             │
│  "Dear Mr. Smith, I am writing to inform you..." │
│  找出中式英语表达并修正                             │
│  → 直接模拟工作场景                                │
│                                                  │
│ 题型3: 📊 场景深化                                  │
│  status report → meeting minutes → presentation   │
│  "Convert this bullet point into a full sentence:"│
│  → 训练职场写作效率                               │
│                                                  │
│ 题型4: 📋 可复用模板输出                            │
│  学完后生成一个模板卡片:                            │
│  "Status Report Template: [X] has been [done].."  │
│  → 下次可直接套用                                  │
└─────────────────────────────────────────────────┘
```

---

## 四、技术架构

### 4.1 系统架构图

```
┌──────────────────────────────────────────────────────────────┐
                         Frontend (React SPA)
┌──────────────────────────────────────────────────────────────┐
│  GamePage.jsx                                                │
│  ├── startQuiz() ← 改造入口: 根据 activeMember.role 选择路径   │
│  │   ├── role === 'baby'   → AI Quiz (Sophia模式)            │
│  │   ├── role === 'mom'    → AI Quiz (Huiying模式)           │
│  │   └── role === 'dad'    → AI Quiz (Qinghai模式)           │
│  │                                                          │
│  ├── todayNotebook / memberNotebook ← 作为 context 传入       │
│  └── abilityModel ← 本地存储的能力追踪数据                     │
│                                                              │
│  roleProfiles.js  ← 新增: 三角色的配置文件                    │
└───────────────────────────┬──────────────────────────────────┘
                            │ HTTP POST /api/generate-quiz
                            ▼
┌──────────────────────────────────────────────────────────────┐
                   Supabase Edge Function (LLM Proxy)
┌──────────────────────────────────────────────────────────────┐
│  generate-quiz/index.ts                                      │
│  ├── 1. 验证请求 (auth token + rate limit)                    │
│  ├── 2. 组装 Prompt (四层结构)                                │
│  │   ├── System Role: 从 roleProfile 取角色定义              │
│  │   ├── Context: 从 request.body 取今日日志                  │
│  │   ├── History: 从 DB 取 abilityModel 历史                  │
│  │   └ Task: 从 request.body 取出题要求                       │
│  ├── 3. 调用 LLM API                                        │
│  │   ├── OpenAI GPT-4o-mini (默认)                           │
│  │   ├── DeepSeek-V3 (备选)                                   │
│  │   └── Qwen-Max (备选)                                     │
│  ├── 4. 解析 & 校验 LLM 返回的 JSON                           │
│  ├── 5. 内容安全过滤 (敏感词/不当内容)                         │
│  └── 6. 返回标准化题目数组给前端                              │
│                                                              │
│  ✅ API Key 全部存在服务端环境变量，前端不可见                 │
└──────────────────────────────────────────────────────────────┘
                            │
                            ▼
                  ┌─────────────────┐
                  │  LLM Provider    │
                  │  OpenAI/DeepSeek │
                  │  / Qwen          │
                  └─────────────────┘
```

### 4.2 新增/改造文件清单

| 文件路径 | 操作 | 说明 |
|----------|------|------|
| `src/config/roleProfiles.js` | **新增** | 三角色配置 (CEFR级别、prompt模板、题型权重、难度范围) |
| `src/config/abilityModel.js` | **新增** | 能力模型数据结构定义 & CRUD 工具函数 |
| `supabase/functions/generate-quiz/index.ts` | **新增** | Edge Function: LLM 出题代理 |
| `src/pages/GamePage.jsx` | **改造** | `startQuiz()` 增加 AI 出题路径分支 |
| `src/context/FamilyContext.jsx` | **改造** | 接入 abilityModel 状态管理，答题结果回写 |
| `src/data/quizBank.js` | **保留** | 作为 fallback（AI 不可用时降级使用） |

### 4.3 数据结构设计

#### roleProfile 配置结构

```javascript
// src/config/roleProfiles.js
export const roleProfiles = {
  baby: {
    id: 'baby',
    name: 'Sophia',
    cefrLevel: 'Pre-A1',
    cefrTarget: 'A1',
    systemRole: '你是一位充满爱心和耐心的儿童英语老师...',
    tone: 'warm, encouraging, playful',
    questionTypes: [
      { type: 'image-choice', weight: 0.4 },    // 看图选词 40%
      { type: 'fill-blank-story', weight: 0.3 }, // 故事填空 30%
      { type: 'word-association', weight: 0.2 }, // 联想配对 20%
      { type: 'emoji-match', weight: 0.1 },      // emoji匹配 10%
    ],
    difficultyRange: [1, 2],  // 对应 wordBank level 1-2
    maxQuestions: 8,
    useEmoji: true,
    hintStrategy: 'always-show',
    parentLinkage: false,
  },
  mom: {
    id: 'mom',
    name: 'Huiying',
    cefrLevel: 'A2',
    cefrTarget: 'B1',
    systemRole: '你是一位善于鼓励的成人英语教练...',
    tone: 'practical, warm, relatable',
    questionTypes: [
      { type: 'verb-transformation', weight: 0.25 },  // 动词变形 25%
      { type: 'scene-generalization', weight: 0.25 },  // 场景泛化 25%
      { type: 'fill-blank-context', weight: 0.2 },     // 语境填空 20%
      { type: 'sentence-correction', weight: 0.15 },    // 句子纠错 15%
      { type: 'parent-child-link', weight: 0.15 },      // 亲子关联 15%
    ],
    difficultyRange: [2, 3],
    maxQuestions: 8,
    useEmoji: false,
    hintStrategy: 'on-demand',
    parentLinkage: true,
  },
  dad: {
    id: 'dad',
    name: 'Qinghai',
    cefrLevel: 'B1',
    cefrTarget: 'B2',
    systemRole: '你是一位专业的商务英语教练...',
    tone: 'professional, concise, efficient',
    questionTypes: [
      { type: 'voice-conversion', weight: 0.25 },       // 语态转换 25%
      { type: 'email-correction', weight: 0.25 },        // 邮件纠错 25%
      { type: 'scene-deepening', weight: 0.2 },          // 场景深化 20%
      { type: 'template-output', weight: 0.15 },         // 模板输出 15%
      { type: 'paraphrase', weight: 0.15 },              // 改写表达 15%
    ],
    difficultyRange: [2, 4],
    maxQuestions: 8,
    useEmoji: false,
    hintStrategy: 'minimal',
    parentLinkage: false,
  },
};
```

#### Ability Model 数据结构

```javascript
// src/config/abilityModel.js

// 能力维度定义
export const ABILITY_DIMENSIONS = [
  'vocabulary',      // 词汇量
  'grammar',          // 语法
  'comprehension',   // 阅读理解
  'writing',          // 写作
  'listening',        // 听力 (预留)
  'speaking',         // 口语 (预留)
];

// 单个知识点的能力记录
export const abilityRecordSchema = {
  topic: 'string',           // e.g., 'past_tense', 'passive_voice'
  dimension: 'string',       // ABILITY_DIMENSIONS 之一
  correctCount: 0,           // 正确次数
  totalCount: 0,             // 总尝试次数
  lastCorrect: null,         // 最后正确时间
  lastAttempt: null,         // 最后尝试时间
  streak: 0,                // 连续正确次数
  level: 1,                 // 掌握等级 1-5
};

// 成员能力模型
export const memberAbilitySchema = {
  memberId: 'string',
  overallScore: 0,           // 综合得分 0-100
  dimensions: {},             // { dimension: score }
  topics: {},                 // { topic: abilityRecordSchema }
  updatedAt: null,
};
```

### 4.4 Edge Function 接口设计

```typescript
// supabase/functions/generate-quiz/index.ts

interface GenerateQuizRequest {
  memberId: string;
  role: 'baby' | 'mom' | 'dad';
  diaryLog: {
    learned: string;      // 今日学到的内容
    difficulty: string;   // 自评难度
    story: string;        // 学习故事
  };
  notebook: Array<{        // 来自 todayNotebook
    word: string;
    count: number;
    sample: string;
  }>;
  abilityModel: {           // 来自本地缓存
    weakTopics: string[];
    strongTopics: string[];
    recentTrend: string;
  };
  count?: number;           // 出题数量，默认 8
}

interface GenerateQuizResponse {
  success: boolean;
  questions: Array<{
    id: string;
    type: string;           // questionType
    category: string;       // vocabulary | grammar | comprehension | writing
    question: string;
    options?: string[];     // 选择题选项
    correctAnswer: string | number;
    explanation: string;    // 解析
    hint?: string;          // 提示
    difficulty: number;     // 1-5
    sourceWords: string[];  // 来源于日志的词汇
    metadata: {
      generatedAt: string;
      model: string;
      promptTokens: number;
    };
  }>;
  fallbackUsed: boolean;    // 是否使用了 fallback 题库
  warning?: string;         // 安全过滤警告
}
```

### 4.5 闭环反馈流程

```
答题完成
   │
   ▼
┌──────────────┐    ┌──────────────────┐    ┌─────────────┐
│ 记录答题结果   │ →  │ 更新 abilityModel │ →  │ 持久化到     │
│ (每道题)      │    │ (topics/dimensions│    │ Supabase/   │
│              │    │  /overallScore)  │    │ localStorage│
└──────────────┘    └──────────────────┘    └─────────────┘
                                                   │
                              下次 startQuiz() 时读取 ◄──┘
                                                   │
                                              作为 Layer 3: History
                                              传入 LLM Prompt
```

---

## 五、MVP 迭代计划

### 5.1 Backlog 总览

| ID | 优先级 | 模块 | 工作量 | 依赖 |
|----|--------|------|--------|------|
| P0-1 | **P0** | `roleProfiles.js` 三角色配置文件 | 0.5d | 无 |
| P0-2 | **P0** | 日志关键词注入 Prompt 模板 | 0.5d | P0-1 |
| P0-3 | **P0** | Edge Function LLM 代理 (`generate-quiz`) | 1d | P0-2 |
| P0-4 | **P0** | GamePage `startQuiz()` 路径分支 | 0.5d | P0-3 |
| P1-1 | P1 | `abilityModel.js` 能力模型 + 本地持久化 | 1d | P0-4 |
| P1-2 | P1 | 答题结果回写 abilityModel 闭环 | 0.5d | P1-1 |
| P1-3 | P1 | AI 不可用时 fallback 到 quizBank 静态题库 | 0.5d | P0-4 |
| P2-1 | P2 | 亲子联动标签功能 (mom 题中嵌入 baby 学习内容) | 0.5d | P1-1 |
| P2-2 | P2 | Dashboard 可视化能力雷达图 | 1d | P1-2 |

### 5.2 P0 范围详解 (MVP — 第一期)

#### P0-1: roleProfiles.js 配置文件

**目标**: 创建三角色的完整配置，作为整个系统的「配置源」

**交付物**:
- `src/config/roleProfiles.js`
- 包含 baby/mom/dad 三个 profile
- 每个 profile 含: CEFR 级别、systemRole prompt、题型权重、难度范围、提示策略

**验收标准**:
- [ ] 三个角色的 `systemRole` prompt 文案差异化明显
- [ ] 题型权重之和为 1.0
- [ ] 难度范围合理 (baby: 1-2, mom: 2-3, dad: 2-4)

#### P0-2: 日志关键词注入 Prompt 模板

**目标**: 实现 Prompt 组装器，将日志数据转化为 LLM 可理解的上下文

**交付物**:
- `src/config/promptBuilder.js` (或合入 roleProfiles.js)
- `buildDiaryPrompt(roleProfile, diaryLog, notebook, abilityModel)` 函数
- 输出完整的四层 prompt 文本

**验收标准**:
- [ ] `learned` 字段中的词汇被标记为「核心锚定词」
- [ ] `story` 句子被原样引用为出题素材
- [ ] `difficulty` 影响输出题目的 hint 密集度

#### P0-3: Edge Function LLM 代理

**目标**: 创建 Supabase Edge Function 作为 LLM API 的安全代理

**交付物**:
- `supabase/functions/generate-quiz/index.ts`
- 支持 OpenAI / DeepSeek / Qwen 多模型切换
- 请求校验、响应解析、安全过滤
- API Key 通过环境变量注入

**验收标准**:
- [ ] API Key 不暴露给前端
- [ ] 返回格式符合 `GenerateQuizResponse` schema
- [ ] 包含 rate limiting 基础防护
- [ ] 敏感内容过滤 (儿童安全尤其重要 for baby role)

#### P0-4: GamePage startQuiz() 路径分支

**目标**: 改造现有答题启动逻辑，增加 AI 出题路径

**交付物**:
- `src/pages/GamePage.jsx` 修改
- `startQuiz()` 内部判断: 有 AI 配置 → 调用 Edge Function；无 → 走原有 `getRandomQuiz()`
- loading 状态 + 错误处理 + 降级提示

**验收标准**:
- [ ] 点击「开始答题」后先调用 AI 接口
- [ ] 请求期间显示加载动画
- [ ] AI 失败时自动降级到静态题库并 toast 提示
- [ ] AI 返回的题目可正常渲染和答题

### 5.3 P1 范围 (第二期 — 闭环智能化)

**P1-1 + P1-2**: 能力模型 + 答题闭环
- 实现 `abilityModel.js` 数据结构和 CRUD
- 每次 `answerQuiz()` 后更新能力数据
- 下次出题时将 weakTopics 传入 Prompt Layer 3
- 本地 localStorage 持久化 + 可选 Supabase sync

**P1-3**: Fallback 机制完善
- AI 超时 (>10s) 自动切静态题库
- 静态题库也按 role 做简单过滤 (baby 不出现 B2 级语法题)
- 用户可见的「来源标签」(AI生成 / 经典题库)

### 5.4 P2 范围 (第三期 — 差异化体验)

**P2-1**: 亲子联动
- Huiying 的题中自动插入 Sophia 正在学的词汇
- 联动标签 UI: 💡 "Sophia 今天也在学这个哦!"

**P2-2**: 能力可视化
- 雷达图展示六维能力
- 趋势图展示近期进步/波动
- 每周学习报告 (可用于 family 激励)

---

## 六、风险与应对

| 风险 | 等级 | 应对策略 |
|------|------|----------|
| LLM 生成格式不稳定 (JSON 解析失败) | **高** | Schema constraint + retry (最多2次) + fallback 到静态题库 |
| LLM 生成内容不适合儿童 | **高** (baby角色) | 双层过滤: prompt 中严格约束 + 返回后的敏感词扫描 |
| API 调用延迟影响体验 | 中 | Streaming SSE 逐题返回 + 骨架屏 loading + 10s 超时兜底 |
| API 成本失控 | 中 | 每日每角色限 3 次 AI 出题 + 缓存相同日志hash 的结果 |
| 日志内容过少无法出题 | 低 | 当 `learned` < 3 个词时，补充 wordBank.js 中同难度词汇 |
| 用户拒绝使用 AI 功能 | 低 | 保留原有静态题库作为独立模式，设置页可切换 |

---

## 七、成功指标

### 7.1 产品指标

| 指标 | 基线 (当前) | 目标 (MVP后) | 衡量方式 |
|------|------------|--------------|----------|
| 日活跃答题率 | — | ≥ 60% 家庭成员/天 | Supabase analytics |
| 平均完成率 (开始→提交) | — | ≥ 80% | 前端事件跟踪 |
| AI 题目满意度 (不做错重来) | — | ≤ 15% 重来率 | answerQuiz 错误率 |
| 日志→题目感知关联度 | 0 (无关) | 用户调研 ≥ 4/5 分 | 简单问卷 |

### 7.2 技术指标

| 指标 | 目标值 |
|------|--------|
| AI 出题 API P95 延迟 | < 8 秒 |
| JSON 解析成功率 | > 98% |
| Fallback 触发率 | < 10% |
| 敏感内容拦截率 | 100% |

---

## 八、附录

### A. 与现有系统的兼容性

```
v2 系统完全向下兼容:
├── quizBank.js  → 保留作为 fallback
├── wordBank.js  → 保留并被 AI prompt 引用 (补充词汇)
├── FamilyContext → 扩展 (新增 abilityModel state)
├── Puzzle 游戏 → 不受影响 (独立模块)
└── 日志系统     → 不变 (只是数据消费者增加了)
```

### B. LLM Provider 选型建议

| Provider | 模型 | 优势 | 劣势 | 适用场景 |
|----------|------|------|------|----------|
| OpenAI | GPT-4o-mini | 格式稳定性最好 | 成本较高 | **默认选择 (MVP)** |
| DeepSeek | DeepSeek-V3 | 中文理解好、成本低 | 英文语法细节稍弱 | 成本敏感场景 |
| 通义千问 | Qwen-Max | 国内访问稳定 | 英文教学能力待验证 | 备选/fallback |

### C. 术语表

| 术语 | 定义 |
|------|------|
| **Diary-driven** | 以每日学习日志为核心信号驱动出题决策 |
| **Role Profile** | 某个角色的完整配置 (CEFR级别、prompt、题型等) |
| **Ability Model** | 追踪用户各知识维度掌握程度的数据模型 |
| **Closed Loop** | 答题结果回写到能力模型，影响下次出题的反馈循环 |
| **Parent Linkage** | 在家长题目中嵌入了孩子的学习内容，促进亲子互动 |
| **Anchor Word** | 从日志 `learned` 字段提取的、必须在题目中出现的核心词汇 |
| **Edge Function** | Supabase serverless 函数，用作 LLM API 的安全代理 |

---

*本文档由 Product & Engineering 协作产出。下一步: 进入 P0 开发阶段。*
