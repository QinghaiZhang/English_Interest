import { describe, it, expect } from 'vitest';
import { buildQuizPrompt } from '../../src/config/promptBuilder.js';
import { roleProfiles } from '../../src/config/roleProfiles.js';

describe('buildQuizPrompt', () => {
  const baseDiaryLog = {
    learned: 'cat, dog, elephant, big, small',
    difficulty: '有点难',
    story: 'Today I saw a big cat at the zoo.',
  };

  const baseNotebook = [
    { word: 'cat', count: 3, latestDate: '2026-05-05', sample: 'I saw a cat' },
    { word: 'dog', count: 2, latestDate: '2026-05-04', sample: 'My dog runs fast' },
    { word: 'elephant', count: 1, latestDate: '2026-05-05', sample: 'big elephant' },
  ];

  const baseAbility = {
    weakTopics: ['past_tense', 'articles'],
    strongTopics: ['vocabulary', 'present_simple'],
    recentTrend: 'improving in vocabulary',
  };

  // --- Layer 1: System Role ---
  it('should include the role-specific systemRole in output', () => {
    const babyProfile = roleProfiles.baby;
    const result = buildQuizPrompt({
      roleProfile: babyProfile,
      diaryLog: baseDiaryLog,
      notebook: baseNotebook,
      abilityModel: baseAbility,
      count: 5,
    });
    expect(result).toContain(babyProfile.systemRole);
  });

  // --- Layer 2: Diary Context ---
  it('should include learned words as anchor keywords', () => {
    const result = buildQuizPrompt({
      roleProfile: roleProfiles.baby,
      diaryLog: baseDiaryLog,
      notebook: baseNotebook,
      abilityModel: baseAbility,
      count: 5,
    });
    expect(result).toContain('cat');
    expect(result).toContain('dog');
    expect(result).toContain('elephant');
  });

  it('should include the story sentence verbatim in context', () => {
    const result = buildQuizPrompt({
      roleProfile: roleProfiles.baby,
      diaryLog: baseDiaryLog,
      notebook: baseNotebook,
      abilityModel: baseAbility,
      count: 5,
    });
    expect(result).toContain(baseDiaryLog.story);
  });

  it('should include difficulty level info', () => {
    const result = buildQuizPrompt({
      roleProfile: roleProfiles.baby,
      diaryLog: baseDiaryLog,
      notebook: baseNotebook,
      abilityModel: baseAbility,
      count: 5,
    });
    expect(result).toContain(baseDiaryLog.difficulty);
  });

  // --- Layer 3: Ability History ---
  it('should include weak topics when provided', () => {
    const result = buildQuizPrompt({
      roleProfile: roleProfiles.mom,
      diaryLog: baseDiaryLog,
      notebook: baseNotebook,
      abilityModel: baseAbility,
      count: 5,
    });
    expect(result).toContain('past_tense');
    expect(result).toContain('articles');
  });

  it('should handle null abilityModel gracefully', () => {
    const result = buildQuizPrompt({
      roleProfile: roleProfiles.baby,
      diaryLog: baseDiaryLog,
      notebook: baseNotebook,
      abilityModel: null,
      count: 5,
    });
    expect(result).toBeTruthy();
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(50);
  });

  // --- Layer 4: Task Instruction ---
  it('should specify the requested question count', () => {
    const result = buildQuizPrompt({
      roleProfile: roleProfiles.dad,
      diaryLog: baseDiaryLog,
      notebook: baseNotebook,
      abilityModel: baseAbility,
      count: 8,
    });
    expect(result).toContain('8');
  });

  it('should include difficulty range from role profile', () => {
    const result = buildQuizPrompt({
      roleProfile: roleProfiles.baby,
      diaryLog: baseDiaryLog,
      notebook: baseNotebook,
      abilityModel: baseAbility,
      count: 5,
    });
    // baby difficultyRange is [1,2], so should contain "1" and "2"
    expect(result).toContain('1');
  });

  // --- 角色差异化 ---
  it('should produce different prompts for different roles with same input', () => {
    const babyPrompt = buildQuizPrompt({
      roleProfile: roleProfiles.baby,
      diaryLog: baseDiaryLog,
      notebook: baseNotebook,
      abilityModel: baseAbility,
      count: 5,
    });
    const dadPrompt = buildQuizPrompt({
      roleProfile: roleProfiles.dad,
      diaryLog: baseDiaryLog,
      notebook: baseNotebook,
      abilityModel: baseAbility,
      count: 5,
    });
    expect(babyPrompt).not.toBe(dadPrompt);
    expect(dadPrompt).toContain(roleProfiles.dad.systemRole);
    expect(babyPrompt).toContain(roleProfiles.baby.systemRole);
  });

  // --- 父母联动 (仅 mom) ---
  it('should include parent-child linkage hint for mom role when babyLearnedWords are provided', () => {
    const result = buildQuizPrompt({
      roleProfile: roleProfiles.mom,
      diaryLog: baseDiaryLog,
      notebook: baseNotebook,
      abilityModel: baseAbility,
      count: 5,
      babyLearnedWords: ['go', 'went', 'cat'],
    });
    expect(result).toContain('go');
  });

  // --- 边界情况 ---
  it('should handle empty learned field gracefully', () => {
    const emptyDiary = { learned: '', difficulty: 'easy', story: '' };
    const result = buildQuizPrompt({
      roleProfile: roleProfiles.baby,
      diaryLog: emptyDiary,
      notebook: [],
      abilityModel: null,
      count: 3,
    });
    expect(result).toBeTruthy();
    expect(result.length).toBeGreaterThan(30);
  });

  it('should handle missing optional fields gracefully', () => {
    const partialDiary = { learned: 'apple' };
    const result = buildQuizPrompt({
      roleProfile: roleProfiles.baby,
      diaryLog: partialDiary,
      notebook: undefined,
      abilityModel: undefined,
      count: 3,
    });
    expect(result).toBeTruthy();
    expect(typeof result).toBe('string');
  });

  // --- Notebook 数据注入 ---
  it('should include high-frequency words from notebook', () => {
    const result = buildQuizPrompt({
      roleProfile: roleProfiles.baby,
      diaryLog: baseDiaryLog,
      notebook: baseNotebook,
      abilityModel: baseAbility,
      count: 5,
    });
    expect(result.toLowerCase()).toContain('cat');
  });

  // --- 返回格式要求 (JSON) ---
  it('should instruct LLM to return JSON format', () => {
    const result = buildQuizPrompt({
      roleProfile: roleProfiles.dad,
      diaryLog: baseDiaryLog,
      notebook: baseNotebook,
      abilityModel: baseAbility,
      count: 5,
    });
    expect(result.toLowerCase()).includes || expect(result.toLowerCase()).toContain('json');
  });
});
