import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { generateAiQuiz, formatQuestionsForGame } from '../../src/lib/aiQuizClient.js';

describe('aiQuizClient', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    globalThis.fetch = vi.fn();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  describe('generateAiQuiz(request)', () => {
    const baseRequest = {
      memberId: 'baby',
      role: 'baby',
      diaryLog: { learned: 'cat, dog', difficulty: 'easy', story: 'I saw a cat' },
      notebook: [{ word: 'cat', count: 2, sample: 'I saw a cat' }],
      abilityModel: null,
      count: 5,
    };

    it('should POST to the Edge Function endpoint', async () => {
      globalThis.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, questions: [], fallbackUsed: false }),
      });

      await generateAiQuiz(baseRequest);

      expect(globalThis.fetch).toHaveBeenCalledTimes(1);
      const [url, options] = globalThis.fetch.mock.calls[0];
      expect(url).toContain('generate-quiz');
      expect(options.method).toBe('POST');
    });

    it('should return questions on successful response', async () => {
      const mockQuestions = [
        { id: 'q1', type: 'image-choice', category: 'vocabulary', question: 'What animal says meow?', options: ['cat', 'dog', 'cow', 'pig'], correctAnswer: 0, explanation: 'Cat says meow.', difficulty: 1, sourceWords: ['cat'] },
      ];

      globalThis.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, questions: mockQuestions, fallbackUsed: false }),
      });

      const result = await generateAiQuiz(baseRequest);
      expect(result.success).toBe(true);
      expect(result.questions).toHaveLength(1);
      expect(result.questions[0].question).toContain('meow');
      expect(result.fallbackUsed).toBe(false);
    });

    it('should throw on non-ok response (HTTP error)', async () => {
      globalThis.fetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        text: async () => 'Server Error',
      });

      await expect(generateAiQuiz(baseRequest)).rejects.toThrow();
    });

    it('should handle timeout via AbortController (>25s should abort)', async () => {
      // Simulate a slow response that exceeds the 25s timeout
      globalThis.fetch.mockImplementationOnce((_url, options) => {
        return new Promise((resolve, reject) => {
          if (options?.signal) {
            options.signal.addEventListener('abort', () => {
              reject(new DOMException('The operation was aborted', 'AbortError'));
            });
          }
          // Resolve after 30s (exceeds the 25s client timeout)
          setTimeout(() => resolve({
            ok: true,
            json: async () => ({ success: true, questions: [], fallbackUsed: false }),
          }), 30000);
        });
      });

      const startTime = Date.now();
      try {
        await generateAiQuiz(baseRequest);
      } catch (e) {
        // Expected to timeout or succeed
      }
      const elapsed = Date.now() - startTime;
      // Should abort within ~26s due to 25s client timeout
      expect(elapsed).toBeLessThan(27000);
    }, 35000);

    it('should mark fallbackUsed=true when server indicates fallback', async () => {
      globalThis.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, questions: [], fallbackUsed: true, warning: 'Using static bank' }),
      });

      const result = await generateAiQuiz(baseRequest);
      expect(result.fallbackUsed).toBe(true);
      expect(result.warning).toBe('Using static bank');
    });

    it('should send diaryLog and notebook in request body as JSON', async () => {
      globalThis.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, questions: [], fallbackUsed: false }),
      });

      await generateAiQuiz(baseRequest);

      const [, options] = globalThis.fetch.mock.calls[0];
      const body = JSON.parse(options.body);
      expect(body.diaryLog).toEqual(baseRequest.diaryLog);
      expect(body.notebook).toEqual(baseRequest.notebook);
      expect(body.count).toBe(5);
      expect(body.memberId).toBe('baby');
      expect(body.role).toBe('baby');
    });
  });

  describe('formatQuestionsForGame(aiQuestions)', () => {
    it('should convert AI question format to game-compatible format', () => {
      const aiQuestions = [
        {
          id: 'q1',
          type: 'image-choice',
          category: 'vocabulary',
          question: 'What is a cat?',
          options: ['animal', 'food', 'color', 'car'],
          correctAnswer: 0,
          explanation: 'Cat is an animal.',
          difficulty: 1,
          sourceWords: ['cat'],
        },
        {
          id: 'q2',
          type: 'fill-blank',
          category: 'grammar',
          question: 'Today I saw a ___ cat.',
          options: ['big', 'run', 'eat', 'blue'],
          correctAnswer: 0,
          explanation: 'Big describes size.',
          difficulty: 1,
          sourceWords: ['big', 'cat'],
        },
      ];

      const formatted = formatQuestionsForGame(aiQuestions);

      expect(formatted).toHaveLength(2);
      expect(formatted[0]).toHaveProperty('question');
      expect(formatted[0]).toHaveProperty('options');
      expect(formatted[0]).toHaveProperty('correctIndex');
      expect(formatted[0]).toHaveProperty('category');
      expect(formatted[0].correctIndex).toBe(0);
      expect(formatted[0].options).toHaveLength(4);
    });

    it('should handle string correctAnswer by finding index in options', () => {
      const aiQuestions = [{
        id: 'q1',
        question: 'Choose:',
        options: ['A', 'B', 'C', 'D'],
        correctAnswer: 'B',
        category: 'vocabulary',
      }];

      const formatted = formatQuestionsForGame(aiQuestions);
      expect(formatted[0].correctIndex).toBe(1); // index of 'B'
    });

    it('should handle empty array gracefully', () => {
      const result = formatQuestionsForGame([]);
      expect(result).toEqual([]);
    });
  });
});
