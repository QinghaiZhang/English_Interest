import { useFamilyContext } from "../context/FamilyContext.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";

export default function FamilyPage() {
  const { state, todayKey, currentMonthKey, getMemberMonthlyPoints, monthlyRanking, getRoleEmoji } = useFamilyContext();
  const { t, getRoleLabel } = useLanguage();

  return (
    <section className="panel panel-warm">
      <div className="section-heading">
        <p className="eyebrow">Family Roles</p>
        <h2>{t("familyTitle")}</h2>
      </div>

      <div className="member-grid">
        {state.members.map((member) => {
          const memberRank = monthlyRanking.findIndex((item) => item.member.id === member.id) + 1;
          return (
            <article className="member-card" key={member.id}>
              <header>
                <div className="leaderboard-member">
                  <span className="member-avatar">{getRoleEmoji(member.role)}</span>
                  <div>
                    <h3>{member.name}</h3>
                    <p className="role-pill">{getRoleLabel(member.role)}</p>
                  </div>
                </div>
                <span className="wish-pill">{t("familyWishLabel", { wish: member.rewardWish || t("familySurpriseReward") })}</span>
              </header>

              <div className="member-metrics">
                <article>
                  <span>{t("familyMonthlyPoints")}</span>
                  <strong>{getMemberMonthlyPoints(member.id, currentMonthKey)}</strong>
                </article>
                <article>
                  <span>{t("familyRank")}</span>
                  <strong>{memberRank || "-"}</strong>
                </article>
              </div>

              <div className="member-meta">
                <div className="settled-pill">{state.logs.some((log) => log.memberId === member.id && log.dateKey === todayKey) ? t("familyLogDone") : t("familyLogTodo")}</div>
                <div className="settled-pill">{state.quizRewards.some((reward) => reward.memberId === member.id && reward.dateKey === todayKey) ? t("familyGameDone") : t("familyGameTodo")}</div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
