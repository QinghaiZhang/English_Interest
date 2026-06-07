// 使用绝对 HTTPS 路径，避免阿里云 WAF 层 HTTP→HTTPS 301 将 POST 转 GET
const QUIZ_ENDPOINT = window.location.origin.replace('http:', 'https:') + '/functions/v1/generate-quiz';
const REQUEST_TIMEOUT_MS = 25000;

/**
 * Generate an AI quiz by calling the Edge Function endpoint.
 * @param {Object} request - Quiz generation request
 * @param {string} request.memberId - Member ID
 * @param {string} request.role - Member role (baby/adult)
 * @param {Object} request.diaryLog - Diary log with learned words, difficulty, story
 * @param {Array} [request.notebook=[]] - Notebook entries
 * @param {Object|null} [request.abilityModel=null] - Ability model
 * @param {number} [request.count=8] - Number of questions to generate
 * @returns {Promise<{success: boolean, questions: Array, fallbackUsed: boolean, warning?: string}>}
 */
export async function generateAiQuiz({
  memberId,
  role,
  diaryLog,
  notebook = [],
  abilityModel = null,
  count = 8,
}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await globalThis.fetch(QUIZ_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ memberId, role, diaryLog, notebook, abilityModel, count }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => 'Unknown error');
      throw new Error(`HTTP ${response.status}: ${errorText}`);
    }

    const data = await response.json();

    if (!data || typeof data.success !== 'boolean') {
      throw new Error('Invalid response format');
    }

    return {
      success: data.success,
      questions: data.questions || [],
      fallbackUsed: !!data.fallbackUsed,
      warning: data.warning || undefined,
    };
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('Request timed out');
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Convert AI-generated questions to GamePage-compatible format.
 * @param {Array} aiQuestions - AI question array
 * @returns {Array} Formatted questions for game
 */
export function formatQuestionsForGame(aiQuestions) {
  if (!Array.isArray(aiQuestions) || aiQuestions.length === 0) {
    return [];
  }

  return aiQuestions.map((q) => {
    let correctIndex = q.correctAnswer;

    // If correctAnswer is a string, find its index in options
    if (typeof correctIndex === 'string') {
      const idx = (q.options || []).indexOf(correctIndex);
      correctIndex = idx >= 0 ? idx : 0;
    }

    return {
      id: q.id,
      question: q.question,
      options: q.options || [],
      correctIndex: typeof correctIndex === 'number' ? correctIndex : 0,
      category: q.category || '',
      explanation: q.explanation || '',
      hint: q.hint || '',
      difficulty: q.difficulty || 1,
      sourceWords: q.sourceWords || [],
      type: q.type || 'choice',
    };
  });
}
