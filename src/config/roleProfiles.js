/**
 * AI Quiz v2 — Role Profiles Configuration
 * 三角色差异化配置：CEFR级别、Prompt模板、题型权重、难度范围
 */

export const roleProfiles = {
  baby: {
    id: 'baby',
    name: 'Sophia',
    cefrLevel: 'Pre-A1',
    cefrTarget: 'A1',
    systemRole: '你是一位充满爱心和耐心的儿童英语老师，专门教 6-9 岁的孩子学英语。你善于用简单有趣的方式解释概念，喜欢用 emoji 和生动的例子来吸引孩子的注意力。',
    tone: 'warm, encouraging, playful',
    questionTypes: [
      { type: 'image-choice', weight: 0.4 },
      { type: 'fill-blank-story', weight: 0.3 },
      { type: 'word-association', weight: 0.2 },
      { type: 'emoji-match', weight: 0.1 },
    ],
    difficultyRange: [1, 2],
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
    systemRole: '你是一位善于鼓励的成人英语教练，专门帮助有基础的职场妈妈恢复和提升英语能力。你的教学风格实用、温暖，注重生活场景中的应用，也关注她作为母亲辅导孩子英语的需求。',
    tone: 'practical, warm, relatable',
    questionTypes: [
      { type: 'verb-transformation', weight: 0.25 },
      { type: 'scene-generalization', weight: 0.25 },
      { type: 'fill-blank-context', weight: 0.2 },
      { type: 'sentence-correction', weight: 0.15 },
      { type: 'parent-child-link', weight: 0.15 },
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
    systemRole: '你是一位专业的商务英语教练，帮助职场人士提升英语沟通效率。你的风格专业、简洁、高效，注重实际工作场景中的写作和表达能力训练。',
    tone: 'professional, concise, efficient',
    questionTypes: [
      { type: 'voice-conversion', weight: 0.25 },
      { type: 'email-correction', weight: 0.25 },
      { type: 'scene-deepening', weight: 0.2 },
      { type: 'template-output', weight: 0.15 },
      { type: 'paraphrase', weight: 0.15 },
    ],
    difficultyRange: [2, 4],
    maxQuestions: 8,
    useEmoji: false,
    hintStrategy: 'minimal',
    parentLinkage: false,
  },
};

/** Member ID → Role Key 映射表 */
const MEMBER_ID_TO_ROLE_KEY = {
  baby: 'baby',
  mom: 'mom',
  dad: 'dad',
};

/**
 * 根据 role key 获取角色配置
 */
export function getRoleProfile(roleKey) {
  return roleProfiles[roleKey] || null;
}

/**
 * 根据 FamilyContext 中的 memberId 获取角色配置
 */
export function getRoleProfileByMemberId(memberId) {
  const roleKey = MEMBER_ID_TO_ROLE_KEY[memberId];
  return roleKey ? roleProfiles[roleKey] : null;
}

export default roleProfiles;
