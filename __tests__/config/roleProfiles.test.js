import { describe, it, expect } from 'vitest';
import { roleProfiles, getRoleProfile, getRoleProfileByMemberId } from '../../src/config/roleProfiles.js';

describe('roleProfiles', () => {
  // --- 结构校验 ---
  it('should export exactly 3 roles: baby, mom, dad', () => {
    const keys = Object.keys(roleProfiles);
    expect(keys).toContain('baby');
    expect(keys).toContain('mom');
    expect(keys).toContain('dad');
    expect(keys).toHaveLength(3);
  });

  it('each profile should have required fields', () => {
    const requiredFields = [
      'id', 'name', 'cefrLevel', 'cefrTarget', 'systemRole', 'tone',
      'questionTypes', 'difficultyRange', 'maxQuestions',
      'useEmoji', 'hintStrategy', 'parentLinkage'
    ];
    for (const key of Object.keys(roleProfiles)) {
      const profile = roleProfiles[key];
      for (const field of requiredFields) {
        expect(profile).toHaveProperty(field);
      }
    }
  });

  // --- baby 角色特定校验 ---
  describe('baby profile (Sophia)', () => {
    it('should have Pre-A1 level and difficulty range [1,2]', () => {
      const p = roleProfiles.baby;
      expect(p.cefrLevel).toBe('Pre-A1');
      expect(p.difficultyRange).toEqual([1, 2]);
      expect(p.maxQuestions).toBeLessThanOrEqual(8);
    });

    it('should use emoji and always-show hint strategy', () => {
      const p = roleProfiles.baby;
      expect(p.useEmoji).toBe(true);
      expect(p.hintStrategy).toBe('always-show');
    });

    it('questionTypes weights should sum to ~1.0', () => {
      const sum = roleProfiles.baby.questionTypes.reduce((s, t) => s + t.weight, 0);
      expect(sum).toBeGreaterThan(0.9);
      expect(sum).toBeLessThanOrEqual(1.1);
    });
  });

  // --- mom 角色特定校验 ---
  describe('mom profile (Huiying)', () => {
    it('should have A2 level and difficulty range [2,3]', () => {
      const p = roleProfiles.mom;
      expect(p.cefrLevel).toBe('A2');
      expect(p.cefrTarget).toBe('B1');
      expect(p.difficultyRange).toEqual([2, 3]);
    });

    it('should have parentLinkage enabled', () => {
      expect(roleProfiles.mom.parentLinkage).toBe(true);
    });

    it('should not use emoji', () => {
      expect(roleProfiles.mom.useEmoji).toBe(false);
    });
  });

  // --- dad 角色特定校验 ---
  describe('dad profile (Qinghai)', () => {
    it('should have B1 level and difficulty range [2,4]', () => {
      const p = roleProfiles.dad;
      expect(p.cefrLevel).toBe('B1');
      expect(p.cefrTarget).toBe('B2');
      expect(p.difficultyRange).toEqual([2, 4]);
    });

    it('should have minimal hint strategy', () => {
      expect(roleProfiles.dad.hintStrategy).toBe('minimal');
    });
  });

  // --- 差异化校验 ---
  it('each role should have a distinct systemRole prompt', () => {
    const roles = [roleProfiles.baby, roleProfiles.mom, roleProfiles.dad];
    const systemRoles = roles.map(r => r.systemRole);
    const uniqueRoles = new Set(systemRoles);
    expect(uniqueRoles.size).toBe(3);
  });

  // --- 辅助函数测试 ---
  describe('getRoleProfile(roleKey)', () => {
    it('should return the correct profile by key', () => {
      expect(getRoleProfile('baby')).toBe(roleProfiles.baby);
      expect(getRoleProfile('mom')).toBe(roleProfiles.mom);
      expect(getRoleProfile('dad')).toBe(roleProfiles.dad);
    });

    it('should return null for unknown key', () => {
      expect(getRoleProfile('unknown')).toBeNull();
    });
  });

  describe('getRoleProfileByMemberId(memberId)', () => {
    it('should map memberId "baby" to baby profile', () => {
      const profile = getRoleProfileByMemberId('baby');
      expect(profile?.id).toBe('baby');
    });

    it('should map memberId "mom" to mom profile', () => {
      const profile = getRoleProfileByMemberId('mom');
      expect(profile?.id).toBe('mom');
    });

    it('should map memberId "dad" to dad profile', () => {
      const profile = getRoleProfileByMemberId('dad');
      expect(profile?.id).toBe('dad');
    });

    it('should return null for unknown memberId', () => {
      expect(getRoleProfileByMemberId('unknown')).toBeNull();
    });
  });
});
