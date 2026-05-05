/**
 * AI Quiz v2 — Prompt Builder
 * 根据角色配置、日记、单词本、能力模型构建 LLM 测验 Prompt
 */

/**
 * 解析学习词汇为锚点关键词
 * @param {string} learned - 逗号分隔的词汇字符串
 * @returns {string[]}
 */
function parseAnchorWords(learned) {
  if (!learned || typeof learned !== 'string') return [];
  return learned
    .split(/[,，]/)
    .map(w => w.trim())
    .filter(w => w.length > 0);
}

/**
 * 将难度中文描述映射为提示建议
 * @param {string} difficulty - 难度中文描述
 * @returns {string}
 */
function mapDifficulty(difficulty) {
  const map = {
    '很简单': '可以适当增加挑战性',
    '有点简单': '保持当前难度，可略微提升',
    '适中': '难度合适，按标准出题',
    '有点难': '适当降低难度，提供更多提示',
    '很难': '大幅降低难度，重点巩固基础',
  };
  return map[difficulty] || '按常规难度出题';
}

/**
 * 构建测验 Prompt
 *
 * @param {Object} options
 * @param {Object} options.roleProfile - 角色配置（来自 roleProfiles）
 * @param {Object} options.diaryLog - 日记数据 { learned, difficulty, story }
 * @param {Array}  [options.notebook=[]] - 单词本 [{ word, count, latestDate, sample }]
 * @param {Object|null} [options.abilityModel=null] - 能力模型 { weakTopics, strongTopics, recentTrend }
 * @param {number} [options.count=8] - 题目数量
 * @param {string[]} [options.babyLearnedWords=[]] - 孩子最近学的词（父母联动用）
 * @returns {string} 完整的 LLM Prompt
 */
export function buildQuizPrompt({
  roleProfile,
  diaryLog,
  notebook = [],
  abilityModel = null,
  count = 8,
  babyLearnedWords = [],
}) {
  const parts = [];

  // --- Layer 1: System Role ---
  parts.push(`## 角色设定`);
  parts.push(roleProfile.systemRole);
  parts.push(`\n语气风格：${roleProfile.tone}`);
  parts.push(`CEFR 等级范围：${roleProfile.cefrLevel} → ${roleProfile.cefrTarget}`);

  // --- Layer 2: Diary Context ---
  parts.push(`\n## 学习上下文`);

  // 锚点词汇
  const safeDiaryLog = diaryLog || {};
  const anchorWords = parseAnchorWords(safeDiaryLog.learned);
  if (anchorWords.length > 0) {
    parts.push(`本次学习的核心词汇：${anchorWords.join('、')}`);
  }

  // 故事原文
  if (safeDiaryLog.story) {
    parts.push(`学习故事原文："${safeDiaryLog.story}"`);
  }

  // 难度反馈
  if (safeDiaryLog.difficulty) {
    const hint = mapDifficulty(safeDiaryLog.difficulty);
    parts.push(`用户自评难度：${safeDiaryLog.difficulty}（${hint}）`);
  }

  // 单词本高频词（取前5个）
  const safeNotebook = Array.isArray(notebook) ? notebook : [];
  if (safeNotebook.length > 0) {
    const topWords = safeNotebook.slice(0, 5).map(n => `${n.word}(×${n.count})`);
    parts.push(`高频复习词：${topWords.join('、')}`);
  }

  // 父母联动（仅 mom 且有 babyLearnedWords 时）
  if (roleProfile.parentLinkage && babyLearnedWords && babyLearnedWords.length > 0) {
    parts.push(`\n## 亲子联动提示`);
    parts.push(`孩子最近学习的词汇：${babyLearnedWords.join('、')}`);
    parts.push(`请设计1-2道题目，将孩子学的词汇与家长的英语场景结合，促进亲子互动。`);
  }

  // --- Layer 3: Ability History ---
  if (abilityModel && typeof abilityModel === 'object') {
    parts.push(`\n## 能力分析`);

    if (abilityModel.weakTopics && abilityModel.weakTopics.length > 0) {
      parts.push(`薄弱环节：${abilityModel.weakTopics.join('、')}`);
    }
    if (abilityModel.strongTopics && abilityModel.strongTopics.length > 0) {
      parts.push(`优势领域：${abilityModel.strongTopics.join('、')}`);
    }
    if (abilityModel.recentTrend) {
      parts.push(`近期趋势：${abilityModel.recentTrend}`);
    }
  }

  // --- Layer 4: Task Instruction ---
  parts.push(`\n## 出题要求`);
  parts.push(`请生成 ${count} 道测验题目。`);
  parts.push(`难度等级范围：${roleProfile.difficultyRange[0]} ~ ${roleProfile.difficultyRange[1]}`);

  // 题型分布
  if (roleProfile.questionTypes && roleProfile.questionTypes.length > 0) {
    const typeStr = roleProfile.questionTypes.map(qt => `${qt.type}(${Math.round(qt.weight * 100)}%)`).join(', ');
    parts.push(`题型分布：${typeStr}`);
  }

  // 风格规则
  const styleRules = [];
  if (roleProfile.useEmoji) {
    styleRules.push('适当使用 emoji 增加趣味性');
  }
  styleRules.push(`提示策略：${roleProfile.hintStrategy}`);
  if (styleRules.length > 0) {
    parts.push(`风格规则：${styleRules.join('；')}`);
  }

  // JSON 格式要求
  parts.push(`\n## 输出格式`);
  parts.push(`请以 JSON 格式返回所有题目，确保可以被直接解析。`);

  return parts.join('\n');
}
