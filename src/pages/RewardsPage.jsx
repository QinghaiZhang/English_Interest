import { useFamilyContext } from "../context/FamilyContext.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";

export default function RewardsPage() {
  const { state, currentChampion } = useFamilyContext();
  const { t, getRoleLabel } = useLanguage();

  return (
    <section className="panel panel-warm">
      <div className="section-heading">
        <p className="eyebrow">Rewards</p>
        <h2>{t("rewardsTitle")}</h2>
      </div>

      <div className="reward-grid">
        <article className="reward-card">
          <p className="eyebrow">Reward Pool</p>
          <h3>{t("rewardsAvailable")}</h3>
          <div className="reward-list">
            {[
              t("rewardIceCream"),
              t("rewardBurger"),
              t("rewardBlindBox"),
              t("rewardMovieNight"),
              t("rewardPark"),
              t("rewardBook"),
            ].map((item, idx) => <span key={idx}>{item}</span>)}
          </div>
        </article>

        <article className="reward-card accent-card">
          <p className="eyebrow">This Month</p>
          <h3>{t("rewardsChampionPrediction")}</h3>
          <div className="champion-card">
            {currentChampion ? (
              <>
                <strong>{currentChampion.member.name}</strong>
                <p>{getRoleLabel(currentChampion.member.role)} {t("rewardsLeading", { points: currentChampion.points })}</p>
                <p>{t("rewardsIfSettled", { reward: currentChampion.member.rewardWish || t("familySurpriseReward") })}</p>
              </>
            ) : <div className="empty-state">{t("rewardsNoChampion")}</div>}
          </div>
        </article>

        <article className="reward-card">
          <p className="eyebrow">Archives</p>
          <h3>{t("rewardsHistorySettlements")}</h3>
          <div className="archive-list">
            {state.monthlySettlements.length ? state.monthlySettlements.map((item) => (
              <article className="archive-item" key={item.id}>
                <strong>{t("rewardsMonthChampion", { month: item.monthKey, winner: item.winnerName })}</strong>
                <p>{t("rewardsArchiveDetail", { role: getRoleLabel(item.role), points: item.points, reward: item.rewardWish })}</p>
              </article>
            )) : <div className="empty-state">{t("rewardsEmptySettlements")}</div>}
          </div>
        </article>
      </div>
    </section>
  );
}
