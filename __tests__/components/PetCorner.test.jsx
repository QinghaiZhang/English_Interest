import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { PetCorner } from '../../src/components/PetCorner';

describe('PetCorner', () => {

  // --- No pet ---
  describe('without a pet', () => {
    it('renders a non-interactive hint, not a button', () => {
      render(<PetCorner activePet={null} ownedItems={[]} onFeedClick={vi.fn()} />);

      expect(screen.getByText(/还没有宠物/)).toBeTruthy();
      expect(screen.queryByRole('button')).toBeNull();
    });
  });

  // --- With active pet, not fed today ---
  describe('with an active pet, not fed today', () => {
    const mockPet = {
      id: 'pet_owl_1',
      petType: 'owl',
      name: 'Hedwig',
      level: 3,
      growthPoints: 8,
      growthNeeded: 12,
      status: 'active',
      lastFedDate: '2026-06-06',
    };

    it('renders pet name, level, and feed button', () => {
      const onFeed = vi.fn();
      render(<PetCorner activePet={mockPet} ownedItems={[]} onFeedClick={onFeed} />);

      expect(screen.getByText(/Hedwig/)).toBeTruthy();
      expect(screen.getByText(/Lv\.\s*3/)).toBeTruthy();
      expect(screen.getByText(/喂食/)).toBeTruthy();
      expect(screen.queryByText(/今日已喂/)).toBeNull();
    });

    it('calls onFeedClick when feed button is clicked', () => {
      const onFeed = vi.fn();
      render(<PetCorner activePet={mockPet} ownedItems={[]} onFeedClick={onFeed} />);

      fireEvent.click(screen.getByText(/喂食/));
      expect(onFeed).toHaveBeenCalledOnce();
    });

    it('shows growth progress bar', () => {
      render(<PetCorner activePet={mockPet} ownedItems={[]} onFeedClick={vi.fn()} />);

      // Progress bar should exist with style or role
      const progress = document.querySelector('[role="progressbar"]');
      expect(progress).toBeTruthy();
    });
  });

  // --- With active pet, fed today ---
  describe('with an active pet, fed today', () => {
    const todayStr = new Date().toISOString().slice(0, 10);
    const fedPet = {
      id: 'pet_owl_2',
      petType: 'owl',
      name: 'Hedwig',
      level: 3,
      growthPoints: 8,
      growthNeeded: 12,
      status: 'active',
      lastFedDate: todayStr,
    };

    it('shows "already fed" status instead of feed button', () => {
      render(<PetCorner activePet={fedPet} ownedItems={[]} onFeedClick={vi.fn()} />);

      expect(screen.getByText(/今日已喂/)).toBeTruthy();
      expect(screen.queryByText(/喂食/)).toBeNull();
    });
  });

  // --- Graduated pet ---
  describe('with a graduated pet', () => {
    const graduatedPet = {
      id: 'pet_owl_3',
      petType: 'owl',
      name: 'Hedwig',
      level: 10,
      growthPoints: 0,
      growthNeeded: 0,
      status: 'graduated',
      lastFedDate: null,
    };

    it('shows graduation badge and no feed action', () => {
      render(<PetCorner activePet={graduatedPet} ownedItems={[]} onFeedClick={vi.fn()} />);

      expect(screen.getByText(/毕业/)).toBeTruthy();
      expect(screen.queryByText(/喂食/)).toBeNull();
    });
  });

  // --- Owned functional items ---
  describe('with owned items', () => {
    it('shows a subtle item count badge', () => {
      const items = [
        { id: 'i1', ownerMemberId: 'baby', itemType: 'marauders-map' },
        { id: 'i2', ownerMemberId: 'baby', itemType: 'nimbus-2000' },
      ];

      render(<PetCorner activePet={null} ownedItems={items} onFeedClick={vi.fn()} />);

      expect(screen.getByText(/2 道具/)).toBeTruthy();
    });
  });
});
