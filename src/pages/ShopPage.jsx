import { useState } from 'react';
import { useFamilyContext } from '../context/FamilyContext';
import { petShop, itemShop } from '../config/shopConfig';

export default function ShopPage() {
  const {
    state,
    activeMember,
    getMemberTotalPoints,
    purchaseItem,
  } = useFamilyContext();

  const [confirmItem, setConfirmItem] = useState(null);
  const [message, setMessage] = useState({ text: '', tone: '' });

  if (!activeMember) {
    return <section className="panel panel-soft"><h2>请先登录</h2></section>;
  }

  const availablePoints = getMemberTotalPoints(activeMember.id);
  const hasActivePet = (state.pets || []).some(
    (p) => p.ownerMemberId === activeMember.id && p.status === 'active'
  );
  const ownedItemTypes = new Set(
    (state.items || [])
      .filter((i) => i.ownerMemberId === activeMember.id)
      .map((i) => i.itemType)
  );

  const handleBuy = (item) => {
    if (item.type === 'pet' && hasActivePet) {
      setMessage({ text: '你已经有一只正在成长的宠物了，养满它再买新的吧！', tone: 'warn' });
      return;
    }
    if (ownedItemTypes.has(item.id)) {
      setMessage({ text: '你已经拥有这件道具了。', tone: 'info' });
      return;
    }
    if (availablePoints < item.price) {
      setMessage({ text: `积分不足，还需 ${item.price - availablePoints} 分。`, tone: 'warn' });
      return;
    }
    setConfirmItem(item);
  };

  const handleConfirm = () => {
    if (!confirmItem) return;
    try {
      purchaseItem(confirmItem.id);
      setMessage({ text: `购买成功！${confirmItem.name} 已加入你的收藏。`, tone: 'success' });
    } catch (e) {
      setMessage({ text: `购买失败：${e.message}`, tone: 'error' });
    }
    setConfirmItem(null);
  };

  return (
    <section className="panel panel-soft">
      <div className="section-heading">
        <p className="eyebrow">Diagon Alley</p>
        <h2>对角巷魔法商店</h2>
      </div>

      <div className="shop-balance">
        <span>⭐ 余额：{availablePoints} 分</span>
      </div>

      {message.text && (
        <p className={`form-message ${message.tone}`}>{message.text}</p>
      )}

      {/* Pets */}
      <div className="shop-section">
        <h3>🐾 魔法宠物</h3>
        <div className="shop-grid">
          {petShop.map((pet) => {
            const owned = hasActivePet;
            return (
              <div key={pet.id} className={`shop-card ${owned ? 'disabled' : ''}`}>
                <div className="shop-icon">{pet.icon}</div>
                <h4>{pet.name}</h4>
                <p className="shop-desc">{pet.description}</p>
                <div className="shop-footer">
                  <span className="shop-price">⭐ {pet.price}</span>
                  <button
                    className="button small"
                    onClick={() => handleBuy(pet)}
                    disabled={owned}
                  >
                    {owned ? '已拥有' : '购买'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Items */}
      <div className="shop-section">
        <h3>🪄 魔法道具</h3>
        <div className="shop-grid">
          {itemShop.map((item) => {
            const owned = ownedItemTypes.has(item.id);
            return (
              <div key={item.id} className={`shop-card ${owned ? 'owned' : ''}`}>
                <div className="shop-icon">{item.icon}</div>
                <h4>{item.name}</h4>
                <p className="shop-desc">{item.description}</p>
                <p className="shop-effect">效果：{item.effect.description}</p>
                <div className="shop-footer">
                  <span className="shop-price">⭐ {item.price}</span>
                  <button
                    className="button small"
                    onClick={() => handleBuy(item)}
                    disabled={owned}
                  >
                    {owned ? '已拥有 ✓' : '购买'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Confirm dialog */}
      {confirmItem && (
        <div className="modal-overlay" onClick={() => setConfirmItem(null)}>
          <div className="modal-content confirm-modal" onClick={(e) => e.stopPropagation()}>
            <h3>确认购买</h3>
            <p>
              {confirmItem.icon} {confirmItem.name}
            </p>
            <p className="confirm-price">价格：⭐ {confirmItem.price} 分</p>
            <div className="confirm-actions">
              <button className="button secondary" onClick={() => setConfirmItem(null)}>取消</button>
              <button className="button primary" onClick={handleConfirm}>确认购买</button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
