import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  createEmptyAbilityModel,
  recordAnswer,
  serializeAbilityModel,
  deserializeAbilityModel,
} from '../../src/config/abilityModel.js';

describe('FamilyContext AbilityModel Integration', () => {
  describe('State shape compatibility', () => {
    it('should have abilityModels in initial state shape', () => {
      // Verify that the ability model can be stored as part of family state
      const babyModel = createEmptyAbilityModel('baby');
      const momModel = createEmptyAbilityModel('mom');
      const dadModel = createEmptyAbilityModel('dad');

      // This is what we'll store in FamilyContext state
      const abilityModels = {
        baby: babyModel,
        mom: momModel,
        dad: dadModel,
      };

      expect(abilityModels.baby.memberId).toBe('baby');
      expect(abilityModels.mom.memberId).toBe('mom');
      expect(abilityModels.dad.memberId).toBe('dad');
    });

    it('should support serialization roundtrip for all members', () => {
      let babyModel = createEmptyAbilityModel('baby');
      babyModel = recordAnswer(babyModel, 'animals', 'vocabulary', true);

      let dadModel = createEmptyAbilityModel('dad');
      dadModel = recordAnswer(dadModel, 'passive_voice', 'grammar', true);
      dadModel = recordAnswer(dadModel, 'passive_voice', 'grammar', false);

      const serialized = JSON.stringify({
        baby: serializeAbilityModel(babyModel),
        dad: serializeAbilityModel(dadModel),
      });

      const parsed = JSON.parse(serialized);
      const restoredBaby = deserializeAbilityModel(parsed.baby);
      const restoredDad = deserializeAbilityModel(parsed.dad);

      expect(restoredBaby.topics.animals.totalCount).toBe(1);
      expect(restoredDad.topics.passive_voice.totalCount).toBe(2);
      expect(restoredDad.topics.passive_voice.correctCount).toBe(1);
    });
  });

  describe('answerQuiz -> recordAnswer flow', () => {
    it('should map quiz category to topic and dimension correctly', () => {
      let model = createEmptyAbilityModel('baby');

      // Simulate: vocabulary question answered correctly
      model = recordAnswer(model, 'quiz_vocab_q1', 'vocabulary', true);
      expect(model.topics['quiz_vocab_q1'].correctCount).toBe(1);

      // Simulate: grammar question answered incorrectly
      model = recordAnswer(model, 'quiz_grammar_past_tense', 'grammar', false);
      expect(model.topics['quiz_grammar_past_tense'].correctCount).toBe(0);
    });

    it('should track streak across multiple correct answers', () => {
      let model = createEmptyAbilityModel('baby');
      model = recordAnswer(model, 'topic_a', 'vocabulary', true);
      model = recordAnswer(model, 'topic_a', 'vocabulary', true);
      model = recordAnswer(model, 'topic_a', 'vocabulary', true);
      model = recordAnswer(model, 'topic_a', 'vocabulary', false); // breaks streak

      expect(model.topics.topic_a.streak).toBe(0);
      expect(model.topics.topic_a.totalCount).toBe(4);
      expect(model.topics.topic_a.correctCount).toBe(3);
    });
  });
});
