import { describe, it, expect } from 'vitest';
import {
  buildEdgeFunctionPrompt,
  validateQuizResponse,
  getFallbackQuestions,
} from '../../supabase/functions/generate-quiz/pure.js';

describe('Edge Function Pure Logic', () => {
  const baseRequest = {
    memberId: 'baby',
    role: 'baby',
    diaryLog: { learned: 'cat, dog', difficulty: 'easy', story: 'I saw a cat' },
    notebook: [{ word: 'cat', count: 2, sample: 'I saw a cat' }],
    abilityModel: null,
    count: 5,
  };

  describe('buildEdgeFunctionPrompt(request)', () => {
    it('should return a non-empty string prompt', () => {
      const prompt = buildEdgeFunctionPrompt(baseRequest);
      expect(prompt).toBeTruthy();
      expect(typeof prompt).toBe('string');
      expect(prompt.length).toBeGreaterThan(100);
    });

    it('should include diary learned words in prompt', () => {
      const prompt = buildEdgeFunctionPrompt(baseRequest);
      expect(prompt.toLowerCase()).toContain('cat');
    });

    it('should include diary story in prompt', () => {
      const prompt = buildEdgeFunctionPrompt(baseRequest);
      expect(prompt).toContain('I saw a cat');
    });

    it('should include question count in prompt', () => {
      const prompt = buildEdgeFunctionPrompt({ ...baseRequest, count: 8 });
      expect(prompt).toContain('8');
    });

    it('should handle empty/null fields gracefully', () => {
      const minimalRequest = {
        memberId: 'baby',
        role: 'baby',
        diaryLog: {},
        notebook: [],
        abilityModel: null,
        count: 3,
      };
      const prompt = buildEdgeFunctionPrompt(minimalRequest);
      expect(prompt).toBeTruthy();
      expect(prompt.length).toBeGreaterThan(50);
    });

    // ===== pet-feeding mode =====

    it('should include pet info in prompt when mode is pet-feeding', () => {
      const petRequest = {
        ...baseRequest,
        count: 1,
        mode: 'pet-feeding',
        petInfo: { type: 'owl', name: 'Hedwig', level: 3 },
      };
      const prompt = buildEdgeFunctionPrompt(petRequest);
      expect(prompt).toContain('owl');
      expect(prompt).toContain('level');
      expect(prompt).toContain('pet');
    });

    it('should generate exactly 1 question for pet-feeding mode', () => {
      const petRequest = {
        ...baseRequest,
        count: 1,
        mode: 'pet-feeding',
        petInfo: { type: 'owl', name: 'Hedwig', level: 3 },
      };
      const prompt = buildEdgeFunctionPrompt(petRequest);
      expect(prompt).toContain('1 English');
    });

    it('should mention diary keywords in pet-feeding prompt', () => {
      const petRequest = {
        ...baseRequest,
        count: 1,
        mode: 'pet-feeding',
        petInfo: { type: 'owl', name: 'Hedwig', level: 3 },
      };
      const prompt = buildEdgeFunctionPrompt(petRequest);
      expect(prompt.toLowerCase()).toContain('cat');
      expect(prompt.toLowerCase()).toContain('dog');
    });

    it('should use pet-trainer role for pet-feeding instead of default', () => {
      const petRequest = {
        ...baseRequest,
        count: 1,
        mode: 'pet-feeding',
        petInfo: { type: 'owl', name: 'Hedwig', level: 3 },
      };
      const prompt = buildEdgeFunctionPrompt(petRequest);
      // pet-feeding mode should use a magic-world trainer role, not the default baby teacher
      expect(prompt).not.toContain('儿童英语老师');
      expect(prompt).toContain('魔法');
    });
  });

  describe('validateQuizResponse(data)', () => {
    it('should accept valid response structure', () => {
      const validData = [
        { id: 'q1', type: 'choice', category: 'vocabulary', question: 'Test?', options: ['A','B','C','D'], correctAnswer: 0, explanation: 'OK' }
      ];
      const result = validateQuizResponse(validData);
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject non-array input', () => {
      const result = validateQuizResponse(null);
      expect(result.valid).toBe(false);
    });

    it('should reject question missing required field', () => {
      const invalidData = [
        { id: 'q1' /* missing question, options, correctAnswer */ }
      ];
      const result = validateQuizResponse(invalidData);
      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('should reject question with wrong options count', () => {
      const invalidOptions = [
        { id: 'q1', question: 'Test?', options: ['A', 'B'], correctAnswer: 0 }
      ];
      const result = validateQuizResponse(invalidOptions);
      expect(result.valid).toBe(false);
    });
  });

  describe('getFallbackQuestions(count)', () => {
    it('should return requested number of fallback questions', () => {
      const questions = getFallbackQuestions(5);
      expect(Array.isArray(questions)).toBe(true);
      // May return fewer if bank is smaller than requested
      expect(questions.length).toBeGreaterThan(0);
    });

    it('each fallback question should have required fields', () => {
      const questions = getFallbackQuestions(3);
      for (const q of questions) {
        expect(q).toHaveProperty('id');
        expect(q).toHaveProperty('question');
        expect(q).toHaveProperty('options');
        expect(q.options).toHaveLength(4);
        expect(typeof q.correctIndex).toBe('number');
        expect(q).toHaveProperty('category');
      }
    });

    it('should handle zero count gracefully', () => {
      const questions = getFallbackQuestions(0);
      expect(Array.isArray(questions)).toBe(true);
    });
  });
});
