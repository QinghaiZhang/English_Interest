import { petShop } from '../config/shopConfig';

/**
 * PetCorner — 右下角常驻宠物角
 *
 * Props:
 *   activePet  : { id, petType, name, level, growthPoints, growthNeeded, status, lastFedDate } | null
 *   ownedItems : [{ id, itemType }] — 拥有的魔法道具
 *   onFeedClick : () => void — 点击喂食回调（有宠物时）
 */
export function PetCorner({ activePet, ownedItems = [], onFeedClick }) {
  const petConfig = activePet ? petShop.find((p) => p.id === activePet.petType) : null;
  const todayStr = new Date().toISOString().slice(0, 10);
  const fedToday = activePet?.lastFedDate === todayStr;
  const isGraduated = activePet?.status === 'graduated';

  return (
    <div className="pet-corner">
      {!activePet && (
        <div className="pet-corner-empty">
          <span className="pet-corner-emoji">🏠</span>
          <span className="pet-corner-label">还没有宠物</span>
          {ownedItems.length > 0 && (
            <span className="pet-corner-badge">{ownedItems.length} 道具</span>
          )}
        </div>
      )}

      {activePet && !isGraduated && (
        <div className="pet-corner-active">
          <div className="pet-corner-header">
            <span className="pet-corner-emoji">{petConfig?.icon || '🐾'}</span>
            <div className="pet-corner-info">
              <span className="pet-corner-name">{activePet.name || petConfig?.name || '宠物'}</span>
              <span className="pet-corner-level">Lv.{activePet.level}</span>
            </div>
          </div>

          {/* Growth progress */}
          <div className="pet-corner-progress" role="progressbar"
            aria-valuenow={activePet.growthPoints}
            aria-valuemax={activePet.growthNeeded}
          >
            <div
              className="pet-corner-bar"
              style={{ width: `${Math.min(100, (activePet.growthPoints / activePet.growthNeeded) * 100)}%` }}
            />
          </div>

          {fedToday ? (
            <span className="pet-corner-fed">✅ 今日已喂</span>
          ) : (
            <button className="pet-corner-feed" onClick={onFeedClick}>
              🐟 喂食 -1分
            </button>
          )}
        </div>
      )}

      {isGraduated && (
        <div className="pet-corner-graduated">
          <span className="pet-corner-emoji">🎓</span>
          <span className="pet-corner-label">毕业</span>
          <span className="pet-corner-name">{activePet.name || petConfig?.name}</span>
        </div>
      )}
    </div>
  );
}

export default PetCorner;
