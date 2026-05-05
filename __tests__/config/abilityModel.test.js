import { describe, it, expect, beforeEach } from 'vitest';
import {
  ABILITY_DIMENSIONS,
  createEmptyAbilityModel,
  recordAnswer,
  getTopicMastery,
  getWeakTopics,
  getStrongTopics,
  serializeAbilityModel,
  deserializeAbilityModel,
  calculateOverallScore,
} from '../../src/config/abilityModel.js';

describe('abilityModel constants', () => {
  it('ABILITY_DIMENSIONS should include expected dimensions', () => {
    expect(ABILITY_DIMENSIONS).toContain('vocabulary');
    expect(ABILITY_DIMENSIONS).toContain('grammar');
    expect(ABILITY_DIMENSIONS).toContain('comprehension');
    expect(ABILITY_DIMENSIONS).toContain('writing');
  });

  it('ABILITY_DIMENSIONS should have exactly 6 items', () => {
    expect(ABILITY_DIMENSIONS).toHaveLength(6);
  });
});

describe('createEmptyAbilityModel(memberId)', () => {
  it('should create model with correct structure', () => {
    const model = createEmptyAbilityModel('baby');
    expect(model.memberId).toBe('baby');
    expect(model.overallScore).toBe(0);
    expect(model.dimensions).toBeDefined();
    expect(model.topics).toBeDefined();
    expect(model.updatedAt).toBeNull();
  });

  it('should initialize all dimensions to 0', () => {
    const model = createEmptyAbilityModel('dad');
    for (const dim of ABILITY_DIMENSIONS) {
      expect(model.dimensions[dim]).toBe(0);
    }
  });

  it('should initialize empty topics object', () => {
    const model = createEmptyAbilityModel('mom');
    expect(Object.keys(model.topics)).toHaveLength(0);
  });
});

describe('recordAnswer(model, topic, dimension, isCorrect)', () => {
  let model;
  beforeEach(() => { model = createEmptyAbilityModel('baby'); });

  it('should record a correct answer', () => {
    const updated = recordAnswer(model, 'past_tense', 'grammar', true);
    const topic = updated.topics['past_tense'];
    expect(topic.correctCount).toBe(1);
    expect(topic.totalCount).toBe(1);
    expect(topic.streak).toBe(1);
    expect(topic.level).toBeGreaterThanOrEqual(1);
  });

  it('should record an incorrect answer', () => {
    const updated = recordAnswer(model, 'articles', 'grammar', false);
    const topic = updated.topics['articles'];
    expect(topic.correctCount).toBe(0);
    expect(topic.totalCount).toBe(1);
    expect(topic.streak).toBe(0);
  });

  it('should accumulate multiple answers for same topic', () => {
    let m = model;
    m = recordAnswer(m, 'past_tense', 'grammar', true);
    m = recordAnswer(m, 'past_tense', 'grammar', true);
    m = recordAnswer(m, 'past_tense', 'grammar', false);
    const topic = m.topics['past_tense'];
    expect(topic.correctCount).toBe(2);
    expect(topic.totalCount).toBe(3);
    expect(topic.streak).toBe(0); // reset on wrong
  });

  it('should increment streak on consecutive correct answers', () => {
    let m = model;
    m = recordAnswer(m, 'vocab_animals', 'vocabulary', true);
    m = recordAnswer(m, 'vocab_animals', 'vocabulary', true);
    m = recordAnswer(m, 'vocab_animals', 'vocabulary', true);
    expect(m.topics['vocab_animals'].streak).toBe(3);
  });

  it('should set updatedAt to current time string', () => {
    const updated = recordAnswer(model, 'past_tense', 'grammar', true);
    expect(updated.updatedAt).toBeTruthy();
  });

  it('should NOT mutate original model (immutable)', () => {
    const original = model;
    recordAnswer(original, 'past_tense', 'grammar', true);
    expect(Object.keys(original.topics)).toHaveLength(0);
  });
});

describe('getTopicMastery(model, topic)', () => {
  it('should return null for unknown topic', () => {
    const model = createEmptyAbilityModel('baby');
    expect(getTopicMastery(model, 'nonexistent')).toBeNull();
  });

  it('should return mastery data for known topic', () => {
    let model = createEmptyAbilityModel('baby');
    model = recordAnswer(model, 'past_tense', 'grammar', true);
    model = recordAnswer(model, 'past_tense', 'grammar', true);
    const mastery = getTopicMastery(model, 'past_tense');
    expect(mastery).toBeTruthy();
    expect(mastery.accuracy).toBeCloseTo(1.0);
    expect(mastery.level).toBeGreaterThanOrEqual(1);
  });
});

describe('getWeakTopics(model, threshold)', () => {
  it('should return topics below accuracy threshold', () => {
    let model = createEmptyAbilityModel('mom');
    model = recordAnswer(model, 'passive_voice', 'grammar', false);
    model = recordAnswer(model, 'passive_voice', 'grammar', false);
    model = recordAnswer(model, 'present_simple', 'grammar', true);
    model = recordAnswer(model, 'present_simple', 'grammar', true);
    const weak = getWeakTopics(model, 0.5);
    expect(weak).toContain('passive_voice');
    expect(weak).not.toContain('present_simple');
  });

  it('should return empty array when no weak topics', () => {
    let model = createEmptyAbilityModel('baby');
    model = recordAnswer(model, 'animals', 'vocabulary', true);
    const weak = getWeakTopics(model, 0.5);
    expect(weak).toHaveLength(0);
  });
});

describe('getStrongTopics(model, threshold)', () => {
  it('should return topics at or above accuracy threshold with min 2 attempts', () => {
    let model = createEmptyAbilityModel('dad');
    model = recordAnswer(model, 'email_writing', 'writing', true);
    model = recordAnswer(model, 'email_writing', 'writing', true);
    model = recordAnswer(model, 'email_writing', 'writing', true);
    const strong = getStrongTopics(model, 0.8);
    expect(strong).toContain('email_writing');
  });

  it('should NOT return topics with only 1 attempt even if correct', () => {
    let model = createEmptyAbilityModel('dad');
    model = recordAnswer(model, 'single_topic', 'vocabulary', true);
    const strong = getStrongTopics(model, 0.8);
    // Only 1 attempt, so not considered "strong" yet
    expect(strong).not.toContain('single_topic');
  });
});

describe('serializeAbilityModel / deserializeAbilityModel', () => {
  it('should round-trip without data loss', () => {
    let model = createEmptyAbilityModel('baby');
    model = recordAnswer(model, 'past_tense', 'grammar', true);
    model = recordAnswer(model, 'past_tense', 'grammar', false);
    model = recordAnswer(model, 'animals', 'vocabulary', true);
    const serialized = serializeAbilityModel(model);
    expect(typeof serialized).toBe('string');
    const restored = deserializeAbilityModel(serialized);
    expect(restored.memberId).toBe('baby');
    expect(restored.topics['past_tense'].totalCount).toBe(2);
    expect(restored.topics['animals'].totalCount).toBe(1);
  });

  it('deserialize should handle invalid input gracefully', () => {
    expect(deserializeAbilityModel('invalid-json')).toBeNull();
    expect(deserializeAbilityModel('')).toBeNull();
    expect(deserializeAbilityModel(null)).toBeNull();
  });
});

describe('calculateOverallScore(model)', () => {
  it('should return 0 for empty model', () => {
    const model = createEmptyAbilityModel('baby');
    expect(calculateOverallScore(model)).toBe(0);
  });

  it('should return higher score for better performance', () => {
    let model = createEmptyAbilityModel('dad');
    for (let i = 0; i < 10; i++) {
      model = recordAnswer(model, 'topic_a', 'vocabulary', true);
    }
    const score = calculateOverallScore(model);
    expect(score).toBeGreaterThan(0);
    expect(score).toBeLessThanOrEqual(100);
  });
});
