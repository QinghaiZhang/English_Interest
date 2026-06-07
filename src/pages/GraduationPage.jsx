import { useFamilyContext } from '../context/FamilyContext';
import { petShop } from '../config/shopConfig';

export default function GraduationPage() {
  const { state, activeMember } = useFamilyContext();

  const graduatedPets = (state.pets || []).filter(
    (p) => p.ownerMemberId === activeMember?.id && p.status === 'graduated'
  );

  return (
    <section className="panel panel-soft">
      <div className="section-heading">
        <p className="eyebrow">Hall of Fame</p>
        <h2>魔法宠物收藏馆</h2>
      </div>

      {!activeMember && <p>请先登录</p>}

      {activeMember && graduatedPets.length === 0 && (
        <div className="empty-state">
          <p>还没有满级宠物。去对角巷买一只开始养成吧！</p>
        </div>
      )}

      <div className="graduation-grid">
        {graduatedPets.map((pet) => {
          const petConfig = petShop.find((p) => p.id === pet.petType);
          return (
            <div key={pet.id} className="graduation-card">
              <div className="graduation-icon">{petConfig?.icon || '🐾'}</div>
              <h3 className="graduation-name">{pet.name || petConfig?.name || '宠物'}</h3>
              <div className="graduation-levels">
                {[...Array(10)].map((_, i) => (
                  <span key={i} className="star filled">⭐</span>
                ))}
              </div>
              <p className="graduation-date">
                毕业日期：{pet.purchasedAt ? new Date(pet.purchasedAt).toLocaleDateString('zh-CN') : '—'}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
