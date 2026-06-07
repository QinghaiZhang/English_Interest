/**
 * Pure logic module for generate-quiz Edge Function.
 * These functions can be tested in Vitest without Deno runtime.
 */

/**
 * Build the full LLM prompt from request data
 */
export function buildEdgeFunctionPrompt(request) {
  const sections = [];

  // System Role based on member role (or pet-feeding mode)
  const isPetFeeding = request.mode === 'pet-feeding';
  const roleKey = isPetFeeding ? 'pet-feeding' : (request.role || 'baby');
  const rolePrompts = {
    baby: '你是一位充满爱心和耐心的儿童英语老师，专门教 6-9 岁的孩子学英语。请用简单有趣的英文出题。',
    mom: '你是一位善于鼓励的成人英语教练。请根据学员的日志内容出实用的英语练习题。',
    dad: '你是一位专业的商务英语教练。请根据学员的工作场景需求出高质量的英语题目。',
    'pet-feeding': '你是一位魔法世界的宠物训练师，在霍格沃茨对角巷工作。请根据学员的日记内容和TA的魔法宠物，生成有趣又有教育意义的英语题目。',
  };
  const systemRole = rolePrompts[roleKey] || rolePrompts.baby;
  sections.push(`# System Role\n${systemRole}`);

  // Diary context
  if (request.diaryLog) {
    sections.push('\n## Today\'s Learning Context');

    if (request.diaryLog.learned) {
      const words = request.diaryLog.learned.split(/[,，;；\s]+/).filter(w => w.trim());
      if (words.length > 0) {
        sections.push(`\nKeywords: ${words.join(', ')}`);
      }
    }

    if (request.diaryLog.story && request.diaryLog.story.trim()) {
      sections.push(`\nStory: "${request.diaryLog.story.trim()}"`);
    }
  }

  // Notebook
  if (request.notebook && request.notebook.length > 0) {
    const topWords = request.notebook.slice(0, 5).map(w => `${w.word}(×${w.count})`);
    sections.push(`\n## Vocabulary History\n${topWords.join(', ')}`);
  }

  // Pet info (for pet-feeding mode)
  if (isPetFeeding && request.petInfo) {
    sections.push('\n## Magical Pet');
    sections.push(`\nType: ${request.petInfo.type}`);
    if (request.petInfo.name) sections.push(`\nName: ${request.petInfo.name}`);
    sections.push(`\nLevel: ${request.petInfo.level || 1}`);
    sections.push(`\nThe question should connect the pet (${request.petInfo.type}) with the learner's diary context.`);
  }

  // Task instruction
  const count = request.count || 8;

  if (isPetFeeding) {
    sections.push(`
---
# Task: Generate 1 English Quiz Question for Pet Feeding

You are helping a student feed their magical pet. The student spends 1 point to feed the pet.

Return JSON only (no markdown):
{
  "id": "feed_q1",
  "type": "multiple-choice",
  "category": "vocabulary|grammar|comprehension",
  "question": "question that blends the pet with diary context",
  "options": ["A", "B", "C", "D"],
  "correctAnswer": 0-3,
  "explanation": "encouraging explanation"
}

Requirements:
- All content must be family-friendly and magical
- The question MUST connect the pet (${request.petInfo?.type || 'unknown'}) with at least one keyword from the diary context
- Keep it fun and encouraging — this is a daily feeding ritual!
- Match the difficulty to the user's CEFR level
`);
  } else {
    sections.push(`
---
# Task: Generate ${count} English Quiz Questions

Return JSON array only (no markdown):
[{
  "id": "unique_id",
  "type": "multiple-choice",
  "category": "vocabulary|grammar|comprehension|writing",
  "question": "question text",
  "options": ["A", "B", "C", "D"],
  "correctAnswer": 0-3,
  "explanation": "explanation text"
}]

Requirements:
- All content must be family-friendly (no violence, inappropriate content)
- Include keywords from the learning context in at least half of the questions
`);
  }

  return sections.join('\n');
}

/**
 * Validate LLM response format
 * @param {Array} data - parsed JSON array of questions
 * @returns {{ valid: boolean, errors: string[] }}
 */
export function validateQuizResponse(data) {
  const errors = [];

  if (!Array.isArray(data)) {
    return { valid: false, errors: ['Response must be an array'] };
  }

  data.forEach((q, i) => {
    if (!q.question || typeof q.question !== 'string') {
      errors.push(`Question ${i}: missing or invalid "question"`);
    }
    if (!Array.isArray(q.options) || q.options.length !== 4) {
      errors.push(`Question ${i}: "options" must be exactly 4 items`);
    }
    if (!['number', 'string'].includes(typeof q.correctAnswer)) {
      errors.push(`Question ${i}: "correctAnswer" must be number or string`);
    }
    if (typeof q.correctAnswer === 'number' && (q.correctAnswer < 0 || q.correctAnswer > 3)) {
      errors.push(`Question ${i}: numeric correctAnswer must be 0-3`);
    }
    if (!q.explanation || typeof q.explanation !== 'string') {
      errors.push(`Question ${i}: missing "explanation"`);
    }
  });

  return { valid: errors.length === 0, errors };
}

/** Embedded mini-bank for fallback when LLM is unavailable */
const FALLBACK_BANK = [
  { id: 'fb-1', question: 'Which word means "大的"?', options: ['big', 'small', 'long', 'short'], correctIndex: 0, category: 'vocabulary', explanation: '"big" means 大的.' },
  { id: 'fb-2', question: 'Choose the correct past tense of "go":', options: ['went', 'goed', 'gone', 'goes'], correctIndex: 0, category: 'grammar', explanation: '"go" → "went" is irregular past tense.' },
  { id: 'fb-3', question: 'What does "piece of cake" mean?', options: ['Very easy', 'Very hard', 'Food', 'Sweet'], correctIndex: 0, category: 'comprehension', explanation: '"Piece of cake" is an idiom meaning very easy.' },
  { id: 'fb-4', question: 'Complete: "I ___ apple every day."', options: ['eat', 'eats', 'eating', 'ate'], correctIndex: 1, category: 'grammar', explanation: 'Third person singular uses "eats".' },
  { id: 'fb-5', question: 'Which animal says "meow"?', options: ['Cat', 'Dog', 'Cow', 'Bird'], correctIndex: 0, category: 'vocabulary', explanation: 'Cats make meowing sounds.' },
];

/**
 * Get fallback questions when LLM is unavailable
 * @param {number} count - number of questions needed
 * @returns {Array} shuffled subset of fallback bank
 */
export function getFallbackQuestions(count = 5) {
  const shuffled = [...FALLBACK_BANK].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, FALLBACK_BANK.length));
}
