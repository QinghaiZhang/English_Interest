import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { PetFeedModal } from '../../src/components/PetFeedModal';

describe('PetFeedModal', () => {
  const mockQuestion = {
    id: 'feed_q1',
    question: 'Hedwig the owl is hungry! What do owls eat?',
    options: ['Mice', 'Grass', 'Fish', 'Leaves'],
    correctAnswer: 0,
    explanation: 'Owls eat mice! Great job feeding Hedwig.',
  };

  it('renders nothing when closed', () => {
    const { container } = render(
      <PetFeedModal
        isOpen={false}
        pet={{ petType: 'owl', name: 'Hedwig' }}
        question={null}
        loading={false}
        onClose={vi.fn()}
        onSubmit={vi.fn()}
        result={null}
      />
    );
    expect(container.innerHTML).toBe('');
  });

  it('shows loading state', () => {
    render(
      <PetFeedModal
        isOpen={true}
        pet={{ petType: 'owl', name: 'Hedwig' }}
        question={null}
        loading={true}
        onClose={vi.fn()}
        onSubmit={vi.fn()}
        result={null}
      />
    );
    expect(screen.getByText(/生成/)).toBeTruthy();
  });

  it('renders question with 4 options when loaded', () => {
    render(
      <PetFeedModal
        isOpen={true}
        pet={{ petType: 'owl', name: 'Hedwig' }}
        question={mockQuestion}
        loading={false}
        onClose={vi.fn()}
        onSubmit={vi.fn()}
        result={null}
      />
    );

    expect(screen.getByText(/Hedwig the owl/i)).toBeTruthy();
    mockQuestion.options.forEach((opt) => {
      expect(screen.getByText(opt)).toBeTruthy();
    });
    expect(screen.getByText(/提交/)).toBeTruthy();
  });

  it('calls onSubmit with selected option index', () => {
    const onSubmit = vi.fn();
    render(
      <PetFeedModal
        isOpen={true}
        pet={{ petType: 'owl', name: 'Hedwig' }}
        question={mockQuestion}
        loading={false}
        onClose={vi.fn()}
        onSubmit={onSubmit}
        result={null}
      />
    );

    fireEvent.click(screen.getByText('Mice'));
    fireEvent.click(screen.getByText(/提交/));
    expect(onSubmit).toHaveBeenCalledWith(0);
  });

  it('shows correct result after submission', () => {
    render(
      <PetFeedModal
        isOpen={true}
        pet={{ petType: 'owl', name: 'Hedwig' }}
        question={mockQuestion}
        loading={false}
        onClose={vi.fn()}
        onSubmit={vi.fn()}
        result={{ correct: true, explanation: mockQuestion.explanation }}
      />
    );

    expect(screen.getByText(/答对/)).toBeTruthy();
    expect(screen.getByText(mockQuestion.explanation)).toBeTruthy();
    expect(screen.getByText(/成长/)).toBeTruthy();
  });

  it('shows wrong result after submission', () => {
    render(
      <PetFeedModal
        isOpen={true}
        pet={{ petType: 'owl', name: 'Hedwig' }}
        question={mockQuestion}
        loading={false}
        onClose={vi.fn()}
        onSubmit={vi.fn()}
        result={{ correct: false, explanation: mockQuestion.explanation }}
      />
    );

    expect(screen.getByText(/答错/)).toBeTruthy();
  });
});
