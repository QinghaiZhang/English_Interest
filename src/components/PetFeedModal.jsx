import { useState } from 'react';
import { petShop } from '../config/shopConfig';

/**
 * PetFeedModal — 喂养答题弹窗
 */
export function PetFeedModal({ isOpen, pet, question, loading, onClose, onSubmit, result }) {
  const [selectedIndex, setSelectedIndex] = useState(null);

  const petConfig = pet ? petShop.find((p) => p.id === pet.petType) : null;

  if (!isOpen) return null;

  const handleSubmit = () => {
    if (selectedIndex !== null && onSubmit) {
      onSubmit(selectedIndex);
    }
  };

  const handleClose = () => {
    setSelectedIndex(null);
    if (onClose) onClose();
  };

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal-content feed-modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={handleClose}>×</button>

        {loading && (
          <div className="feed-loading">
            <div className="feed-loading-icon">{petConfig?.icon || '🐾'}</div>
            <p>AI 正在生成喂养题目...</p>
          </div>
        )}

        {!loading && question && !result && (
          <>
            <div className="feed-header">
              <span className="feed-pet-icon">{petConfig?.icon || '🐾'}</span>
              <span>给 {pet?.name || '宠物'} 喂食！</span>
              <span className="feed-cost">-1 分</span>
            </div>

            <div className="feed-question">
              <p>{question.question}</p>
            </div>

            <div className="feed-options">
              {(question.options || []).map((opt, idx) => (
                <button
                  key={idx}
                  className={`feed-option ${selectedIndex === idx ? 'selected' : ''}`}
                  onClick={() => setSelectedIndex(idx)}
                >
                  {opt}
                </button>
              ))}
            </div>

            <button
              className="button primary feed-submit"
              disabled={selectedIndex === null}
              onClick={handleSubmit}
            >
              提交答案
            </button>
          </>
        )}

        {result && (
          <div className={`feed-result ${result.correct ? 'correct' : 'wrong'}`}>
            <div className="feed-result-icon">{result.correct ? '✨' : '💪'}</div>
            <h3>{result.correct ? '答对啦！' : '答错了'}</h3>
            <p className="feed-result-explanation">{result.explanation}</p>
            {result.correct && <p className="feed-growth">🐾 成长值 +1</p>}
            <button className="button primary" onClick={handleClose}>确定</button>
          </div>
        )}
      </div>
    </div>
  );
}

export default PetFeedModal;
