import { describe, it, expect } from 'vitest';

describe('Vitest Setup Verification', () => {
  it('should run a basic passing test', () => {
    expect(1 + 1).toBe(2);
  });

  it('should confirm test environment is jsdom', () => {
    expect(typeof window).not.toBe('undefined');
    expect(typeof document).not.toBe('undefined');
  });
});
